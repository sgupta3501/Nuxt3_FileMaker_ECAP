// server/api/session.get.ts
/*import { parseCookies } from 'h3'

export default defineEventHandler(async (event) => {
  const cookies = parseCookies(event)
  const token = cookies['auth_token']

  // If no token -> not logged in
  if (!token) {
    return { user: null, ui: { regionFilter: '', stateFilter: '' } }
  }

  // TODO: replace this with your real session lookup (FM/Vantagepoint/etc)
  // e.g., call your legacy API with the token and return its payload.
  // This is a safe placeholder that matches what the app expects.
  return {
    user: {
      id: 'mock-user',
      corporationID: 'mock-corp',
      userType: 'User',
      // ...whatever else your pages read
    },
    ui: {
      regionFilter: '',
      stateFilter: '',
    },
  }
})*/

// server/api/session.get.ts

/*export default defineEventHandler((event) => {
  const sess = (event as any).context.session || {}

  const user = sess.loggedIn ? sess.authUser ?? null : null

  const ui = sess.ui ?? {
    regionFilter: '',
    stateFilter : '',
  }

  return { user, ui }
})
*/
// server/api/session.get.ts
/*export default defineEventHandler((event) => {
  const ctx: any = event.context
  const data = ctx.sessionData || {}

  const user = data.authUser ?? null
  const ui =
    data.ui ??
    {
      regionFilter: '',
      stateFilter: '',
    }

  return { user, ui }
})*/

// server/api/session.get.ts
/*import { defineEventHandler } from 'h3'
import type { UIState } from '@/store/appStore'

const defaultUi: UIState = {
  regionFilter: '',
  stateFilter: '',
  regionPlaceHolder: '',
  tabs: [],
  showArchived: false,
  showCompletedTask: false,
}

export default defineEventHandler((event) => {
  const ctx: any = event.context
  const data: any = ctx.sessionData || {}

  const user = data.loggedIn ? (data.authUser ?? null) : null
  const ui: UIState = { ...defaultUi, ...(data.ui || {}) }

  return { user, ui }
})*/
// server/api/session.get.ts
import { defineEventHandler } from 'h3'
import type { UIState } from '@/store/appStore'

const defaultUi: UIState = {
  regionFilter: '',
  stateFilter: '',
  regionPlaceHolder: '',
  tabs: [],
  showArchived: false,
  showCompletedTask: false,
}

export default defineEventHandler((event) => {
  const ctx: any = event.context
  const data: any = ctx.sessionData || {}

  const user = data.loggedIn ? (data.authUser ?? null) : null
  const ui: UIState = { ...defaultUi, ...(data.ui || {}) }

  // if later you decide to store facilities in the session, you can also return them here
  const facilities = Array.isArray(data.facilities) ? data.facilities : []

  return { loggedIn: !!data.loggedIn, user, ui, facilities }
})




