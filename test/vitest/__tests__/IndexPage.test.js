import { installQuasarPlugin } from '@quasar/quasar-app-extension-testing-unit-vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { Notify } from 'quasar'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import IndexPage from '@/pages/Index.vue'
import {
  AUTH_URL,
  DETALHES,
  FILMES,
  POSTER_URL,
  TMDB_URL,
  botao,
  criaAxiosFalso,
  dialogo,
  imagemCarregou,
  imagemFalhou
} from '../helpers.js'

installQuasarPlugin({ plugins: { Notify } })

let axiosFalso
let avisos
let alerta

beforeEach(() => {
  vi.stubEnv('QCLI_TMDB_API_KEY', 'chave-de-teste')
  axiosFalso = criaAxiosFalso()
  avisos = vi.fn()
  alerta = vi.fn()
  vi.stubGlobal('alert', alerta)
})

// Replaces the Quasar notification (this.$q.notify) by a spy, so each test
// can check which message the user would get.
const espiaAvisos = {
  install (app) {
    app.config.globalProperties.$q.notify = avisos
  }
}

async function abreApp ({ plugins = [espiaAvisos] } = {}) {
  const wrapper = mount(IndexPage, {
    attachTo: document.body,
    global: { plugins, mocks: { $axios: axiosFalso } }
  })
  await flushPromises()
  return wrapper
}

async function preenche (wrapper, valores) {
  const campos = wrapper.findAll('.form-login input')
  expect(campos).toHaveLength(valores.length)
  for (const [i, valor] of valores.entries()) {
    await campos[i].setValue(valor)
  }
}

async function abreAppLogado () {
  const wrapper = await abreApp()
  await preenche(wrapper, ['ana@teste.com', 'segredo'])
  await botao(wrapper, 'Logar').trigger('click')
  await flushPromises()
  return wrapper
}

const telaDeFilmes = wrapper => wrapper.find('.movies')
const cartoes = wrapper => wrapper.findAll('.my-card')

describe('tela inicial', () => {
  it('abre na tela de login, com os filmes escondidos', async () => {
    const wrapper = await abreApp()

    const login = wrapper.find('.form-login')
    expect(login.text()).toContain('Login')
    expect(login.text()).toContain('Email')
    expect(login.text()).toContain('Senha')
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
    expect(botao(wrapper, 'Registrar').isVisible()).toBe(true)
    expect(wrapper.text()).not.toContain('Cadastro de usuário')
    expect(telaDeFilmes(wrapper).isVisible()).toBe(false)
  })

  it('o campo de senha esconde o que é digitado', async () => {
    const wrapper = await abreApp()

    const campos = wrapper.findAll('.form-login input')
    expect(campos[0].attributes('type')).toBe('text')
    expect(campos[1].attributes('type')).toBe('password')
  })
})

describe('filmes populares do TMDB', () => {
  it('busca os filmes populares ao abrir, em português e com a chave do .env', async () => {
    await abreApp()

    expect(axiosFalso.get).toHaveBeenCalledTimes(1)
    expect(axiosFalso.get).toHaveBeenCalledWith(TMDB_URL + '/movie/popular', {
      params: { api_key: 'chave-de-teste', language: 'pt-BR' }
    })
    expect(avisos).not.toHaveBeenCalled()
  })

  it('sem a chave no .env, avisa o usuário e não chama o TMDB', async () => {
    vi.stubEnv('QCLI_TMDB_API_KEY', '')

    const wrapper = await abreApp()

    expect(axiosFalso.get).not.toHaveBeenCalled()
    expect(avisos).toHaveBeenCalledTimes(1)
    expect(avisos).toHaveBeenCalledWith({
      type: 'warning',
      message: 'Defina QCLI_TMDB_API_KEY no arquivo .env para carregar os filmes.'
    })
    expect(cartoes(wrapper)).toHaveLength(0)
  })

  it('o aviso de chave faltando aparece na tela', async () => {
    vi.stubEnv('QCLI_TMDB_API_KEY', '')

    await abreApp({ plugins: [] })

    await vi.waitFor(() => {
      const aviso = document.body.querySelector('.q-notification')
      expect(aviso.textContent).toContain('Defina QCLI_TMDB_API_KEY no arquivo .env para carregar os filmes.')
    })
  })

  it('se o TMDB falhar, mostra o erro e continua na tela de login', async () => {
    axiosFalso.get.mockRejectedValueOnce(new Error('Request failed with status code 401'))

    const wrapper = await abreApp()

    expect(avisos).toHaveBeenCalledWith({
      type: 'negative',
      message: 'Erro ao carregar os filmes do TMDB: Request failed with status code 401'
    })
    expect(cartoes(wrapper)).toHaveLength(0)
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
  })

  it('mostra um cartão por filme, com o pôster e o título', async () => {
    const wrapper = await abreAppLogado()

    expect(cartoes(wrapper)).toHaveLength(FILMES.length)

    const primeiro = cartoes(wrapper)[0]
    const img = primeiro.find('img')
    expect(img.attributes('src')).toBe(POSTER_URL + 'star-wars.jpg')
    expect(img.attributes('alt')).toBe('Star Wars')

    await imagemCarregou(img.element)
    expect(primeiro.text()).toBe('Guerra nas Estrelas')
  })

  it('se o pôster não carregar, o cartão continua mostrando o título do filme', async () => {
    const wrapper = await abreAppLogado()

    const semPoster = cartoes(wrapper)[2]
    await imagemFalhou(semPoster.find('img').element)

    expect(semPoster.text()).toBe('Filme Sem Pôster')
  })
})

describe('login', () => {
  it('envia e-mail e senha para a API de autenticação e, se aceito, mostra os filmes', async () => {
    const wrapper = await abreApp()
    await preenche(wrapper, ['ana@teste.com', 'segredo'])

    await botao(wrapper, 'Logar').trigger('click')
    await flushPromises()

    expect(axiosFalso.post).toHaveBeenCalledTimes(1)
    expect(axiosFalso.post).toHaveBeenCalledWith(AUTH_URL + '/login', null, {
      params: { password: 'segredo', email: 'ana@teste.com' }
    })
    expect(alerta).not.toHaveBeenCalled()
    expect(telaDeFilmes(wrapper).isVisible()).toBe(true)
    expect(telaDeFilmes(wrapper).text()).toContain('Lançamentos')
    expect(telaDeFilmes(wrapper).text()).toContain('Sair')
    expect(wrapper.find('.form-login .login').exists()).toBe(false)
  })

  it('o app não confere os campos: mesmo vazios, quem decide é a API', async () => {
    axiosFalso.post.mockRejectedValueOnce(new Error('Request failed with status code 401'))
    const wrapper = await abreApp()

    await botao(wrapper, 'Logar').trigger('click')
    await flushPromises()

    expect(axiosFalso.post).toHaveBeenCalledWith(AUTH_URL + '/login', null, {
      params: { password: '', email: '' }
    })
    expect(alerta).toHaveBeenCalledWith('Login Inválido! Request failed with status code 401')
  })

  it('se a API recusar, avisa "Login Inválido" e não mostra os filmes', async () => {
    axiosFalso.post.mockRejectedValueOnce(new Error('Request failed with status code 401'))
    const wrapper = await abreApp()
    await preenche(wrapper, ['ana@teste.com', 'senha-errada'])

    await botao(wrapper, 'Logar').trigger('click')
    await flushPromises()

    expect(alerta).toHaveBeenCalledTimes(1)
    expect(alerta).toHaveBeenCalledWith('Login Inválido! Request failed with status code 401')
    expect(telaDeFilmes(wrapper).isVisible()).toBe(false)
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
  })
})

describe('cadastro', () => {
  it('o botão Registrar abre a tela de cadastro e Voltar retorna ao login', async () => {
    const wrapper = await abreApp()

    await botao(wrapper, 'Registrar').trigger('click')

    expect(wrapper.text()).toContain('Cadastro de usuário')
    expect(wrapper.text()).toContain('Nome do usuário')
    expect(wrapper.text()).toContain('Email de autenticação')
    expect(wrapper.findAll('.form-login input')).toHaveLength(3)
    expect(wrapper.findAll('button').map(b => b.text())).toEqual(['Registrar', 'Voltar'])

    await botao(wrapper, 'Voltar').trigger('click')

    expect(wrapper.text()).not.toContain('Cadastro de usuário')
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
  })

  it('envia nome, e-mail e senha; com sucesso avisa e volta para o login', async () => {
    const wrapper = await abreApp()
    await botao(wrapper, 'Registrar').trigger('click')
    await preenche(wrapper, ['Ana', 'ana@teste.com', 'segredo'])

    await botao(wrapper, 'Registrar').trigger('click')
    await flushPromises()

    expect(axiosFalso.post).toHaveBeenCalledTimes(1)
    expect(axiosFalso.post).toHaveBeenCalledWith(AUTH_URL + '/register', null, {
      params: { password: 'segredo', email: 'ana@teste.com', name: 'Ana' }
    })
    expect(alerta).toHaveBeenCalledWith('Registrado com sucesso!')
    expect(wrapper.text()).not.toContain('Cadastro de usuário')
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
    // cadastrar não faz login: os filmes continuam escondidos
    expect(telaDeFilmes(wrapper).isVisible()).toBe(false)
  })

  it('se o cadastro falhar, avisa o erro e continua na tela de cadastro', async () => {
    axiosFalso.post.mockRejectedValueOnce(new Error('Request failed with status code 422'))
    const wrapper = await abreApp()
    await botao(wrapper, 'Registrar').trigger('click')
    await preenche(wrapper, ['Ana', 'email-invalido', 'segredo'])

    await botao(wrapper, 'Registrar').trigger('click')
    await flushPromises()

    expect(alerta).toHaveBeenCalledTimes(1)
    expect(alerta).toHaveBeenCalledWith('Erro ao registrar Request failed with status code 422')
    expect(wrapper.text()).toContain('Cadastro de usuário')
    expect(telaDeFilmes(wrapper).isVisible()).toBe(false)
  })
})

describe('detalhes do filme', () => {
  it('clicar em um filme busca os detalhes no TMDB e abre o diálogo em tela cheia', async () => {
    const wrapper = await abreAppLogado()
    axiosFalso.get.mockClear()

    await cartoes(wrapper)[1].trigger('click')
    await flushPromises()

    expect(axiosFalso.get).toHaveBeenCalledTimes(1)
    expect(axiosFalso.get).toHaveBeenCalledWith(TMDB_URL + '/movie/22', {
      params: { api_key: 'chave-de-teste', language: 'pt-BR' }
    })

    expect(dialogo()).not.toBeNull()
    expect(dialogo().querySelector('.q-dialog__inner--maximized')).not.toBeNull()
    const poster = dialogo().querySelector('img')
    expect(poster.getAttribute('src')).toBe(POSTER_URL + 'godfather.jpg')

    await imagemCarregou(poster)
    expect(dialogo().textContent).toContain(DETALHES[22].title)
    expect(dialogo().textContent).toContain(DETALHES[22].overview)
  })

  it('um clique dentro do diálogo fecha os detalhes', async () => {
    const wrapper = await abreAppLogado()
    await cartoes(wrapper)[0].trigger('click')
    await flushPromises()
    await imagemCarregou(dialogo().querySelector('img'))

    dialogo().querySelector('.q-card').click()

    await vi.waitFor(() => expect(dialogo()).toBeNull())
    // continua logado, na lista de filmes
    expect(telaDeFilmes(wrapper).isVisible()).toBe(true)
  })

  it('filme sem pôster também mostra título e sinopse', async () => {
    const wrapper = await abreAppLogado()

    await cartoes(wrapper)[2].trigger('click')
    await flushPromises()

    expect(dialogo().querySelector('img')).toBeNull()
    expect(dialogo().textContent).toContain(DETALHES[33].title)
    expect(dialogo().textContent).toContain(DETALHES[33].overview)
  })

  it('se o pôster do diálogo não carregar, título e sinopse continuam aparecendo', async () => {
    const wrapper = await abreAppLogado()
    await cartoes(wrapper)[0].trigger('click')
    await flushPromises()

    await imagemFalhou(dialogo().querySelector('img'))

    expect(dialogo().textContent).toContain(DETALHES[11].title)
    expect(dialogo().textContent).toContain(DETALHES[11].overview)
  })

  it('se o TMDB falhar ao buscar os detalhes, mostra o erro e não abre o diálogo', async () => {
    const wrapper = await abreAppLogado()
    axiosFalso.get.mockRejectedValueOnce(new Error('Network Error'))

    await cartoes(wrapper)[0].trigger('click')
    await flushPromises()

    expect(avisos).toHaveBeenCalledWith({
      type: 'negative',
      message: 'Erro ao carregar os detalhes do filme: Network Error'
    })
    expect(dialogo()).toBeNull()
  })
})

describe('sair', () => {
  it('volta para a tela de login, esconde os filmes e limpa e-mail e senha', async () => {
    const wrapper = await abreAppLogado()

    await wrapper.findAll('a').find(a => a.text() === 'Sair').trigger('click')

    expect(telaDeFilmes(wrapper).isVisible()).toBe(false)
    expect(botao(wrapper, 'Logar').isVisible()).toBe(true)
    const campos = wrapper.findAll('.form-login input')
    expect(campos.map(c => c.element.value)).toEqual(['', ''])
  })
})
