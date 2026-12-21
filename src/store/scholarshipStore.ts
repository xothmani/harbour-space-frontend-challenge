import { create } from 'zustand'
import type { ActionStatus, FaqItem, LoadStatus, Scholarship } from '../domain/types'
import type { ScholarshipService } from '../services/scholarshipService'

export const ALL_CATEGORIES = 'all'

export interface ScholarshipState {
  status: LoadStatus
  scholarship: Scholarship | null
  error: string | null
  sliderIndex: number
  openFaqId: string | null
  faqFilter: string
  applyStatus: ActionStatus
}

export interface ScholarshipActions {
  load(): Promise<void>
  goTo(index: number): void
  next(): void
  prev(): void
  toggleFaq(id: string): void
  setFaqFilter(category: string): void
  apply(): Promise<void>
}

const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong')

/** FAQ items matching the active category filter. */
export function selectVisibleFaqs(state: Pick<ScholarshipState, 'scholarship' | 'faqFilter'>): FaqItem[] {
  const faqs = state.scholarship?.faqs ?? []
  return state.faqFilter === ALL_CATEGORIES ? faqs : faqs.filter((f) => f.category === state.faqFilter)
}

export function createScholarshipStore(service: ScholarshipService) {
  return create<ScholarshipState & ScholarshipActions>()((set, get) => {
    const lastIndex = () => Math.max((get().scholarship?.testimonials.length ?? 1) - 1, 0)
    const clamp = (i: number) => Math.min(Math.max(i, 0), lastIndex())

    return {
      status: 'idle',
      scholarship: null,
      error: null,
      sliderIndex: 0,
      openFaqId: null,
      faqFilter: ALL_CATEGORIES,
      applyStatus: 'idle',

      async load() {
        if (get().status === 'loading') return
        set({ status: 'loading', error: null })
        try {
          const scholarship = await service.getScholarship()
          set({ status: 'success', scholarship, sliderIndex: 0, openFaqId: null, faqFilter: ALL_CATEGORIES })
        } catch (e) {
          set({ status: 'error', error: messageOf(e) })
        }
      },

      goTo: (index) => set({ sliderIndex: clamp(index) }),
      next: () => set({ sliderIndex: clamp(get().sliderIndex + 1) }),
      prev: () => set({ sliderIndex: clamp(get().sliderIndex - 1) }),

      toggleFaq: (id) => set({ openFaqId: get().openFaqId === id ? null : id }),

      setFaqFilter(category) {
        const next = { ...get(), faqFilter: category }
        const stillVisible = selectVisibleFaqs(next).some((f) => f.id === get().openFaqId)
        set({ faqFilter: category, openFaqId: stillVisible ? get().openFaqId : null })
      },

      async apply() {
        const { scholarship, applyStatus } = get()
        if (!scholarship || applyStatus === 'loading' || applyStatus === 'success') return
        set({ applyStatus: 'loading' })
        try {
          await service.apply(scholarship.slug)
          set({ applyStatus: 'success' })
        } catch {
          set({ applyStatus: 'error' })
        }
      },
    }
  })
}

export type ScholarshipStore = ReturnType<typeof createScholarshipStore>
