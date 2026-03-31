// /middleware/navScript.ts
/*export default defineNuxtRouteMiddleware(async () => {
  try {
    const nuxtApp = useNuxtApp()
    const store = (nuxtApp as any)?.$store
    const user  = store?.state?.user ?? {}

    const body = {
      userID: user?.id ?? null,
      isLoggedInAs: user?.isLoggedInAs ?? null
    }

    await $fetch('/api/userNav', { method: 'POST', body })
  } catch (e) {
    console.error('[navScript]', e)
  }
})*/


// middleware/nav-script.ts
import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'

export default defineNuxtRouteMiddleware(async () => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase || '/api'

  try {
    const appStore = useAppStore()
    const { user } = storeToRefs(appStore)

    // We can still call userNav even if user is null – server
    // can read the session cookie just like in Nuxt2.
    const body = {
      userID: user.value?.id ?? user.value?.userID ?? null,
      isLoggedInAs: user.value?.isLoggedInAs ?? false,
    }

    const url = `${apiBase}/userNav`
    console.log('[navScript] calling', url, 'with', body)

    const navResponse = await $fetch(url, {
      method: 'POST',
      body,
      credentials: 'include',
    })

    console.log('[navScript] /userNav response:', navResponse)

    // If you eventually want to keep anything from the response
    // (like menu items, facilities, etc.), you can update the store here:
    //
    // appStore.setSomething(navResponse)

  } catch (e) {
    console.error('[navScript] ERROR:', e)
  }
})
