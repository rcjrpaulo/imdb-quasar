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
- Vitest 5 + Vue Test Utils (testes)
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

## Testes

Os testes usam Vitest com a extensão oficial do Quasar
(`@quasar/testing-unit-vitest`). Eles não acessam a internet: o TMDB e a API de
autenticação são simulados.

```bash
# roda todos os testes e mede a cobertura (falha se ficar abaixo de 99%)
npm test

# o mesmo que o comando acima; o relatório em HTML fica em coverage/index.html
npm run coverage

# só os testes, sem cobertura
npm run test:unit:ci

# modo interativo, roda de novo a cada alteração
npm run test:unit
```

A cobertura mínima (99% de linhas, funções, instruções e desvios) está em
`vitest.config.js` e vale para todo o código de `src` e para os arquivos do
Electron em `src-electron`. Os testes ficam em `test/vitest/__tests__`.

## Regras de negócio

Entre parênteses, onde cada regra está no código.

**Entrada no app**

1. O app abre na tela de login. A lista de filmes só aparece depois de um login
   aceito. (`src/pages/Index.vue`: `logado`)
2. No login, o e-mail e a senha são enviados para a API de autenticação
   (`POST /login`). Se a API aceitar, o usuário entra. Se recusar ou não
   responder, aparece "Login Inválido!" e o usuário continua na tela de login.
   (`logar`)
3. O botão Registrar abre a tela de cadastro, que pede nome, e-mail e senha.
   Voltar retorna ao login sem cadastrar. (`telaRegistro`)
4. O cadastro é enviado para a API de autenticação (`POST /register`). Se der
   certo, aparece "Registrado com sucesso!" e o app volta para o login: cadastrar
   não faz o login sozinho. Se der errado, aparece o erro e o usuário continua na
   tela de cadastro. (`registrar`)
5. O app não confere os campos e não guarda a sessão. Quem aceita ou recusa é a
   API, e recarregar a página volta para o login. (`logar`, `registrar`)
6. Sair volta para a tela de login, esconde os filmes e limpa o e-mail e a
   senha digitados. (`deslogar`)

**Filmes**

7. Ao abrir, o app busca no TMDB os filmes populares, em português do Brasil,
   usando a chave do `.env`. (`carregaFilmes`, `buscaNoTmdb`)
8. Sem a chave, o app avisa na tela e não chama o TMDB. Se o TMDB responder com
   erro, o app mostra o erro. (`carregaFilmes`)
9. Cada filme aparece como um cartão com o pôster e o título. Se o pôster não
   carregar, o título continua aparecendo. (`src/pages/Index.vue`, cartões
   `.my-card`)
10. Clicar em um filme busca os detalhes dele no TMDB e abre um diálogo em tela
    cheia com o título e a sinopse sobre o pôster. Filme sem pôster mostra o
    título e a sinopse do mesmo jeito. Se a busca falhar, o app mostra o erro e
    não abre o diálogo. (`carregaDetalhes`, `src/components/DetalhesFilme.vue`)
11. Um clique em qualquer ponto do diálogo fecha os detalhes. (`q-dialog` com
    `auto-close`)

**Navegação**

12. Só existe a tela inicial. Qualquer outro endereço mostra a página 404, com
    um botão que volta para a tela inicial. (`src/router/routes.js`,
    `src/pages/Error404.vue`)

**App de desktop (Electron)**

13. O app abre uma janela de 1000x600. Em desenvolvimento ela carrega o
    servidor do Quasar; no app empacotado, o `index.html` que vai junto.
    (`src-electron/electron-main.js`)
14. O DevTools só fica disponível em desenvolvimento ou em build de debug. No
    app final ele é fechado assim que alguém abre. (`electron-main.js`)
15. No macOS o app continua aberto depois de fechar a janela e abre uma nova
    ao ser reativado. No Windows e no Linux, fechar a janela encerra o app.
    (`electron-main.js`)
