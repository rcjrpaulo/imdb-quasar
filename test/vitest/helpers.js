import { vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'

export const TMDB_URL = 'https://api.themoviedb.org/3'
export const AUTH_URL = 'http://apiauth.localhost/api'
export const POSTER_URL = 'https://image.tmdb.org/t/p/w500/'

export const FILMES = [
  { id: 11, title: 'Guerra nas Estrelas', original_title: 'Star Wars', poster_path: 'star-wars.jpg' },
  { id: 22, title: 'O Poderoso Chefão', original_title: 'The Godfather', poster_path: 'godfather.jpg' },
  { id: 33, title: 'Filme Sem Pôster', original_title: 'No Poster Movie', poster_path: null }
]

export const DETALHES = {
  11: { id: 11, title: 'Guerra nas Estrelas', overview: 'Uma princesa, um fazendeiro e um contrabandista contra o Império.', poster_path: 'star-wars.jpg' },
  22: { id: 22, title: 'O Poderoso Chefão', overview: 'A história da família Corleone.', poster_path: 'godfather.jpg' },
  33: { id: 33, title: 'Filme Sem Pôster', overview: 'Um filme que o TMDB devolve sem imagem.', poster_path: null }
}

/**
 * Fake HTTP client that answers like the two APIs the app talks to:
 * the TMDB (popular movies and movie details) and the auth API.
 */
export function criaAxiosFalso ({ filmes = FILMES, detalhes = DETALHES } = {}) {
  return {
    get: vi.fn(async (url) => {
      if (url === TMDB_URL + '/movie/popular') {
        return { data: { results: filmes } }
      }
      const id = url.replace(TMDB_URL + '/movie/', '')
      if (detalhes[id]) {
        return { data: detalhes[id] }
      }
      throw new Error('Request failed with status code 404')
    }),
    post: vi.fn(async () => ({ data: { success: true } }))
  }
}

export function botao (wrapper, texto) {
  const encontrado = wrapper.findAll('button').find(b => b.text() === texto)
  if (!encontrado) throw new Error('botão não encontrado: ' + texto)
  return encontrado
}

/** Tells the QImg that the browser finished downloading the picture. */
export async function imagemCarregou (img) {
  Object.defineProperty(img, 'complete', { value: true, configurable: true })
  img.dispatchEvent(new Event('load'))
  await flushPromises()
}

/** Tells the QImg that the browser could not download the picture. */
export async function imagemFalhou (img) {
  img.dispatchEvent(new Event('error'))
  await flushPromises()
}

/** Text of the details dialog, which Quasar renders directly inside <body>. */
export function dialogo () {
  return document.body.querySelector('.q-dialog')
}
