import type { HttpClient } from '../api/httpClient'
import { toScholarship } from '../domain/mappers'
import type { Scholarship } from '../domain/types'

export const SCHOLARSHIP_PATH = '/frontend-master.json'

export interface ScholarshipService {
  getScholarship(signal?: AbortSignal): Promise<Scholarship>
  /**
   * The challenge API has no application endpoint, so this is a placeholder that resolves after a
   * short delay. Swap the body for a real POST when one exists; the store and UI won't change.
   */
  apply(slug: string): Promise<void>
}

export function createScholarshipService(http: HttpClient, applyDelayMs = 900): ScholarshipService {
  return {
    async getScholarship(signal) {
      return toScholarship(await http.get<unknown>(SCHOLARSHIP_PATH, { signal }))
    },
    apply: (_slug) => new Promise((resolve) => setTimeout(resolve, applyDelayMs)),
  }
}
