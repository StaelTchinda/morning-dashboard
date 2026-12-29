import { describe, expect, it } from 'vitest'
import { parseGoogleCalendarEmbedUrl } from '../calendarEmbed'

describe('parseGoogleCalendarEmbedUrl', () => {
  it('accepts a secure Google Calendar embed URL with a calendar source', () => {
    const url = 'https://calendar.google.com/calendar/embed?src=example%40group.calendar.google.com'

    expect(parseGoogleCalendarEmbedUrl(url)).toBe(`${url}&mode=AGENDA`)
  })

  it('forces Google Calendar embeds to use the schedule view', () => {
    const url = 'https://calendar.google.com/calendar/embed?src=demo&mode=MONTH'

    expect(parseGoogleCalendarEmbedUrl(url)).toBe(
      'https://calendar.google.com/calendar/embed?src=demo&mode=AGENDA'
    )
  })

  it.each([
    'http://calendar.google.com/calendar/embed?src=demo',
    'https://example.com/calendar/embed?src=demo',
    'https://calendar.google.com/calendar/ical/demo/basic.ics',
    'https://calendar.google.com/calendar/embed',
    'not a URL',
  ])('rejects unsupported calendar URL %s', (url) => {
    expect(parseGoogleCalendarEmbedUrl(url)).toBeNull()
  })
})
