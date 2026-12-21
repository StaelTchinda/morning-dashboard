// Extend expect with vitest's built-in DOM matchers
const { expect } = await import('vitest')

// Import and extend expect with DOM testing utilities from @testing-library/jest-dom
// This loads the matchers but since we're using vitest globals, they should be available
await import('@testing-library/jest-dom/vitest.mjs')

export {}
