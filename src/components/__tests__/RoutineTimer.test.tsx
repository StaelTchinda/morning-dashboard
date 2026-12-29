import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import RoutineTimer from '../RoutineTimer'

describe('RoutineTimer component', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders routine header and a single play/pause control', () => {
    vi.useFakeTimers()
    render(<RoutineTimer />)
    expect(screen.getByText(/Morning Routine/i)).toBeDefined()
    expect(screen.getByRole('button', { name: /pause/i })).toBeDefined()
    expect(screen.queryByRole('button', { name: /reset/i })).toBeNull()
  })

  it('shows first activity by default', () => {
    vi.useFakeTimers()
    render(<RoutineTimer />)
    expect(screen.getAllByText(/Meditation/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText('60:00').length).toBeGreaterThan(0)
  })

  it('renders all activity blocks', () => {
    render(<RoutineTimer />)
    expect(screen.getAllByText(/Meditation/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Hygiene/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Dressing/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Packing/i).length).toBeGreaterThan(0)
  })
})
