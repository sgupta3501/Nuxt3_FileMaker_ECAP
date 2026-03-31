// server/middleware/auth.ts
import { defineEventHandler, createError } from 'h3'

const PUBLIC_API = new Set([
  '/api/login',
  '/api/logout',
  '/api/session',
  '/api/forgotPassword',
  '/api/resetPassword',
  '/api/getLoginURL',
  '/api/contactUs'
])

export default defineEventHandler((event) => {
  const path = event.path || ''

  // Only protect API routes
  if (!path.startsWith('/api/')) return

  // Allow public routes
  if (PUBLIC_API.has(path)) return

  // ✅ Check your session state
  const data: any = event.context.sessionData || {}
  if (!data.loggedIn) {
    throw createError({ statusCode: 401, message: 'Unauthorized – login required' })
  }
})
