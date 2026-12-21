import { createHttpClient } from '../api/httpClient'
import { config } from '../config'
import { createScholarshipService } from './scholarshipService'

export const scholarshipService = createScholarshipService(
  createHttpClient({ baseUrl: config.apiBaseUrl, timeoutMs: config.requestTimeoutMs }),
)
