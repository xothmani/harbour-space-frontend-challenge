export class HttpError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, message: string, body?: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.body = body
  }
}

export class NetworkError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'NetworkError'
  }
}

export class TimeoutError extends Error {
  constructor(ms: number) {
    super(`Request timed out after ${ms}ms`)
    this.name = 'TimeoutError'
  }
}

export interface HttpClientOptions {
  baseUrl: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
  headers?: Record<string, string>
}

export interface RequestInitLite {
  signal?: AbortSignal
}

export interface HttpClient {
  get<T>(path: string, init?: RequestInitLite): Promise<T>
  post<T>(path: string, body: unknown, init?: RequestInitLite): Promise<T>
}

export function createHttpClient({
  baseUrl,
  timeoutMs = 8000,
  fetchImpl,
  headers = {},
}: HttpClientOptions): HttpClient {
  const doFetch = fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args))

  async function request<T>(
    method: 'GET' | 'POST',
    path: string,
    body: unknown,
    init: RequestInitLite = {},
  ): Promise<T> {
    const controller = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)
    init.signal?.addEventListener('abort', () => controller.abort(), { once: true })

    try {
      const response = await doFetch(`${baseUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      })
      const data = await parseBody(response)
      if (!response.ok) {
        throw new HttpError(response.status, `Request failed with status ${response.status}`, data)
      }
      return data as T
    } catch (error) {
      if (error instanceof HttpError) throw error
      if (timedOut) throw new TimeoutError(timeoutMs)
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      throw new NetworkError('Network request failed', { cause: error })
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    get: (path, init) => request('GET', path, undefined, init),
    post: (path, body, init) => request('POST', path, body, init),
  }
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
