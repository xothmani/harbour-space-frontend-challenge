import { act, renderHook } from '@testing-library/react'
import { useTimeLeft } from './useTimeLeft'

describe('useTimeLeft', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T00:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('ticks down every second', () => {
    const { result } = renderHook(() => useTimeLeft(new Date('2027-01-01T00:01:00Z')))
    expect(result.current).toMatchObject({ minutes: 1, seconds: 0, expired: false })
    act(() => void vi.advanceTimersByTime(1000))
    expect(result.current).toMatchObject({ minutes: 0, seconds: 59 })
  })

  it('expires at the deadline and stops ticking', () => {
    const target = new Date('2027-01-01T00:00:02Z')
    const { result } = renderHook(() => useTimeLeft(target))
    act(() => void vi.advanceTimersByTime(5000))
    expect(result.current.expired).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('is expired immediately for a past deadline and never schedules a timer', () => {
    const { result } = renderHook(() => useTimeLeft(new Date('2020-01-01T00:00:00Z')))
    expect(result.current).toMatchObject({ days: 0, expired: true })
    expect(vi.getTimerCount()).toBe(0)
  })
})
