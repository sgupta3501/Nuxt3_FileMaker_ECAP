// server/middleware/session.ts
import { eventHandler } from 'h3'
import { parse, serialize } from 'cookie'
import { v4 as uuidv4 } from 'uuid'

// tiny in-memory store: { [sid]: any }
// (exactly like express-session behaviour in your dev env)
const store: Record<string, any> = {}

export default eventHandler((event) => {
  const req = event.node.req
  const res = event.node.res

  const cookies = parse(req.headers.cookie || '')
  let sid = cookies['ecap_session']

  // if no session id yet, create one and set cookie
  if (!sid) {
    sid = uuidv4()
    res.setHeader(
      'Set-Cookie',
      serialize('ecap_session', sid, {
        httpOnly: false,     // same as your Nuxt2 setup
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 // 1 day
      })
    )
  }

  // make sure we have a bucket for this sid
  if (!store[sid]) {
    store[sid] = {}
  }

  // attach to context
  const ctx: any = event.context
  ctx.sessionId = sid
  ctx.sessionData = store[sid]
  ctx.saveSession = async () => {
    // no-op: we mutate store[sid] directly
  }
})
