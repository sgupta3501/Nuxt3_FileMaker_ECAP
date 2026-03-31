<template>
  <ul class="menu-list">
    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" :class="forceActive" to="/" active-class="nuxt-link-active">
        <o-icon icon="google-analytics" size="small"></o-icon>
        Dashboard
      </NuxtLink>
    </li>

    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" to="/projectList" active-class="nuxt-link-active">
        <o-icon icon="folder" size="small"></o-icon>
        Projects
      </NuxtLink>
    </li>

    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" to="/facilities" active-class="nuxt-link-active">
        <o-icon icon="domain" size="small"></o-icon>
        Facilities
      </NuxtLink>
    </li>

    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" to="/uploads" active-class="nuxt-link-active">
        <o-icon icon="upload" size="small"></o-icon>
        Upload Documents
      </NuxtLink>
    </li>

    <li>
      <NuxtLink class="main-nav" to="/documents" active-class="nuxt-link-active">
        <o-icon icon="file-outline" size="small"></o-icon>
        Documents
      </NuxtLink>
    </li>

    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" to="/tasks" active-class="nuxt-link-active">
        <o-icon icon="format-list-checkbox" size="small"></o-icon>
        Tasks
      </NuxtLink>
    </li>

    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" to="/contact" active-class="nuxt-link-active">
        <o-icon icon="email" size="small"></o-icon>
        Contact Us
      </NuxtLink>
    </li>

    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" to="/reportModules" active-class="nuxt-link-active">
        <o-icon icon="grid" size="small"></o-icon>
        Report Modules
      </NuxtLink>
    </li>

    <li v-if="!isLimitedView">
      <NuxtLink class="main-nav" to="/calendar" active-class="nuxt-link-active">
        <o-icon icon="calendar" size="small"></o-icon>
        Compliance Calendar
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAppStore, type User, type Facility } from '~/store/appStore'
import { useApi } from '~/composables/useApi'

const api = useApi()
const router = useRouter()
const route = useRoute()

const app = useAppStore()
const { user, facilities } = storeToRefs(app) // user: Ref<User|null>, facilities: Ref<Facility[]>

const facilitySearchBar = ref<string | null>(null)
let timeoutID: ReturnType<typeof setTimeout> | null = null

const emit = defineEmits<{ (e: 'queryFacility', value: string | null): void }>()

watch(facilitySearchBar, (val) => {
  if (timeoutID) clearTimeout(timeoutID)
  timeoutID = setTimeout(() => emit('queryFacility', val ?? ''), 700)
})

const isLimitedView = computed<boolean>(() => user.value?.userType === 'Limited View')

// keep your custom “forceActive” for /searchResults
const forceActive = computed<string>(() => (route.path === '/searchResults' ? 'nuxt-link-active' : ''))

async function logout (): Promise<void> {
  try {
    await api('/api/logout', { method: 'GET' })
    app.SET_USER(null)
    router.push({ name: 'login' })
  } catch (e) {
    console.log(e)
  }
}

// Optional navigators for parity
function navFacility (): void { router.push({ name: 'facilities' }) }
function navUser (): void { router.push({ name: 'user' }) }
</script>

<style scoped>
/* your CSS unchanged */
.search-field{ flex:0 85%; margin:0; }
.filter-clear{ flex:1; margin:0; border-radius:0; }
.facility-search-bar-hide{ max-height:0; overflow:hidden; transition:all .5s ease; }
.facility-search-bar-show{ max-height:100px; background-color:#fff; width:100%; display:flex; }
.side-menu{ position:fixed; min-width:250px; background:#0e3069; }
.menu-list a{ border-left:4px solid  #002747; color:#ffffffbd; border-radius:0; padding:.8em .75em; }
.main-nav.nuxt-link-active{ border-left:4px solid #AF7D20!important; background-color:#0000004a; color:#fff; }
.sub-nav{ padding-left:25px!important; padding-top:5px!important; padding-bottom:5px!important; }
.sub-nav.nuxt-link-active{ font-weight:bold; color:#fff; }
.menu-list a:hover{ background-color:rgb(10,34,77); }
.facility-sub{ max-height:0; overflow:hidden; transition:all .5s ease; }
.showFacility{ max-height:400px; overflow-y:auto; }
.facility-list{ border-bottom:1px solid #5d5d80; }
@media (max-width: 800px) {
  .showFacility{ max-height:75px; overflow-y:auto; }
}
</style>
