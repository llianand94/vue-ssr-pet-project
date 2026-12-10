import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { importParts } from '@/api/admin'
import { ApiError } from '@/api/http'

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api')
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

const csv = () => new File(['slug,name\n'], 'parts.csv', { type: 'text/csv' })

describe('importParts', () => {
  it('sends the file as multipart in the "file" field, with the cookie and no JSON header', async () => {
    const report = { created: 1, updated: 0, errors: [] }
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => report })

    await expect(importParts(csv())).resolves.toEqual(report)

    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe('http://api.test/api/admin/import')
    expect(init.method).toBe('POST')
    expect(init.credentials).toBe('include')
    expect(init.headers).toBeUndefined()
    expect(init.body).toBeInstanceOf(FormData)
    expect((init.body as FormData).get('file')).toBeInstanceOf(File)
  })

  it('keeps the text the API sent for a refused file', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ message: 'Missing column: slug' }),
    })

    const error = await importParts(csv()).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(400)
    expect(error.serverMessage).toBe('Missing column: slug')
  })

  it('still fails with the status when the error body is not JSON', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new SyntaxError('bad json')
      },
    })

    const error = await importParts(csv()).catch((e) => e)

    expect(error.status).toBe(502)
    expect(error.serverMessage).toBeUndefined()
  })
})
