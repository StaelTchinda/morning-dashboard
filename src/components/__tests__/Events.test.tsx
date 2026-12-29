import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import Events from '../Events'

const EMBED_URL = 'https://calendar.google.com/calendar/embed?src=example%40group.calendar.google.com'
const CALENDAR_STORAGE_KEY = 'morning-dashboard-calendar-embed'

describe('Events component', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows a minimal prompt when no calendar is configured', () => {
    render(<Events />)

    expect(screen.getByRole('heading', { name: 'Calendar' })).toBeDefined()
    expect(screen.getByText(/Connect a calendar to see your events here/i)).toBeDefined()
    expect(screen.getByRole('button', { name: /connect calendar/i })).toBeDefined()
    expect(screen.queryByTitle('Google Calendar preview')).toBeNull()
    expect(screen.queryByRole('button', { name: /demo|sample/i })).toBeNull()
    expect(screen.queryByText(/December \d{1,2}, 2026/)).toBeNull()
  })

  it('replaces the empty view with public calendar setup instructions', () => {
    render(<Events />)

    fireEvent.click(screen.getByRole('button', { name: /connect calendar/i }))

    expect(screen.queryByText(/Connect a calendar to see your events here/i)).toBeNull()
    expect(screen.getByRole('heading', { name: 'Add a public Google Calendar' })).toBeDefined()
    expect(screen.getByText(/Make available to the public/i)).toBeDefined()
    expect(screen.getByText(/Secret address in iCal format/i)).toBeDefined()
  })

  it('links to Google Calendar in a new tab from the description', () => {
    render(<Events />)

    fireEvent.click(screen.getByRole('button', { name: /connect calendar/i }))
    const link = screen.getByRole('link', { name: 'Google Calendar' })
    expect(link.getAttribute('href')).toBe('https://calendar.google.com/calendar/')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it('saves a public embed URL and opens it in agenda view', () => {
    render(<Events />)

    fireEvent.click(screen.getByRole('button', { name: /connect calendar/i }))
    fireEvent.change(screen.getByLabelText(/Google Calendar embed URL/i), {
      target: { value: EMBED_URL },
    })
    fireEvent.click(screen.getByRole('button', { name: /save and preview/i }))

    const savedUrl = 'https://calendar.google.com/calendar/embed?src=example%40group.calendar.google.com&mode=AGENDA'
    expect(localStorage.getItem(CALENDAR_STORAGE_KEY)).toBe(savedUrl)
    expect(screen.getByTitle('Google Calendar preview').getAttribute('src')).toBe(savedUrl)
  })

  it('places calendar actions below the connected calendar', () => {
    localStorage.setItem(CALENDAR_STORAGE_KEY, `${EMBED_URL}&mode=AGENDA`)
    const markup = renderToStaticMarkup(<Events />)
    const calendarPosition = markup.indexOf('title="Google Calendar preview"')

    expect(calendarPosition).toBeGreaterThanOrEqual(0)
    expect(markup.indexOf('>Edit setup</button>')).toBeGreaterThan(calendarPosition)
    expect(markup.indexOf('>Disconnect</button>')).toBeGreaterThan(calendarPosition)
  })

  it('rejects a private ICS feed URL rather than accepting it as an embed', () => {
    render(<Events />)

    fireEvent.click(screen.getByRole('button', { name: /connect calendar/i }))
    fireEvent.change(screen.getByLabelText(/Google Calendar embed URL/i), {
      target: { value: 'https://calendar.google.com/calendar/ical/example/private-secret/basic.ics' },
    })
    fireEvent.click(screen.getByRole('button', { name: /save and preview/i }))

    expect(screen.getByRole('alert').textContent).toMatch(/public Google Calendar embed URL/i)
    expect(localStorage.getItem(CALENDAR_STORAGE_KEY)).toBeNull()
  })
})
