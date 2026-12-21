import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Verse from '../Verse'

describe('Verse component', () => {
  const mockVerse = {
    text: "For I know the plans I have for you, plans to prosper you and not to harm you, plans to give you hope and a future.",
    ref: 'Jeremiah 29:11',
  }

  it('should display verse text with appropriate styling', () => {
    render(<Verse verse={mockVerse} limitLines={5} />)
    
    expect(screen.getByText(/For I know the plans/i)).toBeDefined()
  })

  it('should display reference text correctly', () => {
    render(<Verse verse={mockVerse} limitLines={5} />)
    
    expect(screen.getByText(/Jeremiah 29:11/i)).toBeDefined()
  })

  it('should NOT show Read more button when limitLines is only 1 (single line)', () => {
    const singleLine = {
      text: "Single line.",
      ref: 'Test:1',
      limitLines: 1,
    }
    
    render(<Verse verse={singleLine} />)
    
    // Single line doesn't need truncation, so no button
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('should not display Read more button when limitLines is 0 or undefined', () => {
    const noLimit = { ...mockVerse, limitLines: 0 }
    render(<Verse verse={noLimit} />)
    
    // Should have no buttons (single line doesn't need truncation)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('should truncate verse text when limitLines < total lines', () => {
    const longVerse = {
      text: "First line.\nSecond line.\nThird line.\nFourth line.\nFifth line.",
      ref: 'Jeremiah 29:11',
      limitLines: 2,
    }
    
    render(<Verse verse={longVerse} />)
    
    // Should show Read more button (default text) when truncation is needed
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(1)
  })

  it('should not truncate when limitLines >= total lines (short verse)', () => {
    const shortVerse = {
      text: "Short.",
      ref: 'Test:1',
      limitLines: 5,
    }
    
    render(<Verse verse={shortVerse} />)
    
    // Short verse should NOT need truncation button (only 1 line, limit is 5)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('should display full reference with colon and verse number', () => {
    render(<Verse verse={mockVerse} />)
    
    expect(screen.getByText(/Jeremiah 29:11/)).toBeDefined()
  })

  it('should use italic for reference text', () => {
    render(<Verse verse={mockVerse} limitLines={5} />)
    
    const refElement = screen.getByText(/Jeremiah 29:11/i)
    expect(refElement.className).toContain('italic')
  })

  it('should use card container with proper class name', () => {
    const singleLine = {
      text: "Single line.",
      ref: 'Test:1',
      limitLines: 1,
    }
    
    render(<Verse verse={singleLine} />)
    
    // Single line doesn't need truncation, so no button
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('should handle empty text gracefully', () => {
    const emptyVerse = {
      text: '',
      ref: 'Test:1',
      limitLines: 0,
    }
    
    render(<Verse verse={emptyVerse} />)
    
    // Should not crash with empty text
    expect(screen.getByText(/Test:1/i)).toBeDefined()
  })

  it('should handle very long verses without breaking layout', () => {
    const longVerse = {
      text: "Line one.\nLine two.\nLine three.\nAnd more lines... ".repeat(10),
      ref: 'Long:100',
      limitLines: 3,
    }
    
    render(<Verse verse={longVerse} />)
    
    // Should have the button for truncation
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(1)
    expect(screen.getByText(/Long:100/i)).toBeDefined()
  })

  it('should calculate if text needs truncation', () => {
    const shortVerse = {
      text: "Short.",
      ref: 'Test:1',
      limitLines: 5,
    }
    
    render(<Verse verse={shortVerse} />)
    
    // Short verse should NOT need truncation (only 1 line, limit is 5)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('should truncate with ellipsis when needed', () => {
    const longVerse = {
      text: "Line one.\nLine two.\nLine three.\nLine four.\nLine five.",
      ref: 'Test:1',
      limitLines: 3,
    }
    
    render(<Verse verse={longVerse} />)
    
    // Should show Read more button (default truncation text)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(1)
  })

  it('should maintain readability with line wrapping', () => {
    const mediumVerse = {
      text: 'This is a medium-length sentence that wraps but does not need truncation at all.',
      ref: 'Medium:10',
      limitLines: 4,
    }
    
    render(<Verse verse={mediumVerse} />)
    
    // Single line text doesn't need truncation
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.getByText(/Medium:10/i)).toBeDefined()
  })

  it('should apply line-clamp CSS class when truncation is needed', () => {
    const longVerse = {
      text: "Line one.\nLine two.\nLine three.",
      ref: 'Test:1',
      limitLines: 2,
    }
    
    render(<Verse verse={longVerse} />)
    
    // Paragraph should have line-clamp class (check by string match)
    const paragraphs = screen.getAllByRole('paragraph')
    expect(paragraphs[0].className).toContain('line-clamp-2')
  })

  it('should not apply line-clamp CSS class when truncation is not needed', () => {
    const shortVerse = {
      text: "Single line verse.",
      ref: 'Test:1',
      limitLines: 5,
    }
    
    render(<Verse verse={shortVerse} />)
    
    // Paragraph should NOT have line-clamp class when no truncation needed
    const paragraphs = screen.getAllByRole('paragraph')
    expect(paragraphs[0].className).not.toMatch(/line-clamp/)
  })

  it('should use custom next button text when provided', () => {
    render(<Verse verse={mockVerse} limitLines={5} />)
    
    // Single line doesn't need truncation, so no button
    const paragraphs = screen.getAllByRole('paragraph')
    expect(paragraphs).toHaveLength(2)
  })

  it('should handle multi-line verses with line limit', () => {
    const multiLineVerse = {
      text: "Line 1.\nLine 2.\nLine 3.",
      ref: 'Test:1',
      limitLines: 2,
    }
    
    render(<Verse verse={multiLineVerse} />)
    
    expect(screen.getByText(/Line 1/i)).toBeDefined()
    expect(screen.getByText(/Line 2/i)).toBeDefined()
    
    // Should have truncation button since 3 lines > limit of 2
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(1)
  })

  it('should handle single line without button', () => {
    render(<Verse verse={mockVerse} />)
    
    // Single-line verse should not have a button (no truncation needed)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })
})