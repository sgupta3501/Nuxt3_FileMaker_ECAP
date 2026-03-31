// plugins/session.ts
/*type UIState = { regionFilter: string; stateFilter: string }
type SessionPayload = { user: any | null; ui?: Partial<UIState> | null }

export default defineNuxtPlugin(async () => {
  // initialize once; leave `user` as `undefined` until we try to hydrate
  const user = useState<any | null | undefined>('user', () => undefined)
  const ui   = useState<UIState>('ui', () => ({ regionFilter: '', stateFilter: '' }))

  // SSR deep-link or hard refresh will run this; CSR nav will skip if already set
  if (user.value !== undefined) return

  try {
    const data = await $fetch<SessionPayload>('/api/session', { method: 'GET', credentials: 'include' })

    user.value = data?.user ?? null
    ui.value = {
      regionFilter: data?.ui?.regionFilter ?? '',
      stateFilter : data?.ui?.stateFilter  ?? '',
    }
  } catch (e) {
    // fall back to logged-out defaults
    user.value = null
    ui.value = { regionFilter: '', stateFilter: '' }
    // optional: console.warn('[session] hydrate failed:', e)
  }
})*/



// plugins/session.ts
/*export default defineNuxtPlugin(async () => {
  const user = useState<any>('user', () => null)
  const ui   = useState<any>('ui', () => ({
    regionFilter: '',
    stateFilter: ''
   
  }))

  // On server we don’t fetch via HTTP
  if (process.server) return

  // Don’t refetch if we already hydrated (e.g. right after login)
  if (user.value !== null) return

  try {
    const data = await $fetch<{ user: any | null; ui: any }>('/api/session')
    user.value = data.user
    ui.value   = data.ui
  } catch (e) {
    console.error('[session plugin] Failed to fetch /api/session', e)
    user.value = null
    ui.value = { regionFilter: '', stateFilter: '' }
  }
})*/

// plugins/session.ts
/*import type { UIState } from '@/store/appStore'

export default defineNuxtPlugin(async () => {
  const user = useState<any>('user', () => null)
  const ui = useState<UIState>('ui', () => ({
    regionFilter: '',
    stateFilter: '',
    regionPlaceHolder: '',
    tabs: [],
    showArchived: false,
    showCompletedTask: false,
  }))

  // On server we don’t fetch via HTTP
  if (process.server) return

  // Don’t refetch if we already hydrated (e.g. right after login)
  if (user.value !== null) return

  try {
    const data = await $fetch<{ user: any | null; ui: any }>('/api/session')
    user.value = data.user
    ui.value   = data.ui
  } catch (e) {
    const data = await $fetch<{ user: any | null; ui: Partial<UIState> | null }>('/api/session')
    user.value = data.user ?? null
   ui.value = {
    regionFilter: '',
    stateFilter: '',
    regionPlaceHolder: '',
    tabs: [],
    showArchived: false,
    showCompletedTask: false,
  }


  }
})*/

// plugins/session.ts
/*import { useAppStore, type UIState } from '@/store/appStore'
import { storeToRefs } from 'pinia'

const defaultUI: UIState = {
  regionFilter: '',
  stateFilter: '',
  regionPlaceHolder: '',
  tabs: [],
  showArchived: false,
  showCompletedTask: false,
}

export default defineNuxtPlugin(async () => {
  const appStore = useAppStore()
  const { user } = storeToRefs(appStore)

  // Server: skip (we rely on client hydration)
  if (process.server) return

  // If store already has user (just logged in), do nothing
  if (user.value) return

  try {
    const data = await $fetch<{ user: any | null; ui: Partial<UIState> | null }>(
      '/api/session',
      { credentials: 'include' }
    )

    appStore.SET_USER(data.user ?? null)
    appStore.SET_UI({ ...defaultUI, ...(data.ui ?? {}) })
  } catch (e) {
    console.error('[session plugin] Failed to fetch /api/session', e)
    appStore.SET_USER(null)
    appStore.SET_UI(defaultUI)
  }
})*/
// plugins/session.ts
import { useAppStore, type UIState } from '@/store/appStore'
import { storeToRefs } from 'pinia'

const defaultUI: UIState = {
  regionFilter: '',
  stateFilter: '',
  regionPlaceHolder: '',
  tabs: [],
  showArchived: false,
  showCompletedTask: false,
}

export default defineNuxtPlugin(async (nuxtApp) => {
  const appStore = useAppStore()
  const { user, ui, facilities } = storeToRefs(appStore)

  // ---------- SERVER: hydrate from session middleware ----------
  if (process.server) {
    const event: any = nuxtApp.ssrContext?.event
    const data = event?.context?.sessionData

    if (data?.authUser && data.loggedIn) {
      appStore.SET_USER(data.authUser)
      appStore.SET_UI({ ...defaultUI, ...(data.ui ?? {}) })

      // if you ever store facilities in session, hydrate them here too
      if (Array.isArray(data.facilities)) {
        appStore.SET_FACILITIES(data.facilities)
      }
    }

    return
  }

  // ---------- CLIENT: first load, call /api/session if store empty ----------
  if (!user.value) {
    try {
      const data = await $fetch<{ user: any | null; ui: Partial<UIState> | null; facilities?: any[] }>(
        '/api/session',
        { credentials: 'include' }
      )

      appStore.SET_USER(data.user ?? null)
      appStore.SET_UI({ ...defaultUI, ...(data.ui ?? {}) })

      if (Array.isArray(data.facilities)) {
        appStore.SET_FACILITIES(data.facilities)
      }
    } catch (e) {
      console.error('[session plugin] Failed to fetch /api/session', e)
      appStore.SET_USER(null)
      appStore.SET_UI(defaultUI)
    }
  }

  // ---------- CLIENT: if user exists but facilities empty, re-fetch ----------
  if (user.value && (!facilities.value || facilities.value.length === 0)) {
    try {
      const u: any = user.value
      let searchCriteria: any

      if (u.userType !== 'User') {
        // same logic as login.vue
        searchCriteria = { query: [{ _kftCorporationID: u.corporationID }] }
      } else {
        searchCriteria = { query: [] as any[] }
        ;(u.availableFacilities || []).forEach((id: string) => {
          searchCriteria.query.push({
            _kftCorporationID: u.corporationID,
            isActive: 1,
            __kptID: id,
          })
        })
      }

      const fac = await $fetch<any>('/api/facilities', {
        method: 'POST',
        body: searchCriteria,
      })

      appStore.SET_FACILITIES(fac?.data || [])
    } catch (e) {
      console.error('[session plugin] Failed to refetch facilities', e)
    }
  }
})

