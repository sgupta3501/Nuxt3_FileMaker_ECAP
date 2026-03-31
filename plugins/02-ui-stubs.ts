export default defineNuxtPlugin(() => {
  const getText = (x:any) => typeof x === 'string' ? x : (x?.message ?? '')
  const snackbar = { open: (m:any) => console.info('[snackbar]', getText(m)) }
  const toast    = { open: (m:any) => console.info('[toast]',    getText(m)) }
  const dialog   = { alert:(m:any) => console.info('[dialog]',   getText(m)) }
  const loading  = { open:()=>({ close:()=>{} }) }
  return { provide: { buefy: { snackbar, toast, dialog, loading } } }
})
