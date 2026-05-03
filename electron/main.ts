import { app, BrowserWindow, ipcMain, session } from 'electron'
import type { Cookie } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import type {
  ApiProbeResult,
  CookieInspectionResult,
  CookieInspectionTarget,
  CookieSummary,
} from '../src/types'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CHATGPT_URL = 'https://chatgpt.com/'
const USAGE_PROBE_URL = 'https://chatgpt.com/backend-api/wham/usage'
const BODY_PREVIEW_LIMIT = 4000
const COOKIE_INSPECTION_TARGETS = [
  { label: 'chatgpt.com', url: 'https://chatgpt.com' },
  { label: 'chat.openai.com', url: 'https://chat.openai.com' },
  { label: 'auth.openai.com', url: 'https://auth.openai.com' },
  { label: 'openai.com', url: 'https://openai.com' },
]

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null
let loginWin: BrowserWindow | null

const createErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

const summarizeCookie = (cookie: Cookie): CookieSummary => ({
  name: cookie.name,
  domain: cookie.domain ?? '',
  path: cookie.path ?? '',
  secure: cookie.secure ?? false,
  httpOnly: cookie.httpOnly ?? false,
  hasExpirationDate: typeof cookie.expirationDate === 'number',
})

const getDefaultSessionCookies = (url: string) =>
  session.defaultSession.cookies.get({ url })

async function probeUsageFromMain(): Promise<ApiProbeResult> {
  const checkedAt = new Date().toISOString()

  try {
    const response = await fetch(USAGE_PROBE_URL)
    const body = await response.text()

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      bodyPreview: body.slice(0, BODY_PREVIEW_LIMIT),
      errorMessage: null,
      checkedAt,
    }
  } catch (error) {
    return {
      ok: false,
      status: null,
      statusText: null,
      bodyPreview: '',
      errorMessage: createErrorMessage(error),
      checkedAt,
    }
  }
}

async function probeUsageWithChatGPTSession(): Promise<ApiProbeResult> {
  const checkedAt = new Date().toISOString()

  try {
    const cookies = await getDefaultSessionCookies(USAGE_PROBE_URL)
    const sentCookieNames = cookies.map((cookie) => cookie.name)
    const cookieHeader = cookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ')

    const response = await fetch(USAGE_PROBE_URL, {
      headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
    })
    const body = await response.text()

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      bodyPreview: body.slice(0, BODY_PREVIEW_LIMIT),
      errorMessage: null,
      checkedAt,
      sentCookieNames,
    }
  } catch (error) {
    return {
      ok: false,
      status: null,
      statusText: null,
      bodyPreview: '',
      errorMessage: createErrorMessage(error),
      checkedAt,
      sentCookieNames: [],
    }
  }
}

async function inspectChatGPTCookies(): Promise<CookieInspectionResult> {
  const checkedAt = new Date().toISOString()

  try {
    const targets: CookieInspectionTarget[] = await Promise.all(
      COOKIE_INSPECTION_TARGETS.map(async (target) => {
        const cookies = await getDefaultSessionCookies(target.url)

        return {
          label: target.label,
          url: target.url,
          cookieCount: cookies.length,
          cookies: cookies.map(summarizeCookie),
        }
      }),
    )

    return {
      checkedAt,
      targets,
      errorMessage: null,
    }
  } catch (error) {
    return {
      checkedAt,
      targets: [],
      errorMessage: createErrorMessage(error),
    }
  }
}

async function probeUsageInsideChatGPTWindow(): Promise<ApiProbeResult> {
  const checkedAt = new Date().toISOString()

  if (!loginWin || loginWin.isDestroyed()) {
    return {
      ok: false,
      status: null,
      statusText: null,
      bodyPreview: '',
      errorMessage: 'ChatGPT login window is not open.',
      checkedAt,
    }
  }

  const currentUrl = loginWin.webContents.getURL()
  const currentHostname = currentUrl ? new URL(currentUrl).hostname : ''

  if (currentHostname !== 'chatgpt.com') {
    return {
      ok: false,
      status: null,
      statusText: null,
      bodyPreview: '',
      errorMessage: `ChatGPT login window is showing ${currentUrl || 'no URL'}, not chatgpt.com.`,
      checkedAt,
    }
  }

  try {
    const result = (await loginWin.webContents.executeJavaScript(`
      (async () => {
        const checkedAt = new Date().toISOString()
        const getStorageKeys = (storage) => {
          try {
            return Array.from({ length: storage.length }, (_, index) =>
              storage.key(index)
            ).filter(Boolean)
          } catch {
            return []
          }
        }
        const getStorageEntries = (storage) =>
          getStorageKeys(storage).map((key) => {
            try {
              return { key, value: storage.getItem(key) ?? "" }
            } catch {
              return { key, value: "" }
            }
          })
        const cookieNames = document.cookie
          ? document.cookie
              .split(";")
              .map((cookie) => cookie.trim().split("=")[0])
              .filter(Boolean)
          : []
        const cookieEntries = document.cookie
          ? document.cookie
              .split(";")
              .map((cookie) => {
                const trimmedCookie = cookie.trim()
                const separatorIndex = trimmedCookie.indexOf("=")
                return {
                  key:
                    separatorIndex >= 0
                      ? trimmedCookie.slice(0, separatorIndex)
                      : trimmedCookie,
                  value:
                    separatorIndex >= 0
                      ? trimmedCookie.slice(separatorIndex + 1)
                      : ""
                }
              })
              .filter((entry) => entry.key)
          : []
        const localStorageEntries = getStorageEntries(window.localStorage)
        const sessionStorageEntries = getStorageEntries(window.sessionStorage)
        const localStorageKeys = localStorageEntries.map((entry) => entry.key)
        const sessionStorageKeys = sessionStorageEntries.map((entry) => entry.key)
        const hasAuthShape = (name) =>
          /(^|[-_.])(auth|authorization|access|bearer|token|session)([-_.]|$)/i.test(name)
        const hasBearerValueShape = (value) => /(^|\\s)Bearer\\s+\\S+/i.test(value)
        const hasDeviceShape = (name) => /(^|[-_.])(oai-device-id|device)([-_.]|$)/i.test(name)
        const hasOaiDeviceIdName = (name) => /^oai-device-id$/i.test(name)
        const authorizationCandidateLocations = [
          ...cookieNames
            .filter(hasAuthShape)
            .map((name) => "cookie:" + name),
          ...localStorageKeys
            .filter(hasAuthShape)
            .map((name) => "localStorage:" + name),
          ...sessionStorageKeys
            .filter(hasAuthShape)
            .map((name) => "sessionStorage:" + name)
        ]
        const authorizationBearerValueCandidateLocations = [
          ...cookieEntries
            .filter((entry) => hasBearerValueShape(entry.value))
            .map((entry) => "cookie:" + entry.key),
          ...localStorageEntries
            .filter((entry) => hasBearerValueShape(entry.value))
            .map((entry) => "localStorage:" + entry.key),
          ...sessionStorageEntries
            .filter((entry) => hasBearerValueShape(entry.value))
            .map((entry) => "sessionStorage:" + entry.key)
        ]
        const oaiDeviceIdCandidateLocations = [
          ...cookieNames
            .filter((name) => hasOaiDeviceIdName(name) || hasDeviceShape(name))
            .map((name) => "cookie:" + name),
          ...localStorageKeys
            .filter((name) => hasOaiDeviceIdName(name) || hasDeviceShape(name))
            .map((name) => "localStorage:" + name),
          ...sessionStorageKeys
            .filter((name) => hasOaiDeviceIdName(name) || hasDeviceShape(name))
            .map((name) => "sessionStorage:" + name)
        ]
        const chatGPTWindowDiagnostics = {
          href: location.href,
          origin: document.location.origin,
          userAgent: navigator.userAgent,
          cookieNames,
          localStorageKeys,
          sessionStorageKeys,
          hasAuthorizationCandidate:
            authorizationCandidateLocations.length > 0 ||
            authorizationBearerValueCandidateLocations.length > 0,
          authorizationCandidateLocations,
          hasAuthorizationBearerValueCandidate:
            authorizationBearerValueCandidateLocations.length > 0,
          authorizationBearerValueCandidateLocations,
          hasOaiDeviceIdCandidate: oaiDeviceIdCandidateLocations.length > 0,
          oaiDeviceIdCandidateLocations
        }

        try {
          const response = await fetch("/backend-api/wham/usage", {
            credentials: "include"
          })
          const body = await response.text()

          return {
            ok: response.ok,
            status: response.status,
            statusText: response.statusText,
            bodyPreview: body.slice(0, ${BODY_PREVIEW_LIMIT}),
            errorMessage: null,
            checkedAt,
            chatGPTWindowDiagnostics
          }
        } catch (error) {
          return {
            ok: false,
            status: null,
            statusText: null,
            bodyPreview: "",
            errorMessage: error instanceof Error ? error.message : String(error),
            checkedAt,
            chatGPTWindowDiagnostics
          }
        }
      })()
    `)) as ApiProbeResult

    return result
  } catch (error) {
    return {
      ok: false,
      status: null,
      statusText: null,
      bodyPreview: '',
      errorMessage: createErrorMessage(error),
      checkedAt,
    }
  }
}

function openChatGPTLoginWindow() {
  if (loginWin && !loginWin.isDestroyed()) {
    loginWin.focus()
    return
  }

  loginWin = new BrowserWindow({
    width: 1200,
    height: 860,
    title: 'ChatGPT Login',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  loginWin.on('closed', () => {
    loginWin = null
  })

  loginWin.loadURL(CHATGPT_URL)
}

ipcMain.handle('probe-usage-from-main', probeUsageFromMain)
ipcMain.handle('probe-usage-with-chatgpt-session', probeUsageWithChatGPTSession)
ipcMain.handle('probe-usage-inside-chatgpt-window', probeUsageInsideChatGPTWindow)
ipcMain.handle('inspect-chatgpt-cookies', inspectChatGPTCookies)
ipcMain.handle('open-chatgpt-login-window', openChatGPTLoginWindow)

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)
