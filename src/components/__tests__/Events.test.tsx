import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Events from '../Events'

describe('Events component', () => {
  const mockEvents = [
    { time: '07:30', title: 'Morning Bible Study' },
    { time: '08:15', title: 'Get ready for work' },
    { time: '08:45', title: 'Departure to Office' },
    { time: '12:00', title: 'Lunch Break' },
    { time: '18:30', title: 'Return from Work' },
  ]

  it('renders calendar header and date', () => {
    render(<Events events={mockEvents} />)
    expect(screen.getByText(/Calendar/i)).toBeDefined()
    expect(screen.getByText(/2026/i)).toBeDefined()
  })

  it('renders up to 5 events', () => {
    render(<Events events={mockEvents} />)
    expect(screen.getByText('07:30')).toBeDefined()
    expect(screen.getByText('Morning Bible Study')).toBeDefined()
    expect(screen.getByText('18:30')).toBeDefined()
  })

  it('shows See All only when more than 5 events', () => {
    const { rerender } = render(<Events events={mockEvents} />)
    expect(screen.queryByRole('button', { name: /see all/i })).toBeNull()

    rerender(<Events events={[...mockEvents, { time: '19:00', title: 'Extra' }]} />)
    expect(screen.getByRole('button', { name: /see all/i })).toBeDefined()
  })

  it('handles empty list', () => {
    render(<Events events={[]} />)
    expect(screen.getByText(/Calendar/i)).toBeDefined()
    expect(screen.queryByText('Morning Bible Study')).toBeNull()
  })
})
