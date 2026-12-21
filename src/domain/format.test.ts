import { addYears, formatDate, formatEuro, initials, pluralize } from './format'

describe('format', () => {
  it('formats euros with thousands separators', () => {
    expect(formatEuro(34900)).toBe('€34,900')
    expect(formatEuro(0)).toBe('€0')
  })
  it('formats dates in UTC, day-month-year', () => {
    expect(formatDate(new Date('2020-11-30T00:00:00Z'))).toBe('30 November 2020')
  })
  it('adds whole years without mutating the input', () => {
    const d = new Date('2020-11-30T00:00:00Z')
    expect(addYears(d, 1).toISOString()).toBe('2021-11-30T00:00:00.000Z')
    expect(d.toISOString()).toBe('2020-11-30T00:00:00.000Z')
  })
  it('pluralizes', () => {
    expect(pluralize(1, 'Year')).toBe('1 Year')
    expect(pluralize(3, 'hour')).toBe('3 hours')
  })
  it('builds initials', () => {
    expect(initials('Ivan Puzyrevskiy')).toBe('IP')
    expect(initials('  ')).toBe('')
  })
})
