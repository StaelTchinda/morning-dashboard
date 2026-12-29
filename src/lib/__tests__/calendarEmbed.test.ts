import { describe, expect, it } from 'vitest'
import { parseGoogleCalendarEmbedUrl } from '../calendarEmbed'

describe('parseGoogleCalendarEmbedUrl', () => {
  it('accepts a Google Calendar embed URL and opens it in agenda view', () => {
    const url = 'https://calendar.google.com/calendar/embed?src=example%40group.calendar.google.com'

    expect(parseGoogleCalendarEmbedUrl(url)).toBe(`${url}&mode=AGENDA`)
  })

  it.each([
    'http://calendar.google.com/calendar/embed?src=example',
    'https://example.com/calendar/embed?src=example',
    'https://calendar.google.com/calendar/ical/example/private-secret/basic.ics',
    'https://calendar.google.com/calendar/embed',
    'not a URL',
  ])('rejects unsupported calendar URL %s', (url) => {
    expect(parseGoogleCalendarEmbedUrl(url)).toBeNull()
  })
})
