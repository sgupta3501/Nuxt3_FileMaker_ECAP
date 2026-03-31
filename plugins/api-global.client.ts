// Makes `this.api(...)` available in every Vue Options-API component
import { defineNuxtPlugin } from 'nuxt/app'  
import { useApi } from '~/composables/useApi'

export default defineNuxtPlugin((nuxtApp) => {
  const api = useApi()
  // expose as this.api (no $ prefix)
  nuxtApp.vueApp.config.globalProperties.api = api
})
