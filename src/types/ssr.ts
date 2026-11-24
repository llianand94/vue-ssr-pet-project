export interface SsrContext {
  notFound?: boolean
  unavailable?: boolean
}

export interface RenderResult extends SsrContext {
  html: string
  headTags: string
  state: unknown
}