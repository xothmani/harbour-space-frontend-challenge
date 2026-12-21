import { http, HttpResponse } from 'msw'
import { createHttpClient, HttpError } from '../api/httpClient'
import { InvalidResponseError } from '../domain/mappers'
import { API, SCHOLARSHIP_URL, server } from '../test/server'
import { createScholarshipService } from './scholarshipService'

const service = createScholarshipService(createHttpClient({ baseUrl: API }), 0)

describe('scholarshipService', () => {
  it('fetches and maps the scholarship', async () => {
    const s = await service.getScholarship()
    expect(s.name).toBe('Data Science Apprenticeship')
    expect(s.faqs.length).toBeGreaterThan(0)
  })

  it('surfaces HTTP errors', async () => {
    server.use(http.get(SCHOLARSHIP_URL, () => HttpResponse.json({}, { status: 500 })))
    await expect(service.getScholarship()).rejects.toBeInstanceOf(HttpError)
  })

  it('rejects malformed payloads', async () => {
    server.use(http.get(SCHOLARSHIP_URL, () => HttpResponse.json({ nope: true })))
    await expect(service.getScholarship()).rejects.toBeInstanceOf(InvalidResponseError)
  })

  it('resolves the placeholder apply call', async () => {
    await expect(service.apply('x')).resolves.toBeUndefined()
  })
})
