import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import Events from '../Events'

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

  it('replaces the empty view with the setup tutorial', () => {
    render(<Events />)

    fireEvent.click(screen.getByRole('button', { name: /connect calendar/i }))

    expect(screen.queryByText(/Connect a calendar to see your events here/i)).toBeNull()
    expect(screen.getByRole('heading', { name: 'Add a public Google Calendar' })).toBeDefined()
    expect(screen.getByText(/Make available to the public/i)).toBeDefined()
  })

  it('links to Google Calendar in a new tab from the description', () => {
    render(<Events />)

    const link = screen.getByRole('link', { name: 'Google Calendar' })
    expect(link.getAttribute('href')).toBe('https://calendar.google.com/calendar/')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it('places calendar actions below the connected calendar', () => {
    localStorage.setItem(
      'morning-dashboard-calendar-embed',
      'https://calendar.google.com/calendar/embed?src=example%40group.calendar.google.com'
    )
    const markup = renderToStaticMarkup(<Events />)
    const calendarPosition = markup.indexOf('title="Google Calendar preview"')

    expect(calendarPosition).toBeGreaterThanOrEqual(0)
    expect(markup.indexOf('>Edit setup</button>')).toBeGreaterThan(calendarPosition)
    expect(markup.indexOf('>Disconnect</button>')).toBeGreaterThan(calendarPosition)
  })

  it('rejects an ICS feed URL instead of treating it as an embed URL', () => {
    render(<Events />)

    fireEvent.click(screen.getByRole('button', { name: /connect calendar/i }))
    fireEvent.change(screen.getByLabelText(/Google Calendar embed URL/i), {
      target: { value: 'https://calendar.google.com/calendar/ical/private/basic.ics' },
    })
    fireEvent.click(screen.getByRole('button', { name: /save and preview/i }))

    expect(screen.getByRole('alert').textContent).toMatch(/public Google Calendar embed URL/i)
    expect(localStorage.getItem('morning-dashboard-calendar-embed')).toBeNull()
  })
})
