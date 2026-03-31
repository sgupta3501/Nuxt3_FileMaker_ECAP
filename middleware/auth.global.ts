// middleware/auth.global.ts
export default defineNuxtRouteMiddleware(async (to) => {
  // Don't protect the login page itself
  if (to.path === '/login') return

  try {
    // This calls server/api/session.get.ts
    await $fetch('/api/session')
  } catch {
    // Not logged in → send to login page
    return navigateTo('/login')
  }
})
