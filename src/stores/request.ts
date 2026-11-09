// Generic request.
// These are factories, not shared objects: every store instance must get its own
// copy, otherwise state would leak between users on the server.

export interface AsyncState {
  loading: boolean
  error: boolean
}
export const createAsyncState = (): AsyncState => ({
  loading: false,
  error: false,
})

export interface RequestState extends AsyncState {
  // true once a request has completed successfully
  loaded: boolean
}
export const createRequestState = (): RequestState => ({
  ...createAsyncState(),
  loaded: false,
})
