// This file will be run before each test file
import { afterEach, vi } from 'vitest'
import { enableAutoUnmount } from '@vue/test-utils'

// every test starts from a clean page, without leftovers from the previous one
enableAutoUnmount(afterEach)

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
