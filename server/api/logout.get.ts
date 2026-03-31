// server/api/logout.get.ts
/*import { defineEventHandler } from 'h3'
import { useSession } from 'h3'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  const session = await useSession(event, {
    name: 'ecap_session',
    password: config.SESSION_SECRET || 'dev-secret',
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: false,
    },
  })

  // 🧹 clear all session data
  await session.update({})

  return { ok: true }
})*/

// server/api/logout.get.ts
import { defineEventHandler } from 'h3'
import { serialize } from 'cookie'

export default defineEventHandler(async (event) => {
  const ctx: any = event.context
  const res = event.node.res

  // Clear our in-memory session data
  if (ctx.sessionData) {
    ctx.sessionData.loggedIn = false
    ctx.sessionData.authUser = null
    ctx.sessionData.ui = undefined
  }

  // Optionally clear the session cookie itself
  res.setHeader(
    'Set-Cookie',
    serialize('ecap_session', '', {
      httpOnly: false,      // match your session.ts
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    })
  )

  return { ok: true }
})

