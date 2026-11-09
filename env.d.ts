/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string
}

declare global {
  interface Window {
    __PINIA__?: any
  }
}
export {}
