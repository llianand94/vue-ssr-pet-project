/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string
  readonly VITE_API_URL: string
}

declare global {
  interface Window {
    __PINIA__?: any
  }
}
export {}
