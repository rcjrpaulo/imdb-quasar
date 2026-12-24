import { defineBoot } from '#q-app'
import axios from 'axios'

export default defineBoot(({ app }) => {
  // makes this.$axios available in the components (Options API)
  app.config.globalProperties.$axios = axios
})

export { axios }
