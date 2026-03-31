// /middleware/limitedView.js

/*export default function(ctx) {
    if (ctx.store.state.user.userType == "Limited View") {
        return ctx.redirect({
            name: 'documents',
            query: {
                redirect: ctx.route.name,
                message: "You do not have access to this page."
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

  if (user?.userType === 'Limited View') {
    return navigateTo({
      name: 'documents',
      query: {
        redirect: useRoute().name as any,
        message: 'You do not have access to this page.'
      }
    })
  }
})
