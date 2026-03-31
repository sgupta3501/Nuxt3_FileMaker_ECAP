<template>
  <section class="section">
    <p class="title">{{firstName}} {{lastName}}</p>
      <div class="mainCard">
      <div class="field has-addons-centered">
          <label class="label">Username / Email</label>
          <div class="control">
              <input v-model="username" class="input is-medium" type="email" placeholder="Username">
          </div>
      </div>
      <div class="field has-addons-centered">
          <label class="label">First Name</label>
          <div class="control">
              <input v-model="firstName" class="input is-medium" type="email" placeholder="First Name">
          </div>
      </div>
      <div class="field has-addons-centered">
          <label class="label">Last Name</label>
          <div class="control">
              <input v-model="lastName" class="input is-medium" type="email" placeholder="Last Name">
          </div>
      </div>
      <o-checkbox v-model="recieveEmail">
        Receive email notifications when a new report is added
      </o-checkbox>

     <p>Account Type: <strong>{{ user && user.eCapAccess }}</strong></p>

      <p v-if="user && user.eCapAccess === 'Trial'">
        Expiration Date: <strong>{{ user && user.expirationDate }}</strong>
      </p>

      <a
        href="mailto:Marketing@augustmack.com?subject=Request eCAP Portal Full Access&body=I'd like more information on upgrading to full access for the eCAP Portal."
        v-if="user && user.eCapAccess === 'Trial'"
      >
        How do I upgrade my account?
      </a>

      <div class="userActions">
        <o-button
          variant="info" 
          class="updateAccount"
          :style="{ 'background-color': buttonColor(cantUpdate) }"
          @click="updateInfo"
        >
          Update Info
        </o-button>

        <nuxt-link class="main-nav" to="/resetPassword">
          <o-button variant="info"   class="resetPassword">
            Reset Password
          </o-button>
        </nuxt-link>
      </div>
      
      <div v-if="user && user.isSuperUser">
        <h1 class="adminHeader">Admin Only</h1>
        <nuxt-link class="main-nav" to="/contactList">
          <o-button type="is-info" class="resetPassword">View Logins</o-button>
        </nuxt-link>
      </div>

    </div>
  </section>
</template>

<style scoped>

.adminHeader{
  padding-top: 60px;
  padding-bottom: 5px;
  font-size: 24px; 
}

.mainCard{
  background-color: white;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2), 0 6px 20px 0 rgba(0, 0, 0, 0.19);
  padding: 20px;
}

.isActive .isActive:hover{
  background-color: grey; 
}

.userActions{
  padding-top: 15px;
}

.input{
  max-width: 350px;
}

.nuxt-link-active{
  background-color:burlywood;
}

p.menu-label {
  padding-left: 10px;
  padding-top: 10px;
}

.infoBox{
  width: 100%;
  padding: 15px;
}

.section{
  padding: 0 0 0 0;
  margin: 30px;
}

/* match Bulma layout from Nuxt2 */
.field.has-addons-centered {
  max-width: 350px;       /* same visual width as Nuxt2 */
  margin-bottom: 1rem;    /* space between the rows */
}

/* ensure the input stretches to full 350px */
.field.has-addons-centered .control {
  width: 100%;
}

.field.has-addons-centered .control .input {
  width: 100%;
}

.userActions {
  padding-top: 15px;
  display: flex;
  align-items: center;
}

/* space between Update Info and Reset Password */
.userActions .o-button + .o-button {
  margin-left: 0.75rem;
}


</style>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'
import { useApi } from '~/composables/useApi'

definePageMeta({
  middleware: ['protected', 'new-password'],
})

useHead({ title: 'eCAP® | User' })

const api = useApi()
const appStore = useAppStore()
const { user } = storeToRefs(appStore)

// local form state
const username = ref<string>('')
const firstName = ref<string>('')
const lastName = ref<string>('')
const recieveEmail = ref<boolean>(false)

// load initial values from store (like Nuxt2 loadPage)
onMounted(() => {
  const u: any = user.value || {}
  username.value = u.username || ''
  firstName.value = u.firstName || ''
  lastName.value = u.lastName || ''
  recieveEmail.value = !!u.reportNotifications
})

const cantUpdate = computed(() => {
  const u: any = user.value || {}
  return (
    username.value === (u.username || '') &&
    firstName.value === (u.firstName || '') &&
    lastName.value === (u.lastName || '') &&
    recieveEmail.value === !!u.reportNotifications
  )
})

function buttonColor(param: boolean) {
  return param ? 'grey' : ''
}

async function updateInfo() {
  if (cantUpdate.value) {
    // same snackbar as Nuxt2
    // @ts-ignore
    window?.$nuxt?.$buefy?.snackbar?.open?.({
      message: 'There is nothing to update',
      type: 'is-danger',
    })
    return
  }

  try {
    const res: any = await api('/updateInfo', {
      method: 'POST',
      body: {
        username: username.value,
        firstName: firstName.value,
        lastName: lastName.value,
        reportNotifications: recieveEmail.value,
      },
      server: false, // needs browser cookies/localStorage
    })
    if (!res?.success) throw (res?.error || 'Update failed')
  } catch (e: any) {
    console.error(e)
    // @ts-ignore
    window?.$nuxt?.$buefy?.snackbar?.open?.({
      message: String(e),
      type: 'is-danger',
    })
    return
  }

  // update Pinia store so nav, etc. all show new name
  appStore.SET_USER({
    ...(user.value as any),
    username: username.value,
    firstName: firstName.value,
    lastName: lastName.value,
    reportNotifications: recieveEmail.value,
  })

  // @ts-ignore
  window?.$nuxt?.$buefy?.snackbar?.open?.('Information Updated')
}
</script>
