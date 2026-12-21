import { createHttpClient, HttpError, NetworkError, TimeoutError } from './httpClient'

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })

describe('httpClient', () => {
  it('returns parsed JSON and builds the URL from baseUrl + path', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(json({ ok: true }))
    const client = createHttpClient({ baseUrl: 'https://api.test', fetchImpl })

    await expect(client.get('/items')).resolves.toEqual({ ok: true })
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.test/items',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('sends default and custom headers', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(json({}))
    const client = createHttpClient({ baseUrl: 'https://api.test', fetchImpl, headers: { 'X-Key': 'abc' } })

    await client.get('/x')
    const init = fetchImpl.mock.calls[0][1] as RequestInit
    expect(init.headers).toEqual({ Accept: 'application/json', 'X-Key': 'abc' })
  })

  it('POSTs a JSON body with a Content-Type header', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(json({ id: '1' }, 201))
    const client = createHttpClient({ baseUrl: 'https://api.test', fetchImpl })

    await expect(client.post('/things', { a: 1 })).resolves.toEqual({ id: '1' })
    const init = fetchImpl.mock.calls[0][1] as RequestInit
    expect(init.method).toBe('POST')
    expect(init.body).toBe('{"a":1}')
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' })
  })

  it('throws HttpError carrying status and body on non-2xx', async () => {
    const fetchImpl = vi.fn().mockImplementation(async () => json({ message: 'nope' }, 404))
    const client = createHttpClient({ baseUrl: 'https://api.test', fetchImpl })

    await expect(client.get('/missing')).rejects.toMatchObject({
      name: 'HttpError',
      status: 404,
      body: { message: 'nope' },
    })
    await expect(client.get('/missing')).rejects.toBeInstanceOf(HttpError)
  })

  it('wraps fetch failures in NetworkError', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    const client = createHttpClient({ baseUrl: 'https://api.test', fetchImpl })

    await expect(client.get('/x')).rejects.toBeInstanceOf(NetworkError)
  })

  it('throws TimeoutError when the request exceeds timeoutMs', async () => {
    const fetchImpl = vi.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          )
        }),
    )
    const client = createHttpClient({
      baseUrl: 'https://api.test',
      fetchImpl: fetchImpl as unknown as typeof fetch,
      timeoutMs: 20,
    })

    await expect(client.get('/slow')).rejects.toBeInstanceOf(TimeoutError)
  })

  it('propagates caller aborts as AbortError, not NetworkError', async () => {
    const fetchImpl = vi.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          )
        }),
    )
    const client = createHttpClient({
      baseUrl: 'https://api.test',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    })
    const controller = new AbortController()
    const pending = client.get('/x', { signal: controller.signal })
    controller.abort()

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })
})
