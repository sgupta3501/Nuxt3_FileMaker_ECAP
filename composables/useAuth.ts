// composables/useApi.ts

import { useApi } from '~/composables/useApi'

export function useAuth() {
  const api  = useApi()
  const user = useState<any>('user')
  const ui   = useState<any>('ui')
  const authCookie = useCookie('auth_token') // if you set one

  const logout = async () => {
    try {
      // hit your new server route
      await api('/logout', { method: 'POST' })
    } catch (e) {
      console.error('[logout]', e)
    } finally {
      // clear client state/cookie either way
      authCookie.value = null
      user.value = null
      ui.value = { regionFilter: '', stateFilter: '' }
      await navigateTo('/login')
    }
  }

  return { logout }
}
