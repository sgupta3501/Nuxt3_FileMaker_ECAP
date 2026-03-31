// /middleware/protected.js

/*export default function(ctx) {
    if (!ctx.store.state.user.loggedIn) {
        return ctx.redirect({
            name: 'login',
            query: {
                redirect: ctx.route.name,
                message: "You must be logged in to view this page."
            }
        })
    }
}*/
/*export default defineNuxtRouteMiddleware(() => {
  const nuxtApp = useNuxtApp() as any
  // prefer your Vuex bridge if present, else fall back to a Nuxt state atom
  const user =
    nuxtApp.$store?.state?.user ??
    useState<any>('user').value ??
    null

  const loggedIn = !!user?.loggedIn

  if (!loggedIn) {
    return navigateTo({
      name: 'login',
      query: {
        redirect: useRoute().name as any,
        message: 'You must be logged in to view this page.'
      }
    })
  }
})*/
import { useAppStore } from '@/store/appStore'

export default defineNuxtRouteMiddleware(() => {
  const nuxtApp = useNuxtApp() as any
  const appStore = useAppStore()

  // 1) Read legacy user from Vuex or useState
  const legacyUser =
    nuxtApp.$store?.state?.user ??
    useState<any>('user').value ??
    null

  // 2) If Pinia user is empty but legacy user exists, sync it
  if (legacyUser && !appStore.user) {
    appStore.setUser(legacyUser)
  }

  // 3) Decide logged-in based on Pinia first, then legacy
  const effectiveUser = appStore.user || legacyUser
  const loggedIn = !!effectiveUser?.loggedIn

  if (!loggedIn) {
    return navigateTo({
      name: 'login',
      query: {
        redirect: useRoute().name as any,
        message: 'You must be logged in to view this page.',
      },
    })
  }
})
