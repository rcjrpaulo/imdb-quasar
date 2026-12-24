import { defineBoot } from '#q-app'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: 'en-us',
  fallbackLocale: 'en-us',
  messages
})

export default defineBoot(({ app }) => {
  // Set i18n instance on app
  app.use(i18n)
})

export { i18n }
