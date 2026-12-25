<template>
  <div class="content">
<!--    TELA DE LOGIN-->
    <div class="form-login">
      <div class="login" v-if="!logado && !telaRegistro">
        <div>
          <div class="input-page window-width bg-light column items-center no-wrap">
            <div class="input-card shadow-4 bg-white column items-center justify-center no-wrap">
              <div class="full-width">
                <q-toolbar>
                  <q-icon name="edit" />
                  <q-toolbar-title>
                    Login
                  </q-toolbar-title>
                </q-toolbar>

                <div class="layout-view layout-padding">
                  <q-field label="Email">
                    <q-input v-model="credentials.email" />
                  </q-field>
                  <q-field label="Senha">
                    <q-input type="password" v-model="credentials.password" />
                  </q-field>
                  <div class="submit row reverse" style="margin-top: 20px;">
                    <q-btn color="primary" @click="logar">Logar</q-btn>
                    <q-btn color="secondary" style="margin-left: 10px; margin-right: 10px;" @click="telaRegistro = 1">Registrar</q-btn>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!--    TELA DE CADASTRO-->
    <div class="form-login">
      <div class="login" v-if="!logado && telaRegistro">
        <div>
          <div class="input-page window-width bg-light column items-center no-wrap">
            <div class="input-card shadow-4 bg-white column items-center justify-center no-wrap">
              <div class="full-width">
                <q-toolbar>
                  <q-icon name="edit" />
                  <q-toolbar-title>
                    Cadastro de usuário
                  </q-toolbar-title>
                </q-toolbar>

                <div class="layout-view layout-padding">
                  <q-field label="Nome do usuário">
                    <q-input v-model="credentials.name" />
                  </q-field>
                  <q-field label="Email de autenticação">
                    <q-input v-model="credentials.email" />
                  </q-field>
                  <q-field label="Senha">
                    <q-input type="password" v-model="credentials.password" />
                  </q-field>
                  <div class="submit row reverse" style="margin-top: 20px;">
                    <q-btn color="secondary" style="margin-left: 10px; margin-right: 10px;" @click="registrar">Registrar</q-btn>
                    <q-btn color="primary" style="margin-left: 10px; margin-right: 10px;" @click="telaRegistro = 0">Voltar</q-btn>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!--    TELA DE FILMES-->
    <div class="row movies" v-show="logado">
      <q-header elevated>
        <q-toolbar>
          <q-toolbar-title>
            Lançamentos
          </q-toolbar-title>

          <div><a href="#" style="color: #FFF;" @click="deslogar">Sair</a></div>
        </q-toolbar>
      </q-header>

      <q-card @click="carregaDetalhes(filme.id)" :key="filme.id" v-for="(filme) in filmes" class="my-card col-3">
        <q-img
          :src="'https://image.tmdb.org/t/p/w500/' + filme.poster_path" :alt="filme.original_title"
        >
          <div class="absolute-bottom text-subtitle2 text-center">
            {{ filme.title }}
          </div>
          <template #error>
            <div class="absolute-bottom text-subtitle2 text-center">
              {{ filme.title }}
            </div>
          </template>
        </q-img>
      </q-card>

      <q-dialog
        v-model="dialog"
        persistent
        :maximized="maximizedToggle"
        transition-show="slide-up"
        transition-hide="slide-down"
        auto-close
      >
        <q-img
          v-if="filmeDetalhes.poster_path"
          :src="'https://image.tmdb.org/t/p/w500/' + filmeDetalhes.poster_path"
        >
          <detalhes-filme :filme="filmeDetalhes" />
          <template #error>
            <detalhes-filme :filme="filmeDetalhes" />
          </template>
        </q-img>
        <detalhes-filme v-else :filme="filmeDetalhes" />
      </q-dialog>
    </div>
  </div>
</template>

<style>
  .my-card {
    max-width: 250px;
  }
  .input-card {
    border-radius: 5px;
    margin-top: -50px;
    width: 80vw;
    max-width: 600px;
    margin: 10vh;
  }
  .layout-padding {margin: 0 32px}
  .submit {margin: 5px}
</style>

<script>
import DetalhesFilme from '@/components/DetalhesFilme.vue'

// API do TMDB; a chave vem do .env (ver .env.example e README)
const TMDB_API_URL = 'https://api.themoviedb.org/3'

// API de autenticação (Laravel) usada no login e no cadastro
const AUTH_API_URL = 'http://apiauth.localhost/api'

export default {
  name: 'PageIndex',
  components: { DetalhesFilme },
  data: function () {
    return {
      titulo: 'PopFilmes',
      credentials: { password: '', email: '', name: '' },
      logado: 0,
      telaRegistro: 0,
      filmes: [],
      filmeDetalhes: '',
      dialog: false,
      maximizedToggle: true
    }
  },
  mounted () {
    this.carregaFilmes()
  },
  methods: {
    buscaNoTmdb (caminho) {
      return this.$axios.get(TMDB_API_URL + caminho, {
        params: { api_key: import.meta.env.QCLI_TMDB_API_KEY, language: 'pt-BR' }
      })
    },
    carregaDetalhes (filmeId) {
      this.buscaNoTmdb('/movie/' + filmeId)
        .then((response) => {
          this.filmeDetalhes = response.data
          this.dialog = true
        })
        .catch((error) => {
          this.$q.notify({
            type: 'negative',
            message: 'Erro ao carregar os detalhes do filme: ' + error.message
          })
        })
    },
    carregaFilmes () {
      if (!import.meta.env.QCLI_TMDB_API_KEY) {
        this.$q.notify({
          type: 'warning',
          message: 'Defina QCLI_TMDB_API_KEY no arquivo .env para carregar os filmes.'
        })
        return
      }

      this.buscaNoTmdb('/movie/popular')
        .then((response) => {
          this.filmes = response.data.results
        })
        .catch((error) => {
          this.$q.notify({
            type: 'negative',
            message: 'Erro ao carregar os filmes do TMDB: ' + error.message
          })
        })
    },
    logar () {
      const { email, password } = this.credentials
      this.$axios.post(AUTH_API_URL + '/login', null, { params: { password, email } })
        .then(() => {
          this.logado = 1
        })
        .catch((error) => {
          alert('Login Inválido! ' + error.message)
          this.logado = 0
        })
    },
    registrar () {
      const { name, email, password } = this.credentials
      this.$axios.post(AUTH_API_URL + '/register', null, { params: { password, email, name } })
        .then(() => {
          this.telaRegistro = 0
          alert('Registrado com sucesso!')
        })
        .catch((error) => {
          alert('Erro ao registrar ' + error.message)
        })
    },
    deslogar () {
      this.logado = 0
      // não deixa o e-mail e a senha preenchidos na tela de login depois de sair
      this.credentials = { password: '', email: '', name: '' }
    }
  }
}
</script>
