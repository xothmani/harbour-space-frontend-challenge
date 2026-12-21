import { scholarshipService } from '../services'
import { createScholarshipStore } from './scholarshipStore'

export const useScholarshipStore = createScholarshipStore(scholarshipService)
