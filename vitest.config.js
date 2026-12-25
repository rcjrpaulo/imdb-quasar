import { fileURLToPath } from 'node:url'
import { defineConfig, mergeConfig } from 'vitest/config'
import { quasarViteTestingConfig } from '@quasar/quasar-app-extension-testing-unit-vitest/config'

// https://vitest.dev/config/
export default defineConfig(async () =>
  mergeConfig(await quasarViteTestingConfig(), {
    resolve: {
      alias: {
        // the tests never start the real Electron (see the file below)
        electron: fileURLToPath(new URL('./test/vitest/mocks/electron.js', import.meta.url))
      }
    },
    test: {
      environment: 'happy-dom',
      setupFiles: 'test/vitest/setup-file.js',
      include: [
        // Matches vitest tests in any subfolder of 'src' or into 'test/vitest/__tests__'
        // Matches all files with extension 'js', 'jsx', 'ts' and 'tsx'
        'src/**/*.vitest.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
        'test/vitest/__tests__/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'
      ],
      coverage: {
        provider: 'v8',
        // all the code of the project itself: app (src) and Electron (src-electron)
        include: ['src/**/*.{js,vue}', 'src-electron/*.js'],
        reporter: [['text', { skipFull: false }], 'html'],
        reportsDirectory: 'coverage',
        // "npm test" fails when the coverage drops below these numbers
        thresholds: {
          statements: 99,
          branches: 99,
          functions: 99,
          lines: 99
        }
      }
    }
  })
)
