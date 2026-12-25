// Placeholder for the "electron" package in the tests.
// Electron is installed only inside /src-electron (and only when the Electron
// mode is used), so vitest.config.js points the "electron" import to this file.
// The tests replace it with their own stand-ins through vi.mock('electron').
export const app = {}
export const BrowserWindow = class {}
export const contextBridge = {}
