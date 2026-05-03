export type ApiProbeResult = {
  ok: boolean
  status: number | null
  statusText: string | null
  bodyPreview: string
  errorMessage: string | null
  checkedAt: string
  sentCookieNames?: string[]
  chatGPTWindowDiagnostics?: ChatGPTWindowDiagnostics
}

export type ChatGPTWindowDiagnostics = {
  href: string
  origin: string
  userAgent: string
  cookieNames: string[]
  localStorageKeys: string[]
  sessionStorageKeys: string[]
  hasAuthorizationCandidate: boolean
  authorizationCandidateLocations: string[]
  hasAuthorizationBearerValueCandidate: boolean
  authorizationBearerValueCandidateLocations: string[]
  hasOaiDeviceIdCandidate: boolean
  oaiDeviceIdCandidateLocations: string[]
}

export type CookieSummary = {
  name: string
  domain: string
  path: string
  secure: boolean
  httpOnly: boolean
  hasExpirationDate: boolean
}

export type CookieInspectionTarget = {
  label: string
  url: string
  cookieCount: number
  cookies: CookieSummary[]
}

export type CookieInspectionResult = {
  checkedAt: string
  targets: CookieInspectionTarget[]
  errorMessage: string | null
}
