// composables/useApi.ts
/*import { useRuntimeConfig, useCookie } from 'nuxt/app'

export function useApi() {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('auth_token') // optional

  return $fetch.create({
    baseURL: (config.public.apiBase as string) || '/api', // cast fixes TS error
    credentials: 'include',
    headers: token.value ? { Authorization: `Bearer ${token.value}` } : undefined,
    onResponseError({ response }) {
      if (response.status === 401 && process.client) {
        location.href = '/login?message=Session expired'
      }
    }
  })
}*/



// composables/useApi.ts
/*import { useRuntimeConfig, useCookie } from 'nuxt/app'
import { ofetch } from 'ofetch'

export function useApi() {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('auth_token')

  return ofetch.create({
    baseURL: (config.public.apiBase as string) || '/api',
    credentials: 'include',
    headers: token.value ? { Authorization: `Bearer ${token.value}` } : undefined,

    onRequest({ options }) {
      // Normalize headers so we can safely mutate them
      const hdrs = new Headers(options.headers as HeadersInit)

      // Default JSON for requests with a body (unless caller already set one)
      if (options.body && !hdrs.has('content-type')) {
        hdrs.set('content-type', 'application/json')
      }

      options.headers = hdrs
    },

    onResponse({ response }) {
      // Guard: if proxy fails and HTML comes back, surface a clear error
      const ct = response.headers.get('content-type') || ''
      if (ct.includes('text/html')) {
        throw new Error('Unexpected HTML from API. Check Nuxt /api proxy/routeRules.')
      }
    },

    onResponseError({ response }) {
      if (response.status === 401 && process.client) {
        location.href = '/login?message=Session expired'
      }
    },

    timeout: 15000,
  })
}*/
// composables/useApi.ts
import { useRuntimeConfig, useCookie, useRequestEvent } from 'nuxt/app'
import { ofetch } from 'ofetch'
import { getRequestURL } from 'h3'

export function useApi() {
  const config = useRuntimeConfig()
  const token  = useCookie<string | null>('auth_token')

  // Start with whatever you have in nuxt.config:
  // runtimeConfig.public.apiBase = '/api'
  let baseURL: string = (config.public.apiBase as string) || '/api'

  // In SSR, /api is not a valid URL by itself → build full origin + /api
  if (process.server) {
    const event = useRequestEvent()
    if (event) {
      const origin = getRequestURL(event).origin // e.g. http://localhost:3000
      baseURL = origin + baseURL                 // http://localhost:3000/api
    }
  }

  const api = ofetch.create({
    baseURL,
    credentials: 'include',
    headers: token.value
      ? { Authorization: `Bearer ${token.value}` }
      : undefined,

    // --- typing "any" here just to keep TS quiet ---
    onRequest({ options }: { options: any }) {
      const hdrs = new Headers(options.headers as HeadersInit)

      // Default JSON for requests with a body (unless caller already set one)
      if (options.body && !hdrs.has('content-type')) {
        hdrs.set('content-type', 'application/json')
      }

      options.headers = hdrs
    },

    onResponse({ response }: { response: any }) {
      const ct = response.headers.get('content-type') || ''
      if (ct.includes('text/html')) {
        throw new Error(
          'Unexpected HTML from API. Check Nuxt /api proxy/routeRules.'
        )
      }
    },

    onResponseError({ response }: { response: any }) {
      if (response?.status === 401 && process.client) {
        location.href = '/login?message=Session expired'
      }
    },

    timeout: 15000,
  })

  // Let api.post / api.get etc. exist without TS complaints
  return api as any
}
