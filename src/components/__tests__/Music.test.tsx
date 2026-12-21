import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Music from '../Music'

describe('Music component', () => {
  it('renders music placeholder', () => {
    render(<Music />)
    expect(screen.getByText('Music')).toBeDefined()
    expect(screen.getByText(/Connect Spotify/i)).toBeDefined()
  })
})
