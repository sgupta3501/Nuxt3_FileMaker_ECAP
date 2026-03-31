// server/api/login.post.ts
/*import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // run FileMaker script "Web - Login" on layout WEB_LOG, just like Nuxt2
  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Login', {
    username: body.username,
    password: body.password,
    hash: body.hash
  })

  const raw = fmData?.response?.scriptResult

  if (!raw || (typeof raw === 'string' && raw.trim() === '')) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Empty scriptResult from FileMaker login script'
    })
  }

  let scriptResult: any
  try {
    scriptResult = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch (err: any) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid scriptResult JSON from FileMaker'
    })
  }

  // store login info in session like before
  if (scriptResult.loggedIn) {
    event.context.session.loggedIn = true
    event.context.session.authUser = scriptResult
  }

  return scriptResult
})*/

// server/api/login.post.ts
/*import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Login', {
    username: body.username,
    password: body.password,
    hash: body.hash,
  })

  const raw = fmData?.response?.scriptResult

  if (!raw || (typeof raw === 'string' && raw.trim() === '')) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Empty scriptResult from FileMaker login script',
    })
  }

  let scriptResult: any
  try {
    scriptResult = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid scriptResult JSON from FileMaker',
    })
  }

  // ✅ Persist into our cookie-backed session
  const ctx: any = event.context
  ctx.sessionData.loggedIn = !!scriptResult.loggedIn
  ctx.sessionData.authUser = scriptResult
  ctx.sessionData.ui = ctx.sessionData.ui || {
    regionFilter: '',
    stateFilter: '',
  }

  await ctx.saveSession?.()

  return scriptResult
})*/
// server/api/login.post.ts
/*import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Login', {
    username: body.username,
    password: body.password,
    hash: body.hash,
  })

  const raw = fmData?.response?.scriptResult

  if (!raw || (typeof raw === 'string' && raw.trim() === '')) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Empty scriptResult from FileMaker login script',
    })
  }

  let scriptResult: any
  try {
    scriptResult = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid scriptResult JSON from FileMaker',
    })
  }

  // ✅ Persist into cookie-backed session
  const ctx: any = event.context
  ctx.sessionData = ctx.sessionData || {}

  ctx.sessionData.loggedIn = !!scriptResult.loggedIn
  ctx.sessionData.authUser = scriptResult
  ctx.sessionData.ui = ctx.sessionData.ui || {
    regionFilter: '',
    stateFilter: '',
  }

  await ctx.saveSession?.()

  return scriptResult
})*/

// server/api/login.post.ts
import { readBody, defineEventHandler, createError } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    username: string
    password: string
    hash?: string
  }>(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Login', {
    username: body.username,
    password: body.password,
    hash: body.hash,
  })

  const raw = fmData?.response?.scriptResult

  if (!raw || (typeof raw === 'string' && raw.trim() === '')) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Empty scriptResult from FileMaker login script',
    })
  }

  let scriptResult: any
  try {
    scriptResult = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    throw new Error('Invalid scriptResult JSON from FileMaker')
  }

  const ctx: any = event.context

  if (scriptResult?.loggedIn) {
    if (!ctx.sessionData || typeof ctx.sessionData !== 'object') {
      ctx.sessionData = {}
    }

    ctx.sessionData.loggedIn = true
    ctx.sessionData.authUser = scriptResult
    ctx.sessionData.ui = ctx.sessionData.ui || {
      regionFilter: '',
      stateFilter: '',
      regionPlaceHolder: '',
      tabs: [],
      showArchived: false,
      showCompletedTask: false,
    }

    await ctx.saveSession?.()
  } else {
    if (ctx.sessionData) {
      ctx.sessionData.loggedIn = false
      ctx.sessionData.authUser = null
      await ctx.saveSession?.()
    }
  }

  return scriptResult
})
