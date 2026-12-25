import { installQuasarPlugin } from '@quasar/quasar-app-extension-testing-unit-vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { Notify } from 'quasar'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App.vue'
import criaRouter from '@/router/index.js'
import rotas from '@/router/routes.js'
import { botao, criaAxiosFalso } from '../helpers.js'

installQuasarPlugin({ plugins: { Notify } })

// Quasar fills these three at build time (quasar.config.js > build);
// here each test says which kind of build it is simulating.
function simulaBuild ({ servidor = false, modo = 'hash' } = {}) {
  vi.stubEnv('QUASAR_SERVER', servidor ? 'true' : '')
  vi.stubEnv('QUASAR_VUE_ROUTER_MODE', modo)
  vi.stubEnv('QUASAR_VUE_ROUTER_BASE', '/')
}

async function abreAppEm (caminho) {
  const router = criaRouter()
  router.push(caminho)
  await router.isReady()

  const wrapper = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [router],
      mocks: { $axios: criaAxiosFalso() }
    }
  })
  await flushPromises()
  return { wrapper, router }
}

beforeEach(() => {
  vi.stubEnv('QCLI_TMDB_API_KEY', 'chave-de-teste')
  simulaBuild()
  window.history.replaceState(null, '', '/')
})

describe('rotas do app', () => {
  it('a rota inicial mostra a tela de login dentro do layout', async () => {
    const { wrapper } = await abreAppEm('/')

    const pagina = wrapper.find('.q-layout .q-page-container .content')
    expect(pagina.exists()).toBe(true)
    expect(pagina.text()).toContain('Login')
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
  })

  it('qualquer outro endereço mostra a página 404', async () => {
    const { wrapper } = await abreAppEm('/um/endereco/que-nao-existe')

    expect(wrapper.text()).toContain('Sorry, nothing here...(404)')
    expect(wrapper.find('img').attributes('src')).toContain('sad')
    expect(wrapper.find('.q-layout').exists()).toBe(false)
  })

  it('o botão "Go back" da página 404 leva de volta para a tela inicial', async () => {
    const { wrapper, router } = await abreAppEm('/nao-existe')

    await botao(wrapper, 'Go back').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/')
    expect(wrapper.text()).not.toContain('Sorry, nothing here')
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
  })

  it('só existem duas rotas: a inicial e a de "não encontrado", que fica por último', () => {
    expect(rotas.map(rota => rota.path)).toEqual(['/', '/:catchAll(.*)*'])
  })
})

describe('modo do router', () => {
  it('no app (SPA e Electron) o endereço fica depois do # e a página volta ao topo ao navegar', async () => {
    simulaBuild({ modo: 'hash' })
    const rolar = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const router = criaRouter()

    await router.push('/nao-existe')

    expect(router.resolve('/nao-existe').href).toBe('#/nao-existe')
    expect(window.location.hash).toBe('#/nao-existe')
    await vi.waitFor(() => expect(rolar).toHaveBeenCalled())
    expect(rolar.mock.calls.at(-1)[0]).toMatchObject({ left: 0, top: 0 })
  })

  it('se o build for configurado com vueRouterMode "history", usa o endereço sem #', async () => {
    simulaBuild({ modo: 'history' })
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const router = criaRouter()

    await router.push('/nao-existe')

    expect(router.resolve('/nao-existe').href).toBe('/nao-existe')
    expect(window.location.pathname).toBe('/nao-existe')
    expect(window.location.hash).toBe('')
  })

  it('no servidor (SSR) a navegação fica só em memória, sem mexer no endereço do navegador', async () => {
    simulaBuild({ servidor: true })
    const router = criaRouter()

    await router.push('/nao-existe')

    expect(router.currentRoute.value.path).toBe('/nao-existe')
    expect(window.location.pathname).toBe('/')
    expect(window.location.hash).toBe('')
  })
})
