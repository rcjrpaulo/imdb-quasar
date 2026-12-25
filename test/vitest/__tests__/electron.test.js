// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Stand-ins for the Electron APIs: they only record what the app asks for.
const electron = vi.hoisted(() => {
  const estado = { janelas: [], eventosDoApp: {}, pronto: null }

  class BrowserWindow {
    static getAllWindows () { return estado.janelas }

    constructor (opcoes) {
      this.opcoes = opcoes
      this.eventos = {}
      this.loadURL = vi.fn(async () => {})
      this.loadFile = vi.fn(async () => {})
      this.webContents = {
        openDevTools: vi.fn(),
        closeDevTools: vi.fn(),
        on: (evento, fn) => { this.eventos[evento] = fn }
      }
      estado.janelas.push(this)
    }
  }

  const app = {
    whenReady: () => estado.pronto,
    on: (evento, fn) => { estado.eventosDoApp[evento] = fn },
    quit: vi.fn()
  }

  const contextBridge = { exposeInMainWorld: vi.fn() }

  return { estado, BrowserWindow, app, contextBridge }
})

const quasar = vi.hoisted(() => ({
  registerQuasarRuntime: vi.fn(),
  resolveElectronAssetsPath: caminho => '/electron-assets/' + caminho,
  quasarRuntime: { nome: 'runtime do quasar' }
}))

vi.mock('electron', () => ({
  app: electron.app,
  BrowserWindow: electron.BrowserWindow,
  contextBridge: electron.contextBridge
}))
vi.mock('#q-app/electron/main', () => ({
  registerQuasarRuntime: quasar.registerQuasarRuntime,
  resolveElectronAssetsPath: quasar.resolveElectronAssetsPath
}))
vi.mock('#q-app/electron/preload', () => ({ quasarRuntime: quasar.quasarRuntime }))

// starts the main process the way Electron does: loads the file and fires "ready"
async function iniciaApp ({ dev = false, debug = false, plataforma = 'darwin' } = {}) {
  vi.stubEnv('QUASAR_DEV', dev ? 'true' : '')
  vi.stubEnv('QUASAR_DEBUG', debug ? 'true' : '')
  vi.stubEnv('QUASAR_APP_URL', 'http://localhost:9300')
  vi.spyOn(process, 'platform', 'get').mockReturnValue(plataforma)

  let avisaPronto
  electron.estado.pronto = new Promise(resolve => { avisaPronto = resolve })

  await import('../../../src-electron/electron-main.js')
  avisaPronto()
  await vi.waitFor(() => expect(electron.estado.janelas).toHaveLength(1))
  await assentaJanelas()

  return electron.estado.janelas[0]
}

// createWindow is async: wait until every window finished loading its page
async function assentaJanelas () {
  await vi.waitFor(() => {
    for (const janela of electron.estado.janelas) {
      expect(janela.loadURL.mock.calls.length + janela.loadFile.mock.calls.length).toBe(1)
    }
  })
  await new Promise(resolve => setTimeout(resolve, 0))
}

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  electron.estado.janelas = []
  electron.estado.eventosDoApp = {}
})

describe('processo principal do Electron', () => {
  it('quando o Electron fica pronto, registra o runtime do Quasar e abre uma janela de 1000x600', async () => {
    const janela = await iniciaApp()

    expect(quasar.registerQuasarRuntime).toHaveBeenCalledTimes(1)
    expect(electron.estado.janelas).toHaveLength(1)
    expect(janela.opcoes).toMatchObject({
      width: 1000,
      height: 600,
      useContentSize: true,
      icon: '/electron-assets/icons/icon.png'
    })
  })

  it('a janela roda isolada do Node e carrega o preload do app', async () => {
    const janela = await iniciaApp()

    expect(janela.opcoes.webPreferences.contextIsolation).toBe(true)
    expect(janela.opcoes.webPreferences.preload).toMatch(/src-electron[\\/]electron-preload\.cjs$/)
  })

  it('em desenvolvimento carrega o app pelo servidor do Quasar', async () => {
    const janela = await iniciaApp({ dev: true, debug: true })

    expect(janela.loadURL).toHaveBeenCalledWith('http://localhost:9300')
    expect(janela.loadFile).not.toHaveBeenCalled()
  })

  it('no app empacotado carrega o index.html que vai junto', async () => {
    const janela = await iniciaApp({ dev: false })

    expect(janela.loadFile).toHaveBeenCalledWith('index.html')
    expect(janela.loadURL).not.toHaveBeenCalled()
  })

  it('com debug ligado abre o DevTools', async () => {
    const janela = await iniciaApp({ dev: true, debug: true })

    expect(janela.webContents.openDevTools).toHaveBeenCalledTimes(1)
    expect(janela.eventos['devtools-opened']).toBeUndefined()
  })

  it('em produção não deixa o DevTools aberto: fecha assim que alguém abre', async () => {
    const janela = await iniciaApp({ dev: false, debug: false })

    expect(janela.webContents.openDevTools).not.toHaveBeenCalled()
    expect(janela.webContents.closeDevTools).not.toHaveBeenCalled()

    janela.eventos['devtools-opened']()

    expect(janela.webContents.closeDevTools).toHaveBeenCalledTimes(1)
  })

  it('ao reativar o app sem nenhuma janela aberta (macOS), abre uma nova', async () => {
    await iniciaApp()
    electron.estado.janelas = []

    electron.estado.eventosDoApp.activate()
    await assentaJanelas()

    expect(electron.estado.janelas).toHaveLength(1)
  })

  it('ao reativar o app com a janela já aberta, não abre outra', async () => {
    await iniciaApp()

    electron.estado.eventosDoApp.activate()
    await assentaJanelas()

    expect(electron.estado.janelas).toHaveLength(1)
  })

  it('no macOS o app continua aberto depois de fechar todas as janelas', async () => {
    await iniciaApp({ plataforma: 'darwin' })

    electron.estado.eventosDoApp['window-all-closed']()

    expect(electron.app.quit).not.toHaveBeenCalled()
  })

  it.each(['win32', 'linux'])('no %s o app encerra ao fechar todas as janelas', async (plataforma) => {
    await iniciaApp({ plataforma })

    electron.estado.eventosDoApp['window-all-closed']()

    expect(electron.app.quit).toHaveBeenCalledTimes(1)
  })

  it('se o Node não informar a plataforma, pergunta ao sistema operacional', async () => {
    const os = await import('node:os')
    await iniciaApp({ plataforma: '' })

    electron.estado.eventosDoApp['window-all-closed']()

    // este teste roda em qualquer sistema: o esperado depende de onde ele roda
    expect(electron.app.quit).toHaveBeenCalledTimes(os.platform() === 'darwin' ? 0 : 1)
  })
})

describe('preload do Electron', () => {
  it('expõe para a página apenas o runtime do Quasar, como window.quasarRuntime', async () => {
    await import('../../../src-electron/electron-preload.js')

    expect(electron.contextBridge.exposeInMainWorld).toHaveBeenCalledTimes(1)
    expect(electron.contextBridge.exposeInMainWorld).toHaveBeenCalledWith('quasarRuntime', quasar.quasarRuntime)
  })
})
