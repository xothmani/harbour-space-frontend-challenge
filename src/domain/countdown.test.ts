import { getTimeLeft } from './countdown'

describe('getTimeLeft', () => {
  const target = new Date('2027-01-10T12:00:00Z')

  it('splits the remaining time into days, hours, minutes and seconds', () => {
    const now = new Date('2027-01-03T13:03:47Z') // 6d 22h 56m 13s before target
    expect(getTimeLeft(target, now)).toEqual({ days: 6, hours: 22, minutes: 56, seconds: 13, expired: false })
  })

  it('reaches exactly zero at the deadline', () => {
    expect(getTimeLeft(target, target)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true })
  })

  it('clamps to zero after the deadline', () => {
    const late = new Date('2030-01-01T00:00:00Z')
    expect(getTimeLeft(target, late)).toMatchObject({ days: 0, seconds: 0, expired: true })
  })

  it('ignores sub-second remainders', () => {
    const now = new Date(target.getTime() - 1500)
    expect(getTimeLeft(target, now)).toMatchObject({ seconds: 1, expired: false })
  })
})
