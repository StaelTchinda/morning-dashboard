import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import RoutineTimer from '../RoutineTimer'

describe('RoutineTimer component', () => {
  it('renders routine header and a single play control', () => {
    render(<RoutineTimer />)
    expect(screen.getByText(/Morning Routine/i)).toBeDefined()
    expect(screen.getByRole('button', { name: /start/i })).toBeDefined()
    expect(screen.queryByRole('button', { name: /reset/i })).toBeNull()
  })

  it('shows first activity by default', () => {
    render(<RoutineTimer />)
    expect(screen.getAllByText(/Meditation/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText('10:00').length).toBeGreaterThan(0)
  })

  it('renders all activity blocks', () => {
    render(<RoutineTimer />)
    expect(screen.getAllByText(/Meditation/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Hygiene/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Dressing/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Packing/i).length).toBeGreaterThan(0)
  })
})
