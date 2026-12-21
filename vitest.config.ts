import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['src/tests/setup.ts'],
    include: ['**/*.test.{ts,tsx}'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/cypress/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build,eslint,prettier}.config.*'
    ],
  },
})

// Enable TS support for .ts files
import { fileURLToPath } from 'url'
import fs from 'fs'

const rootDir = fileURLToPath(new URL('.', import.meta.url))
if (fs.existsSync(`${rootDir}/tsconfig.json`)) {
  const tsconfig = JSON.parse(fs.readFileSync(`${rootDir}/tsconfig.json`, 'utf-8'))
  if (!tsconfig.vitest) {
    tsconfig.vitest = {}
  }
  tsconfig.vitest.tsconfig = {
    paths: [
      ['@/*', `${rootDir}/src/*`]
    ]
  }
  fs.writeFileSync(`${rootDir}/tsconfig.vitest.json`, JSON.stringify(tsconfig, null, 2))
}
