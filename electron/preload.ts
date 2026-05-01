import { ipcRenderer, contextBridge } from 'electron'
import type { ApiProbeResult, CookieInspectionResult } from '../src/types'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },

  // You can expose other APTs you need here.
  // ...
})

contextBridge.exposeInMainWorld('api', {
  probeUsageFromMain(): Promise<ApiProbeResult> {
    return ipcRenderer.invoke('probe-usage-from-main') as Promise<ApiProbeResult>
  },
  probeUsageWithChatGPTSession(): Promise<ApiProbeResult> {
    return ipcRenderer.invoke(
      'probe-usage-with-chatgpt-session',
    ) as Promise<ApiProbeResult>
  },
  probeUsageInsideChatGPTWindow(): Promise<ApiProbeResult> {
    return ipcRenderer.invoke(
      'probe-usage-inside-chatgpt-window',
    ) as Promise<ApiProbeResult>
  },
  openChatGPTLoginWindow(): Promise<void> {
    return ipcRenderer.invoke('open-chatgpt-login-window') as Promise<void>
  },
  inspectChatGPTCookies(): Promise<CookieInspectionResult> {
    return ipcRenderer.invoke(
      'inspect-chatgpt-cookies',
    ) as Promise<CookieInspectionResult>
  },
})
