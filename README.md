# imdb-quasar (PopFilmes)

Trabalho de faculdade (APS) de 2019: um app que lista os filmes populares do
[TMDB](https://www.themoviedb.org/) e mostra os detalhes de cada um, com tela de
login e de cadastro. Roda no navegador (SPA) e como app de desktop (Electron).

O projeto foi atualizado em dezembro de 2026 para as versões atuais das
ferramentas, mantendo as mesmas telas e o mesmo comportamento.

## Stack

- Quasar 2 + Vue 3 (Options API)
- Quasar CLI com Vite (`@quasar/app-vite` 3, Vite 8)
- Vue Router 5, vue-i18n 11, axios 1
- Electron 45 (modo desktop)
- ESLint 10 (flat config)
- Node 22.22+ ou 24, npm

## Configuração

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie o arquivo `.env` a partir do exemplo e coloque a sua chave do TMDB:

   ```bash
   cp .env.example .env
   ```

   A chave (API Key v3) é gratuita: crie uma conta no TMDB e gere a chave em
   <https://www.themoviedb.org/settings/api>. Ela vai na variável
   `QCLI_TMDB_API_KEY`. O `.env` não é versionado.

   Como o app roda todo no navegador, a chave acaba embutida no build. Não use
   uma chave que precise ficar em segredo.

3. O login e o cadastro chamam uma API de autenticação (Laravel) em
   `http://apiauth.localhost/api`, que não faz parte deste repositório. Sem ela
   o app abre, mas não passa da tela de login. O endereço fica em
   `src/pages/Index.vue`.

## Como rodar

```bash
# navegador, com hot reload
npm run dev

# desktop (Electron)
npm run dev:electron
```

## Build

```bash
# SPA: gera dist/spa (sirva com qualquer servidor de arquivos estáticos)
npm run build

# Electron: gera dist/electron
npm run build:electron
```

As dependências do Electron ficam em `src-electron/package.json` e são
instaladas pelo Quasar CLI na primeira vez que o modo Electron é usado.

## Lint

```bash
npm run lint
```

O lint também roda junto com o build.
