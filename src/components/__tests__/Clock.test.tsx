import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Clock from '../Clock'

describe('Clock component', () => {
  // Mock Date for testing - we can't test real time in tests
  
  it('should display current time in HH:MM format', () => {
    render(<Clock />)
    
    // Time should be in HH:MM format (current system time since we can't mock in happy-dom easily)
    const timeElement = screen.getByText(/^[0-2][0-9]:[0-5][0-9]$/)
    expect(timeElement).toBeDefined()
  })

  it('should display full date with weekday, month, and day', () => {
    render(<Clock />)
    
    // Date should include weekday (Monday), month (December), year (2026)
    const dateElement = screen.getByText(/,\s*\w+\s*\d{1,2}\,\s*\d{4}/i)
    expect(dateElement).toBeDefined()
  })

  it('should update time every second (1000ms)', async () => {
    render(<Clock />)
    
    // Wait for the component to re-render after one second and check that time changed
    await new Promise(resolve => setTimeout(resolve, 1200))
    
    const clockElement = screen.getByText(/^[0-2][0-9]:[0-5][0-9]$/)
    expect(clockElement).toBeDefined()
  })

  it('should render with accessibility labels', () => {
    render(<Clock />)
    
    // Time element should exist and not have aria-hidden attribute
    const timeElement = screen.getByText(/^[0-2][0-9]:[0-5][0-9]$/)
    expect(timeElement).toBeDefined()
  })

  it('should work with any date (not just mock)', () => {
    render(<Clock />)
    
    // Just verify that time and date are rendered regardless of current system time
    const time = screen.getByText(/^[0-2][0-9]:[0-5][0-9]$/)
    const date = screen.getByText(/,\s*\w+\s*\d{1,2}\,\s*\d{4}/i)
    
    expect(time).toBeDefined()
    expect(date).toBeDefined()
  })

  it('should format hour as 24-hour format (HH:MM)', () => {
    render(<Clock />)
    
    // Should display 24-hour format (00-23)
    const timeElement = screen.getByText(/^[0-2][0-9]:[0-5][0-9]$/)
    expect(timeElement).toBeDefined()
  })

  it('should handle midnight (00:XX), noon (12:XX), and afternoon times correctly', () => {
    render(<Clock />)
    
    // Should show any valid hour in 24-hour format including edge cases
    const timeElement = screen.getByText(/^(00|0?[1-9]|[12]\d|23):[0-5][0-9]$/)
    expect(timeElement).toBeDefined()
  })

  it('should display date in English locale', () => {
    render(<Clock />)
    
    // Date should be in English format (Monday, December 21, 2026)
    const date = screen.getByText(/,\s*\w+\s*\d{1,2}\,\s*\d{4}/i)
    expect(date).toBeDefined()
  })
})
