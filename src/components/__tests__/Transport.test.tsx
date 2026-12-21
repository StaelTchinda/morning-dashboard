import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Transport from '../Transport'

describe('Transport component', () => {
  const routes = [
    { line: 'Line 46', destination: 'Downtown', station: 'Home Station', time: '08:25', icon: '🚇' },
    { line: 'Bus 12', destination: 'Office Hub', station: 'Park Stop', time: '08:30', icon: '🚌' },
  ]

  it('renders transport header', () => {
    render(<Transport routes={routes} />)
    expect(screen.getByText(/Departures/i)).toBeDefined()
  })

  it('renders route details', () => {
    render(<Transport routes={routes} />)
    expect(screen.getByText('Line 46')).toBeDefined()
    expect(screen.getByText(/Downtown/)).toBeDefined()
    expect(screen.getByText('Home Station')).toBeDefined()
    expect(screen.getByText('08:25')).toBeDefined()
  })

  it('renders multiple routes', () => {
    render(<Transport routes={routes} />)
    expect(screen.getByText('Bus 12')).toBeDefined()
    expect(screen.getByText('08:30')).toBeDefined()
  })
})
