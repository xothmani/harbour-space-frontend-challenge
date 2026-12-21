import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import fixture from '../mock/scholarship.json'

export const API = 'http://api.test'
export const SCHOLARSHIP_URL = `${API}/frontend-master.json`

export const handlers = [http.get(SCHOLARSHIP_URL, () => HttpResponse.json(fixture))]

export const server = setupServer(...handlers)
