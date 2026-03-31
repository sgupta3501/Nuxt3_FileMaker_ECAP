<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/store/appStore'

definePageMeta({ layout: 'home' })
useHead({ title: 'eCAP® | Login' })

const router = useRouter()
const route = useRoute()
const app = useAppStore()

// Data
const username = ref<string | null>(null)
const password = ref<string | null>(null)
const hash = ref<string | null>(null)
const isLoading = ref(false)
const note = ref('')
const noteType = ref('is-info')

// Computed
const isIE = computed(() => {
  const ua = typeof navigator === 'undefined' ? '' : (globalThis.navigator?.userAgent ?? '')
  return /MSIE |Trident.*rv:11\./.test(ua)
})

// Methods
function toast(msg: string, type = 'is-info') {
  note.value = msg
  noteType.value = type
  setTimeout(() => { note.value = '' }, 3000)
}

function requireFields() {
  if (!username.value || !password.value) {
    toast('Please fill in all fields', 'is-danger')
    return
  }
  submit()
}

async function submit() {
  isLoading.value = true
  const currentPassword = password.value
  
  try {
    // Call login API
    const res = await $fetch<any>('/api/login', {
      method: 'POST',
      body: {
        username: username.value,
        password: password.value,
        hash: hash.value
      }
    })

    console.log('Login response:', res) // ← DEBUG: Check if corporationID is here

    if (!res?.loggedIn) {
      throw new Error(res?.error || 'Login failed')
    }

    // Fetch facilities based on user type
    if (res.userType !== 'User') {
      const searchCriteria = { 
        query: [{ _kftCorporationID: res.corporationID }] 
      }
      const fac = await $fetch<any>('/api/facilities', {
        method: 'POST',
        body: searchCriteria
      })
      app.SET_FACILITIES(fac?.data || [])
    } else {
      const searchCriteria = { query: [] as any[] }
      ;(res.availableFacilities || []).forEach((id: string) => {
        searchCriteria.query.push({
          _kftCorporationID: res.corporationID,
          isActive: 1,
          __kptID: id
        })
      })
      const fac = await $fetch<any>('/api/facilities', {
        method: 'POST',
        body: searchCriteria
      })
      app.SET_FACILITIES(fac?.data || [])
    }

    // Set UI defaults (IMPORTANT!)
    app.SET_UI({
      showCompletedTask: false,
      showArchived: false,
      stateFilter: '',
      regionFilter: ''
    })

    // Store user with all properties
    const userToStore = {
      ...res,
      allFacilities: app.facilities,
      isNotLoginAs: !hash.value
    }

    console.log('Storing user:', userToStore) // ← DEBUG: Verify corporationID is included
    app.SET_USER(userToStore)

    // Route based on user type
    if (res.passwordExpired && !hash.value) {
      router.push({ name: 'resetPassword', params: { currentPassword } })
    } else {
      toast('Logged In Successfully', 'is-success')
      if (res.isSuperUser == 1) {
        router.push({ name: 'contactList' })
      } else if (res.userType === 'Limited View') {
        router.push({ name: 'documents' })
      } else {
        router.push({ name: 'index' })
      }
    }
  } catch (e: any) {
    console.error('Login error:', e)
    toast(String(e?.data?.message || e?.message || e || 'Login failed'), 'is-danger')
  } finally {
    isLoading.value = false
  }
}

// Mounted
onMounted(() => {
  const queryHash = route.query.hash as string
  const queryUsername = route.query.username as string

  if (queryHash) {
    const userTemp = { ...app.user, loggedIn: false }
    app.SET_USER(userTemp)
    hash.value = queryHash
    password.value = queryHash
    username.value = queryUsername
    submit()
  }

  if (app.user?.loggedIn) {
    router.push({ name: 'index' })
  }
})
</script>

<template>
  <section class="section">
    <div>
      <a href="https://augustmack.com/">
        <img class="logo" src="https://dev.ecapsolution.com/logos/ecaplogo.png">
      </a>

      <p v-if="$route.query.message">{{ $route.query.message }}</p>

      <!-- lightweight toast -->
      <div v-if="note" :class="['notification', noteType]" role="alert">{{ note }}</div>

      <div class="field has-addons-centered">
        <label class="label">Email</label>
        <div class="control">
          <input v-model="username" @keyup.enter="requireFields" class="input is-large" type="text" placeholder="Email">
        </div>
      </div>

      <div class="field has-addons-centered">
        <label class="label">Password</label>
        <div class="control">
          <input v-model="password" @keyup.enter="requireFields" class="input is-large" type="password" placeholder="Password">
        </div>
      </div>

      <progress v-if="isLoading" class="progress is-small is-info" max="100">Loading…</progress>

      <div class="actionsbox">
        <button type="button" @click="requireFields" class="button is-info loginButton">Login</button>
        <NuxtLink to="/forgotPassword" class="forgotPassword">Forgot Password?</NuxtLink>
      </div>

      <div v-if="isIE" class="warningText">
        <p>
          If you are using Internet Explorer, please consider changing your browser for use of this website. Thank you.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.warningText {
  background-color:  #002747;
  color: white;
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  text-align: center;
  padding-bottom: 5px;
  padding-top: 5px;
}

.forgotPassword {
  padding-left: 10px;
  padding-top: 8px;
}

.section {
  max-width: 400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  height: 100vh;
}

.actionsbox {
  margin: 0 auto;
  padding-bottom: 50px;
}

.loginButton, .forgotPassword {
  margin-top: 10px;
  margin-bottom: 30px;
  float: left;
}

.field {
  width: 100%;
  margin-bottom: 10px;
}

.logo {
  width: auto;
  display: block;
  margin-left: auto;
  margin-right: auto;
}
</style>