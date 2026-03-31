// /middleware/newPassword.js

/*export default function(ctx) {
    if (ctx.store.state.user.passwordExpired && ctx.store.state.user.isNotLoginAs) {
        return ctx.redirect({
            name: 'resetPassword',
            query: {
                redirect: ctx.route.name,
                message: "You must reset your password to continue."
            }
        })
    }
}*/

export default defineNuxtRouteMiddleware(() => {
  const nuxtApp = useNuxtApp() as any
  const user =
    nuxtApp.$store?.state?.user ??
    useState<any>('user').value ??
    null

  const mustReset = !!user?.passwordExpired && !!user?.isNotLoginAs

  if (mustReset && useRoute().name !== 'resetPassword') {
    return navigateTo({
      name: 'resetPassword',
      query: {
        redirect: useRoute().name as any,
        message: 'You must reset your password to continue.'
      }
    })
  }
})
