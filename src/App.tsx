import { useState } from 'react'
import './App.css'
import type { ApiProbeResult, CookieInspectionResult } from './types'

type CreditWindow = {
  id: string
  label: string
  usedPercentage: number
  remainingPercentage: number
  resetTime: string
}

const usageWindows: CreditWindow[] = [
  {
    id: 'five-hour',
    label: '5-hour window',
    usedPercentage: 62,
    remainingPercentage: 38,
    resetTime: 'May 1, 2026, 18:00',
  },
  {
    id: 'weekly',
    label: 'Weekly window',
    usedPercentage: 41,
    remainingPercentage: 59,
    resetTime: 'May 4, 2026, 09:00',
  },
]

const USAGE_PROBE_URL = 'https://chatgpt.com/backend-api/wham/usage'
const BODY_PREVIEW_LIMIT = 4000

const formatUpdatedAt = (date: Date) =>
  new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)

const createErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

async function probeUsageFromRenderer(): Promise<ApiProbeResult> {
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

function ProbeResultPanel({
  result,
  title,
}: {
  result: ApiProbeResult | null
  title: string
}) {
  return (
    <article className="probe-card">
      <h3>{title}</h3>
      {result ? (
        <dl className="probe-result">
          <div>
            <dt>Result</dt>
            <dd className={result.ok ? 'probe-success' : 'probe-error'}>
              {result.ok ? 'success' : 'error'}
            </dd>
          </div>
          <div>
            <dt>HTTP status</dt>
            <dd>
              {result.status === null
                ? 'n/a'
                : `${result.status} ${result.statusText ?? ''}`.trim()}
            </dd>
          </div>
          <div>
            <dt>Checked at</dt>
            <dd>{formatUpdatedAt(new Date(result.checkedAt))}</dd>
          </div>
          <div>
            <dt>Error message</dt>
            <dd>{result.errorMessage || 'none'}</dd>
          </div>
          {result.sentCookieNames ? (
            <div>
              <dt>Sent Cookie names</dt>
              <dd>
                {result.sentCookieNames.length > 0
                  ? result.sentCookieNames.join(', ')
                  : 'none'}
              </dd>
            </div>
          ) : null}
          <div className="probe-body-row">
            <dt>Response body preview</dt>
            <dd>
              <pre>{result.bodyPreview || '(empty)'}</pre>
            </dd>
          </div>
          {result.chatGPTWindowDiagnostics ? (
            <div className="probe-diagnostics-row">
              <dt>ChatGPT window diagnostics</dt>
              <dd>
                <dl className="window-diagnostics">
                  <div>
                    <dt>location.href</dt>
                    <dd>{result.chatGPTWindowDiagnostics.href}</dd>
                  </div>
                  <div>
                    <dt>document.location.origin</dt>
                    <dd>{result.chatGPTWindowDiagnostics.origin}</dd>
                  </div>
                  <div>
                    <dt>navigator.userAgent</dt>
                    <dd>{result.chatGPTWindowDiagnostics.userAgent}</dd>
                  </div>
                  <div>
                    <dt>authorization candidate exists</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics.hasAuthorizationCandidate
                        ? 'yes'
                        : 'no'}
                    </dd>
                  </div>
                  <div>
                    <dt>authorization candidate locations</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics
                        .authorizationCandidateLocations.length > 0
                        ? result.chatGPTWindowDiagnostics.authorizationCandidateLocations.join(
                            ', ',
                          )
                        : 'none'}
                    </dd>
                  </div>
                  <div>
                    <dt>Bearer value candidate exists</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics
                        .hasAuthorizationBearerValueCandidate
                        ? 'yes'
                        : 'no'}
                    </dd>
                  </div>
                  <div>
                    <dt>Bearer value candidate locations</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics
                        .authorizationBearerValueCandidateLocations.length > 0
                        ? result.chatGPTWindowDiagnostics.authorizationBearerValueCandidateLocations.join(
                            ', ',
                          )
                        : 'none'}
                    </dd>
                  </div>
                  <div>
                    <dt>oai-device-id candidate exists</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics.hasOaiDeviceIdCandidate
                        ? 'yes'
                        : 'no'}
                    </dd>
                  </div>
                  <div>
                    <dt>oai-device-id candidate locations</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics
                        .oaiDeviceIdCandidateLocations.length > 0
                        ? result.chatGPTWindowDiagnostics.oaiDeviceIdCandidateLocations.join(
                            ', ',
                          )
                        : 'none'}
                    </dd>
                  </div>
                  <div>
                    <dt>document.cookie names</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics.cookieNames.length > 0
                        ? result.chatGPTWindowDiagnostics.cookieNames.join(', ')
                        : 'none'}
                    </dd>
                  </div>
                  <div>
                    <dt>localStorage keys</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics.localStorageKeys.length > 0
                        ? result.chatGPTWindowDiagnostics.localStorageKeys.join(
                            ', ',
                          )
                        : 'none'}
                    </dd>
                  </div>
                  <div>
                    <dt>sessionStorage keys</dt>
                    <dd>
                      {result.chatGPTWindowDiagnostics.sessionStorageKeys.length >
                      0
                        ? result.chatGPTWindowDiagnostics.sessionStorageKeys.join(
                            ', ',
                          )
                        : 'none'}
                    </dd>
                  </div>
                </dl>
              </dd>
            </div>
          ) : null}
        </dl>
      ) : (
        <p className="probe-empty">No probe has been run yet.</p>
      )}
    </article>
  )
}

function CookieInspectionPanel({
  result,
}: {
  result: CookieInspectionResult | null
}) {
  return (
    <article className="cookie-inspection-card">
      <h3>ChatGPT cookies</h3>
      {result ? (
        <>
          <dl className="probe-result cookie-inspection-meta">
            <div>
              <dt>Checked at</dt>
              <dd>{formatUpdatedAt(new Date(result.checkedAt))}</dd>
            </div>
            <div>
              <dt>Error message</dt>
              <dd>{result.errorMessage || 'none'}</dd>
            </div>
          </dl>

          <div className="cookie-targets">
            {result.targets.map((target) => (
              <section className="cookie-target" key={target.url}>
                <div className="cookie-target-header">
                  <div>
                    <h4>{target.label}</h4>
                    <p>{target.url}</p>
                  </div>
                  <span>{target.cookieCount} cookies</span>
                </div>

                {target.cookies.length > 0 ? (
                  <div className="cookie-table-wrap">
                    <table className="cookie-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Domain</th>
                          <th>Path</th>
                          <th>Secure</th>
                          <th>HttpOnly</th>
                          <th>Expires</th>
                        </tr>
                      </thead>
                      <tbody>
                        {target.cookies.map((cookie) => (
                          <tr
                            key={[
                              target.url,
                              cookie.name,
                              cookie.domain,
                              cookie.path,
                            ].join(':')}
                          >
                            <td>{cookie.name}</td>
                            <td>{cookie.domain}</td>
                            <td>{cookie.path}</td>
                            <td>{cookie.secure ? 'yes' : 'no'}</td>
                            <td>{cookie.httpOnly ? 'yes' : 'no'}</td>
                            <td>{cookie.hasExpirationDate ? 'yes' : 'no'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="probe-empty">No cookies found for this target.</p>
                )}
              </section>
            ))}
          </div>
        </>
      ) : (
        <p className="probe-empty">No cookie inspection has been run yet.</p>
      )}
    </article>
  )
}

function App() {
  const [updatedAt, setUpdatedAt] = useState(() => formatUpdatedAt(new Date()))
  const [rendererProbe, setRendererProbe] = useState<ApiProbeResult | null>(null)
  const [mainProbe, setMainProbe] = useState<ApiProbeResult | null>(null)
  const [sessionProbe, setSessionProbe] = useState<ApiProbeResult | null>(null)
  const [insideWindowProbe, setInsideWindowProbe] =
    useState<ApiProbeResult | null>(null)
  const [cookieInspection, setCookieInspection] =
    useState<CookieInspectionResult | null>(null)
  const [isRendererProbeLoading, setIsRendererProbeLoading] = useState(false)
  const [isMainProbeLoading, setIsMainProbeLoading] = useState(false)
  const [isSessionProbeLoading, setIsSessionProbeLoading] = useState(false)
  const [isInsideWindowProbeLoading, setIsInsideWindowProbeLoading] =
    useState(false)
  const [isLoginWindowOpening, setIsLoginWindowOpening] = useState(false)
  const [isCookieInspectionLoading, setIsCookieInspectionLoading] =
    useState(false)

  const handleRefresh = () => {
    setUpdatedAt(formatUpdatedAt(new Date()))
  }

  const handleRendererProbe = async () => {
    setIsRendererProbeLoading(true)

    try {
      setRendererProbe(await probeUsageFromRenderer())
    } finally {
      setIsRendererProbeLoading(false)
    }
  }

  const handleMainProbe = async () => {
    setIsMainProbeLoading(true)

    try {
      setMainProbe(await window.api.probeUsageFromMain())
    } catch (error) {
      setMainProbe({
        ok: false,
        status: null,
        statusText: null,
        bodyPreview: '',
        errorMessage: createErrorMessage(error),
        checkedAt: new Date().toISOString(),
      })
    } finally {
      setIsMainProbeLoading(false)
    }
  }

  const handleOpenLoginWindow = async () => {
    setIsLoginWindowOpening(true)

    try {
      await window.api.openChatGPTLoginWindow()
    } finally {
      setIsLoginWindowOpening(false)
    }
  }

  const handleSessionProbe = async () => {
    setIsSessionProbeLoading(true)

    try {
      setSessionProbe(await window.api.probeUsageWithChatGPTSession())
    } catch (error) {
      setSessionProbe({
        ok: false,
        status: null,
        statusText: null,
        bodyPreview: '',
        errorMessage: createErrorMessage(error),
        checkedAt: new Date().toISOString(),
      })
    } finally {
      setIsSessionProbeLoading(false)
    }
  }

  const handleInsideWindowProbe = async () => {
    setIsInsideWindowProbeLoading(true)

    try {
      setInsideWindowProbe(await window.api.probeUsageInsideChatGPTWindow())
    } catch (error) {
      setInsideWindowProbe({
        ok: false,
        status: null,
        statusText: null,
        bodyPreview: '',
        errorMessage: createErrorMessage(error),
        checkedAt: new Date().toISOString(),
      })
    } finally {
      setIsInsideWindowProbeLoading(false)
    }
  }

  const handleInspectCookies = async () => {
    setIsCookieInspectionLoading(true)

    try {
      setCookieInspection(await window.api.inspectChatGPTCookies())
    } catch (error) {
      setCookieInspection({
        checkedAt: new Date().toISOString(),
        targets: [],
        errorMessage: createErrorMessage(error),
      })
    } finally {
      setIsCookieInspectionLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="dashboard">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Usage dashboard</p>
            <h1>Codex Credit Watcher</h1>
          </div>
          <button className="refresh-button" type="button" onClick={handleRefresh}>
            Manual refresh
          </button>
        </header>

        <div className="window-grid">
          {usageWindows.map((window) => (
            <article className="usage-card" key={window.id}>
              <div className="usage-card-header">
                <h2>{window.label}</h2>
                <span>{window.usedPercentage}% used</span>
              </div>

              <div
                className="usage-meter"
                aria-label={`${window.label}: ${window.usedPercentage}% used`}
              >
                <span style={{ width: `${window.usedPercentage}%` }} />
              </div>

              <dl className="usage-stats">
                <div>
                  <dt>Used percentage</dt>
                  <dd>{window.usedPercentage}%</dd>
                </div>
                <div>
                  <dt>Remaining percentage</dt>
                  <dd>{window.remainingPercentage}%</dd>
                </div>
                <div>
                  <dt>Reset time</dt>
                  <dd>{window.resetTime}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <section className="probe-section" aria-labelledby="api-probe-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">API Probe</p>
              <h2 id="api-probe-title">Usage endpoint check</h2>
            </div>
            <div className="probe-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={handleOpenLoginWindow}
                disabled={isLoginWindowOpening}
              >
                {isLoginWindowOpening
                  ? 'Opening...'
                  : 'Open ChatGPT login window'}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={handleRendererProbe}
                disabled={isRendererProbeLoading}
              >
                {isRendererProbeLoading ? 'Probing...' : 'Probe from renderer'}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={handleMainProbe}
                disabled={isMainProbeLoading}
              >
                {isMainProbeLoading ? 'Probing...' : 'Probe from main process'}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={handleSessionProbe}
                disabled={isSessionProbeLoading}
              >
                {isSessionProbeLoading
                  ? 'Probing...'
                  : 'Probe with ChatGPT session'}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={handleInsideWindowProbe}
                disabled={isInsideWindowProbeLoading}
              >
                {isInsideWindowProbeLoading
                  ? 'Probing...'
                  : 'Probe inside ChatGPT window'}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={handleInspectCookies}
                disabled={isCookieInspectionLoading}
              >
                {isCookieInspectionLoading
                  ? 'Inspecting...'
                  : 'Inspect ChatGPT cookies'}
              </button>
            </div>
          </div>

          <div className="probe-grid">
            <ProbeResultPanel result={rendererProbe} title="Renderer process" />
            <ProbeResultPanel result={mainProbe} title="Main process" />
            <ProbeResultPanel
              result={sessionProbe}
              title="Main process with ChatGPT session"
            />
            <ProbeResultPanel
              result={insideWindowProbe}
              title="Inside ChatGPT window"
            />
          </div>

          <CookieInspectionPanel result={cookieInspection} />
        </section>

        <footer className="dashboard-footer">
          <span>Updated at</span>
          <time>{updatedAt}</time>
        </footer>
      </section>
    </main>
  )
}

export default App
