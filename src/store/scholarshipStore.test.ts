import { toScholarship } from '../domain/mappers'
import fixture from '../mock/scholarship.json'
import type { ScholarshipService } from '../services/scholarshipService'
import { ALL_CATEGORIES, createScholarshipStore, selectVisibleFaqs } from './scholarshipStore'

const scholarship = toScholarship(fixture)

function setup(overrides: Partial<ScholarshipService> = {}) {
  const service: ScholarshipService = {
    getScholarship: vi.fn().mockResolvedValue(scholarship),
    apply: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }
  return { service, store: createScholarshipStore(service) }
}

describe('scholarshipStore', () => {
  describe('load', () => {
    it('moves idle → loading → success', async () => {
      const { store } = setup()
      const pending = store.getState().load()
      expect(store.getState().status).toBe('loading')
      await pending
      expect(store.getState()).toMatchObject({ status: 'success', scholarship, error: null })
    })

    it('records the error message on failure and can retry', async () => {
      const getScholarship = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValue(scholarship)
      const { store } = setup({ getScholarship })
      await store.getState().load()
      expect(store.getState()).toMatchObject({ status: 'error', error: 'boom' })
      await store.getState().load()
      expect(store.getState().status).toBe('success')
    })

    it('does not fire a second request while loading', async () => {
      const { store, service } = setup()
      await Promise.all([store.getState().load(), store.getState().load()])
      expect(service.getScholarship).toHaveBeenCalledTimes(1)
    })
  })

  describe('slider', () => {
    it('navigates and clamps to the number of testimonials', async () => {
      const { store } = setup()
      await store.getState().load()
      const last = scholarship.testimonials.length - 1

      store.getState().prev()
      expect(store.getState().sliderIndex).toBe(0)
      store.getState().next()
      expect(store.getState().sliderIndex).toBe(1)
      store.getState().goTo(99)
      expect(store.getState().sliderIndex).toBe(last)
      store.getState().next()
      expect(store.getState().sliderIndex).toBe(last)
      store.getState().goTo(-3)
      expect(store.getState().sliderIndex).toBe(0)
    })
  })

  describe('faq', () => {
    it('opens one item at a time and toggles it closed', async () => {
      const { store } = setup()
      await store.getState().load()
      store.getState().toggleFaq('faq-0')
      expect(store.getState().openFaqId).toBe('faq-0')
      store.getState().toggleFaq('faq-1')
      expect(store.getState().openFaqId).toBe('faq-1')
      store.getState().toggleFaq('faq-1')
      expect(store.getState().openFaqId).toBeNull()
    })

    it('filters by category and shows everything for "all"', async () => {
      const { store } = setup()
      await store.getState().load()
      expect(selectVisibleFaqs(store.getState())).toHaveLength(scholarship.faqs.length)

      const category = scholarship.faqCategories[1]
      store.getState().setFaqFilter(category)
      const visible = selectVisibleFaqs(store.getState())
      expect(visible.length).toBeGreaterThan(0)
      expect(visible.every((f) => f.category === category)).toBe(true)

      store.getState().setFaqFilter(ALL_CATEGORIES)
      expect(selectVisibleFaqs(store.getState())).toHaveLength(scholarship.faqs.length)
    })

    it('closes the open item when the filter hides it, keeps it when still visible', async () => {
      const { store } = setup()
      await store.getState().load()
      const first = scholarship.faqs[0]
      store.getState().toggleFaq(first.id)

      store.getState().setFaqFilter(first.category)
      expect(store.getState().openFaqId).toBe(first.id)

      const other = scholarship.faqCategories.find((c) => c !== first.category)!
      store.getState().setFaqFilter(other)
      expect(store.getState().openFaqId).toBeNull()
    })
  })

  describe('apply', () => {
    it('goes idle → loading → success and calls the service with the slug', async () => {
      const { store, service } = setup()
      await store.getState().load()
      const pending = store.getState().apply()
      expect(store.getState().applyStatus).toBe('loading')
      await pending
      expect(service.apply).toHaveBeenCalledWith(scholarship.slug)
      expect(store.getState().applyStatus).toBe('success')
    })

    it('ignores apply before load and repeated applies after success', async () => {
      const { store, service } = setup()
      await store.getState().apply()
      expect(service.apply).not.toHaveBeenCalled()
      await store.getState().load()
      await store.getState().apply()
      await store.getState().apply()
      expect(service.apply).toHaveBeenCalledTimes(1)
    })

    it('records an error and allows retry', async () => {
      const apply = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue(undefined)
      const { store } = setup({ apply })
      await store.getState().load()
      await store.getState().apply()
      expect(store.getState().applyStatus).toBe('error')
      await store.getState().apply()
      expect(store.getState().applyStatus).toBe('success')
    })
  })
})
