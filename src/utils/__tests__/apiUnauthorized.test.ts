import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiCall, ApiError, setUnauthorizedHandler } from '@/api/http'

const fetchMock = vi.fn()
const handler = vi.fn()

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api')
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockResolvedValue({ ok: false, status: 401, json: async () => ({}) })
  setUnauthorizedHandler(handler)
})
afterEach(() => {
  setUnauthorizedHandler(undefined)
  handler.mockReset()
  fetchMock.mockReset()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('a 401 on an admin request', () => {
  it('asks to redirect by default', async () => {
    await expect(apiCall('/admin/parts', { credentials: 'include' })).rejects.toBeInstanceOf(ApiError)
    expect(handler).toHaveBeenCalledExactlyOnceWith('redirect')
  })

  it('asks for the banner when the caller must keep its page', async () => {
    await expect(
      apiCall('/admin/import', { method: 'POST', credentials: 'include', onUnauthorized: 'banner' }),
    ).rejects.toMatchObject({ status: 401 })
    expect(handler).toHaveBeenCalledExactlyOnceWith('banner')
  })

  it('is ignored for /auth/ calls (a wrong password is not an expired session)', async () => {
    await expect(apiCall('/auth/login', { method: 'POST', credentials: 'include' })).rejects.toBeInstanceOf(ApiError)
    expect(handler).not.toHaveBeenCalled()
  })

  it('is ignored for public requests (no cookie sent)', async () => {
    await expect(apiCall('/parts')).rejects.toBeInstanceOf(ApiError)
    expect(handler).not.toHaveBeenCalled()
  })
})
