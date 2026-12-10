/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string
  readonly VITE_API_URL: string
  // a public read-only demo account, shown on the login page (optional)
  readonly VITE_DEMO_EMAIL?: string
  readonly VITE_DEMO_PASSWORD?: string
}

declare global {
  interface Window {
    __PINIA__?: any
  }
}
export {}
