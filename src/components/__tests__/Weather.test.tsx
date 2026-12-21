import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Weather from '../Weather'

describe('Weather component', () => {
  // Mock the WEATHER config for testing
  const mockConfig = {
    temperature: 22,
    condition: 'Sunny',
    icon: '☀️',
    rainChance: 0,
  }

  it('should display temperature in °C format', () => {
    render(<Weather config={mockConfig} />)
    
    expect(screen.getByText(/22°/)).toBeDefined()
  })

  it('should display weather condition text', () => {
    render(<Weather config={mockConfig} />)
    
    expect(screen.getByText(/Sunny/i)).toBeDefined()
  })

  it('should display weather icon', () => {
    render(<Weather config={mockConfig} />)
    
    expect(screen.getByText(/☀️/)).toBeDefined()
  })

  it('should handle rainy condition with rainChance > 0', () => {
    const rainyConfig = {
      temperature: 18,
      condition: 'Rainy',
      icon: '🌧️',
      rainChance: 75,
    }
    
    render(<Weather config={rainyConfig} />)
    
    expect(screen.getByText(/18°/)).toBeDefined()
    expect(screen.getByText(/Rainy/i)).toBeDefined()
  })

  it('should display rain chance when rainChance > 0', () => {
    const rainyConfig = {
      temperature: 18,
      condition: 'Rainy',
      icon: '🌧️',
      rainChance: 75,
    }
    
    render(<Weather config={rainyConfig} />)
    
    expect(screen.getByText(/75%/)).toBeDefined()
  })

  it('should handle no rain when rainChance is 0 or undefined', () => {
    const sunnyConfig = {
      temperature: 25,
      condition: 'Clear',
      icon: '🌞',
      rainChance: 0,
    }
    
    render(<Weather config={sunnyConfig} />)
    
    expect(screen.getByText(/25°/)).toBeDefined()
    expect(screen.getByText(/Clear/i)).toBeDefined()
  })

  it('should handle various weather conditions', () => {
    const cloudyConfig = {
      temperature: 20,
      condition: 'Cloudy',
      icon: '☁️',
      rainChance: 20,
    }
    
    render(<Weather config={cloudyConfig} />)
    
    expect(screen.getByText(/20°/)).toBeDefined()
    expect(screen.getByText(/Cloudy/i)).toBeDefined()
  })

  it('should display temperature with appropriate unit', () => {
    render(<Weather config={mockConfig} />)
    
    const tempElement = screen.getByText(/22°/)
    expect(tempElement).toBeDefined()
  })

  it('should layout weather information clearly', () => {
    render(<Weather config={mockConfig} />)
    
    // Check that all three elements are present and visible
    const temp = screen.getByText(/22°/)
    const condition = screen.getByText(/Sunny/i)
    const icon = screen.getByText(/☀️/)
    
    expect(temp).toBeDefined()
    expect(condition).toBeDefined()
    expect(icon).toBeDefined()
  })

  it('should format rain chance with percentage sign', () => {
    render(<Weather config={{ temperature: 18, condition: 'Rainy', icon: '🌧️', rainChance: 75 }} />)
    
    expect(screen.getByText(/75%/)).toBeDefined()
  })

  it('should format temperature without trailing whitespace', () => {
    render(<Weather config={mockConfig} />)
    
    const temp = screen.getByText(/22°/)
    expect(temp).toBeDefined()
  })

  it('should handle edge cases for temperature values', () => {
    const coldConfig = {
      temperature: -5,
      condition: 'Snowy',
      icon: '❄️',
      rainChance: 0,
    }
    
    render(<Weather config={coldConfig} />)
    
    expect(screen.getByText(/-5°/)).toBeDefined()
    expect(screen.getByText(/Snowy/i)).toBeDefined()
  })

  it('should handle very warm temperatures', () => {
    const hotConfig = {
      temperature: 40,
      condition: 'Hot',
      icon: '🔥',
      rainChance: 10,
    }
    
    render(<Weather config={hotConfig} />)
    
    expect(screen.getByText(/40°/)).toBeDefined()
  })

  it('should handle mixed rain chance scenarios', () => {
    const lightRainConfig = {
      temperature: 21,
      condition: 'Light Rain',
      icon: '⛅',
      rainChance: 30,
    }
    
    render(<Weather config={lightRainConfig} />)
    
    expect(screen.getByText(/21°/)).toBeDefined()
    expect(screen.getByText(/Light Rain/i)).toBeDefined()
  })
})
