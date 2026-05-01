/// <reference types="vite/client" />

import type { ApiProbeResult, CookieInspectionResult } from './types'

declare global {
  interface Window {
    api: {
      probeUsageFromMain: () => Promise<ApiProbeResult>
      probeUsageWithChatGPTSession: () => Promise<ApiProbeResult>
      probeUsageInsideChatGPTWindow: () => Promise<ApiProbeResult>
      openChatGPTLoginWindow: () => Promise<void>
      inspectChatGPTCookies: () => Promise<CookieInspectionResult>
    }
  }
}
