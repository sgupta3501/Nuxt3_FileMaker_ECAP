<template>
  <div>
    <!-- TOP BAR -->
    <div class="nav">
      <div class="nav-left topLogo">
        <div class="registration-mark">eCAP&reg; PORTAL</div>
        <button class="mobile-menu-toggle" @click="toggleMenu">
          <o-icon icon="menu" size="large" />
        </button>
      </div>

      <div class="nav-right">
        <!-- FILTERS -->
        <div class="headerFilters">
          <p class="filterTitle" v-if="isClient">
            Filters
          </p>

          <o-field class="regionSearch" label="">
            <o-select
              v-if="userRegions.length"
              v-model="regionFilter"
              :placeholder="regionPlaceholderText"
            >
              <option :value="null" disabled selected hidden>
                {{ regionPlaceholderText }}
              </option>
              <option v-for="r in userRegions" :key="r.name" :value="r">
                {{ r.name }}
              </option>
            </o-select>
          </o-field>

          <o-field class="stateSearch" label="">
            <o-select v-model="stateFilter" placeholder="State">
              <option :value="null" disabled selected hidden>State</option>
              <option v-for="s in states" :key="s" :value="s">
                {{ s }}
              </option>
            </o-select>
          </o-field>

          <button 
            v-if="regionFilter || stateFilter" 
            class="clearFiltersBtn" 
            @click="clearFilters"
          >
            <o-icon icon="close" />
          </button>

          <!-- 👇 render this text only on client to avoid hydration mismatch -->
          <p class="filterTitle" v-if="isClient">
            Showing {{ facilities?.length || 0 }} of
            {{ user?.facilityCount || facilities?.length || 0 }} facilities
          </p>
        </div>

        <!-- RIGHT SIDE (Logos + User dropdown) -->
        <div class="navRightAlign">
          <div>
            <img class="img-logo" src="https://dev.ecapsolution.com/logos/ecaplogo.png" alt="eCAP logo">
          </div>

          <div>
            <img
              v-if="user?.logoFileName"
              class="img-logo-customer"
              :src="`https://dev.ecapsolution.com/logos/August%20Mack%20Environmental,%20Inc.AME%20Logo%20Updated%202008-HI-RES.jpg`"
              alt="Customer logo"
            >

            
          </div>


          <!-- 👇 wrap dropdown in ClientOnly to fix class mismatch -->
          <ClientOnly>
            <div class="userDropDown">
              <o-dropdown aria-role="list">
                <template #trigger>
                  <button class="button">
                    <span>{{ user?.firstName }} {{ user?.lastName }}</span>
                    <o-icon icon="menu-down" />
                  </button>
                </template>

                <o-dropdown-item has-link aria-role="listitem">
                  <NuxtLink class="main-nav" to="/user">User Info</NuxtLink>
                </o-dropdown-item>
                <o-dropdown-item @click="logout" aria-role="listitem">
                  Log out
                </o-dropdown-item>
              </o-dropdown>
            </div>
          </ClientOnly>
        </div>
      </div>
    </div>

    <!-- BODY -->
    <div class="main is-flex" :style="{ minHeight: windowHeight }">
      <!-- SIDE NAV -->
      <div class="side-menu" :class="{ 'side-menu-open': showMenu }">
        <Navigation @queryFacility="activeFacilityFilter" />
        <p class="filterTitleMobile">Filters</p>

        <div class="headerFiltersMobile">
          <o-field class="regionSearchMobile" label="">
            <o-select
              v-if="userRegions.length"
              v-model="regionFilter"
              placeholder="Region"
            >
              <option :value="null" disabled selected hidden>Region</option>
              <option v-for="r in userRegions" :key="r.name" :value="r">
                {{ r.name }}
              </option>
            </o-select>
          </o-field>

          <o-field class="stateSearchMobile" label="">
            <o-select v-model="stateFilter" placeholder="State">
              <option :value="null" disabled selected hidden>State</option>
              <option v-for="s in states" :key="s" :value="s">
                {{ s }}
              </option>
            </o-select>
          </o-field>

          <button
            v-if="regionFilter || stateFilter"
            class="buttonMobile"
            @click="clearFiltersMobile"
          >
            <o-icon icon="close" />
          </button>
        </div>

        <!-- 👇 also only on client -->
        <p class="filterTitleMobile" v-if="isClient">
          Showing {{ facilities?.length || 0 }} of {{ user?.facilityCount || 0 }} facilities
        </p>
      </div>

      <div class="body">
        <Transition name="fade" mode="out-in">
          <div :key="$route.fullPath">
            <NuxtPage />
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import Navigation from '@/components/Navigation.vue'
import { useAppStore } from '@/store/appStore'
import { useApi } from '@/composables/useApi'

type Region = { name: string; states?: string[] }

const api = useApi()
const app = useAppStore()
const { user, facilities, ui } = storeToRefs(app)

// Local UI state
const showMenu = ref(false)
const stateFilter = ref<string | null>(null)
const regionFilter = ref<Region | null>(null)
const states = ref<string[]>([])
const facilityFilter = ref<string | null>(null)
const windowHeight = ref('600px')

// 👇 flag to know when we are on client
const isClient = ref(false)

// Computed properties
const userRegions = computed<Region[]>(() => {
  const src = (user.value as any)?.regions
  if (!src) return []
  return Array.isArray(src) ? (src as Region[]) : (Object.values(src) as Region[])
})

const regionPlaceholderText = computed(
  () => ((user.value?.regionType as string) || 'Region')
)

const searchCriteria = computed(() => {
  if (!user.value) return { query: [{ name: '*' }] }

  if (user.value.userType !== 'User') {
    return {
      query: [
        {
          _kftCorporationID: (user.value as any).corporationID,
          addrState: stateFilter.value || '',
          isActive: 1,
          name: facilityFilter.value || '',
          addrRegion: regionFilter.value ? regionFilter.value.name : ''
        }
      ]
    }
  } else {
    const q: any[] = []
    const af = (user.value?.availableFacilities as (string | number)[]) ?? []
    af.forEach((facilityID) => {
      q.push({
        addrState: stateFilter.value || '',
        name: facilityFilter.value || '',
        isActive: 1,
        addrRegion: regionFilter.value ? regionFilter.value.name : '',
        _kftCorporationID: (user.value as any).corporationID,
        __kptID: facilityID
      })
    })
    return { query: q.length ? q : [{ name: '*' }] }
  }
})

// Methods
function toggleMenu() {
  showMenu.value = !showMenu.value
}

function clearFilters() {
  regionFilter.value = null
  stateFilter.value = null
}

function clearFiltersMobile() {
  regionFilter.value = null
  stateFilter.value = null
}

function activeFacilityFilter(q: string | null) {
  facilityFilter.value = q || null
  loadFacilities()
}

async function logout() {
  try {
    await api('/api/logout', { method: 'GET' })
    app.SET_USER(null)
    navigateTo({ name: 'login' })
  } catch (e) {
    console.log(e)
  }
}

async function loadFacilities() {
  try {
    const res = await api('/api/facilities', { method: 'POST', body: searchCriteria.value })
    const list = res?.data || []
    app.SET_FACILITIES(list)
  } catch (e) {
    console.log('[facilities] error', e)
  }
}

function updateWindowHeight() {
  if (process.client) {
    windowHeight.value = window.innerHeight + 'px'
  }
}

// Watchers
watch(regionFilter, () => {
  const currentUI = { ...(ui.value || {}) }
  currentUI.regionFilter = regionFilter.value ? regionFilter.value.name : ''
  states.value = regionFilter.value 
    ? (regionFilter.value.states || []) 
    : ((user.value?.allStates as string[]) || [])
  stateFilter.value = null
  app.SET_UI(currentUI)
  loadFacilities()
})

watch(stateFilter, () => {
  const currentUI = { ...(ui.value || {}) }
  currentUI.stateFilter = stateFilter.value || ''
  app.SET_UI(currentUI)
  loadFacilities()
})

// Lifecycle
onMounted(() => {
  // Set dynamic height
  updateWindowHeight()
  if (process.client) {
    window.addEventListener('resize', updateWindowHeight)
  }

  // Reset global UI filters
  const currentUI: any = { ...(ui.value || {}) }
  currentUI.regionFilter = ''
  currentUI.stateFilter = ''
  app.SET_UI(currentUI)

  // Set states list
  states.value = (user.value?.allStates as string[]) ?? []

  // Initial facilities load
  loadFacilities()

  // ✅ mark that client is ready (fixes hydration text mismatch)
  isClient.value = true
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('resize', updateWindowHeight)
  }
})

// Head metadata
useHead({
  title: 'eCAP® Portal'
})
</script>



<style scoped>
.filterTitle {
  padding: 6px;
  margin: 0;
  white-space: nowrap;
}

.regionSearch {
  flex: 0 0 25%;
  padding-right: 5px;
}

.stateSearch {
  flex: 0 0 20%;
}

.buttonMobile {
  background-color: #002747;
  border: none;
  color: white;
}

.regionSearchMobile {
  flex: 0 0 0%;
  padding-right: 5px;
}

.stateSearchMobile {
  flex: 1;
}

.masterSearch {
  min-width: 350px;
  height: 100%;
}

.searchSubtitle {
  font-size: x-small;
}

.button,
.input,
.taginput .taginput-container.is-focusable,
.textarea,
.select select,
.file-cta,
.file-name,
.pagination-previous,
.pagination-next,
.pagination-link,
.pagination-ellipsis {
  border: 1px solid transparent;
}

.button:focus:not(:active),
.button.is-focused:not(:active) {
  -webkit-box-shadow: 0 0 0 0.125em transparent;
  box-shadow: 0 0 0 0.125em transparent;
}

.userDropDown {
  padding-top: 18px;
  float: right;
}

span.icon.is-left {
  margin-top: 17px;
}

.mainLogo {
  height: 100%;
  padding: 14px;
}

.detailBox {
  width: 100%;
  padding: 3%;
}

.logo {
  height: 100%;
}

.bodyBox {
  padding-left: 250px;
  width: 100%;
}

.nav {
  width: 100%;
  position: fixed;
  top: 0;
  display: flex;
  z-index: 10;
}

.nav-left {
  min-width: 250px;
  background-color: #0C2B5E;
  height: 70px;
  color: white;
  width: 100%;
  padding-left: 20px;
  vertical-align: middle;
  padding-top: 25px;
  font-family: Source Sans Pro, sans-serif;
  font-style: normal;
  font-size: 15px;
  font-weight: 700;
  flex: 0;
}

.navRightAlign {
  flex: 1;
}

.nav-right {
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2),
              0 6px 20px 0 rgba(0, 0, 0, 0.19);
  background-color: white;
  flex: 1;
  display: flex;
  z-index: 100;
  height: 70px;
  align-items: center;         /* center content vertically in top bar */
}

.main {
  padding-top: 70px;
}

.side-menu {
  width: 250px;
  background: #0f2f69;
  z-index: 100;
  position: fixed;
  height: 100%;
}

.body {
  flex: 1;
  background-color: rgba(240, 240, 247, 1);
  padding-left: 250px;
}

.img-logo {
  height: 70px;
  padding: 10px;
  float: right;
}

.img-logo-customer {
  height: 70px;
  padding: 10px;
  float: right;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity .5s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ---------- selects + filters row ---------- */

/* Placeholder styling for select dropdowns */
select option:disabled {
  color: #999;
}

select {
  color: #363636;
  background-color: white;
}

select:invalid {
  color: #999;
}

/* Filters row (desktop) */
.headerFilters {
  display: flex;
  align-items: center;           /* vertical center */
  gap: 0;
  height: 100%;
}

/* remove extra top/bottom margin on Oruga fields */
.headerFilters .o-field,
.headerFilters .field {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  margin-right: 4px !important;  /* small gap between dropdowns */
}

/* mobile filters row */
.headerFiltersMobile .o-field {
  margin-bottom: 0;
}

/* Target Oruga select wrapper */
:deep(.o-sel) {
  width: 100%;
  display: inline-block;
  vertical-align: top;
}

:deep(.o-sel__select) {
  width: 100%;
  position: relative;
  display: block;
}

/* Style the actual select element to match Buefy */
:deep(.o-sel__select select),
.regionSearch select,
.stateSearch select,
.regionSearchMobile select,
.stateSearchMobile select {
  background-color: white;
  border: 1px solid #dbdbdb;
  border-radius: 4px;
  padding: calc(0.5em - 1px) 2.5em calc(0.5em - 1px) calc(0.75em - 1px);
  font-size: 1rem;
  height: 2.5em;
  line-height: 1.5;
  width: 100%;
  cursor: pointer;
  outline: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  vertical-align: middle;
  box-sizing: border-box;
  max-width: 100%;
}

/* Add dropdown arrow background like Buefy */
:deep(.o-sel__select select) {
  background-image:
    linear-gradient(45deg, transparent 50%, #363636 50%),
    linear-gradient(135deg, #363636 50%, transparent 50%);
  background-position:
    calc(100% - 20px) calc(1em + 2px),
    calc(100% - 15px) calc(1em + 2px);
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  padding-right: 2.5em;
}

/* Focus state */
:deep(.o-sel__select select:focus) {
  border-color: #3273dc;
  box-shadow: 0 0 0 0.125em rgba(50, 115, 220, 0.25);
}

/* Remove Oruga field wrapper padding */
:deep(.o-field__control) {
  margin: 0 !important;
  padding: 0 !important;
}

/* X (clear filters) button — tight like Nuxt2 */
.headerFilters .button {
  padding: 0 !important;
  margin-left: 6px !important;
  margin-right: 6px !important;
  border: none !important;
  box-shadow: none !important;
  background: transparent !important;
}

.headerFilters .button :deep(.o-icon),
.headerFilters .button :deep(svg) {
  width: 16px;
  height: 16px;
  color: #363636;
}

/* Registration mark */
.registration-mark {
  display: inline-block;
}

/* Mobile menu toggle */
.mobile-menu-toggle {
  display: none;
  background: transparent;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0;
  margin-left: auto;
  margin-right: 20px;
}

/* Mobile filter sections */
.filterTitleMobile {
  display: none;
  color: white;
  padding: 10px 20px;
  font-size: 14px;
}

.headerFiltersMobile {
  display: none;
  padding: 10px 20px;
  gap: 5px;
}

/* ---------- responsive ---------- */
@media (max-width: 800px) {
  .body {
    padding-left: 0;
  }

  .button {
    display: none;
  }

  .mobile-menu-toggle {
    display: block;
  }

  .side-menu {
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }

  .side-menu-open {
    transform: translateX(0);
  }

  .filterTitleMobile,
  .headerFiltersMobile {
    display: block;
  }

  .headerFiltersMobile {
    display: flex;
  }

  .headerFilters {
    display: none;
  }

  /* tighter X button */
.headerFilters .clearFiltersBtn {
  padding: 0 4px !important;      /* was wider, brings icon closer to text */
}

/* tighten space between X and "Showing..." text */
.headerFilters .clearFiltersBtn + .filterTitle {
  margin-left: 2px !important;    /* tiny gap only */
  padding-left: 0 !important;     /* remove extra left padding from p */
}

}
</style>
