<template>
  <section>
    <Transition name="fade" mode="out-in">
      <div v-if="!isLoading" class="detailView container">
        <div class="projectsCard">
          <div class="projects">
            <p class="projectsHeader">Contacts</p>

            <!-- FILTER ROW -->
            <div class="filtersFlex">
              <o-field class="search-field-firstname" label="First Name">
                <o-input
                  v-model="filterFirstName"
                  placeholder="Search First Name..."
                />
              </o-field>

              <o-field class="search-field-lastname" label="Last Name">
                <o-input
                  v-model="filterLastName"
                  placeholder="Search Last Name..."
                />
              </o-field>

              <o-field class="search-field-company" label="Company">
                <o-input
                  v-model="filterCompany"
                  placeholder="Search Company..."
                />
              </o-field>

              <o-field class="search-field-am" label="Account Manager">
                <o-input
                  v-model="filterAM"
                  placeholder="Search AM..."
                />
              </o-field>

              <o-field
                class="search-field-generic"
                label="Show Only Generic Accounts"
              >
                <o-checkbox v-model="filterGenericAccounts">
                  Generic Accounts
                </o-checkbox>
              </o-field>

              <div></div>
            </div>

            <!-- TABLE -->
            <o-table
              :data="contacts"
              backend-pagination
              paginated
              backend-sorting
              hoverable
              :pagination-simple="false"
              :per-page="resultsPerPage"
              :total="totalFound"
              :current-page="currentPage"
              @page-change="changePage"
              @sort="onSort"
              :default-sort="[sortField, sortOrder]"
              :default-sort-direction="defaultSortOrder"
            >
              <!-- First Name -->
              <o-table-column
                field="firstName"
                label="First Name"
                width="200"
                sortable
                v-slot="props"
              >
                {{ props.row.firstName }}
              </o-table-column>

              <!-- Last Name -->
              <o-table-column
                field="lastName"
                label="Last Name"
                width="200"
                sortable
                v-slot="props"
              >
                {{ props.row.lastName }}
              </o-table-column>

              <!-- Corporation -->
              <o-table-column
                field="corporation"
                label="Corporation Name"
                width="300"
                sortable
                v-slot="props"
              >
                {{ props.row.corporationName }}
              </o-table-column>

              <!-- Account Manager -->
              <o-table-column
                field="AM"
                label="Account Manager"
                sortable
                v-slot="props"
              >
                {{ props.row.zctWebCorporationAccountManagerName }}
              </o-table-column>

              <!-- Login As button -->
              <o-table-column
                field="Open"
                label=""
                width="120"
                numeric
                v-slot="props"
              >
                <o-button
                  @click="loginAs(props.row.__kptID)"
                  type="is-primary"
                >
                  Login As
                </o-button>
              </o-table-column>

              <!-- Empty state -->
              <template #empty>
                <section class="section">
                  <div class="content has-text-grey has-text-centered">
                    <p>
                      <o-icon icon="alert-decagram" size="is-large" />
                    </p>
                    <p>Nothing here.</p>
                  </div>
                </section>
              </template>
            </o-table>
          </div>
        </div>
      </div>

      <!-- LOADER -->
      <loader
        v-else
        :color="' #002747'"
        :borderWidth="5"
        :duration="1.5"
        :size="25"
        :background="'#F0F0f84d'"
      />
    </Transition>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import loader from '@/components/Loader.vue'
import { useAppStore } from '@/store/appStore'

definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password', 'nav-script'],
})

useHead({
  title: 'eCAP® | Contacts',
})

const appStore = useAppStore()
const { user, ui } = storeToRefs(appStore)

// --- state ---
const isLoading = ref(true)
const contacts = ref<any[]>([])

const sortField = ref<'corporationName' | string>('corporationName')
const sortOrder = ref<'ascend' | 'descend'>('ascend')

// what the TABLE wants for the arrow: 'asc' | 'desc'
const defaultSortOrder = computed(() =>
  sortOrder.value === 'descend' ? 'desc' : 'asc'
)


const currentPage = ref(1)
const totalFound = ref(0)
const resultsPerPage = ref(7)

const timeoutID = ref<number | null>(null)

const filterFirstName = ref('')
const filterLastName = ref('')
const filterCompany = ref('')
const filterAM = ref('')
const filterGenericAccounts = ref(true)

// --- computed helpers ---
const pageCount = computed(() =>
  Math.ceil(totalFound.value / resultsPerPage.value),
)

const searchCriteraContacts = computed(() => ({
  page: currentPage.value,
  limit: resultsPerPage.value,
  sortField: sortField.value,
  sortOrder: sortOrder.value,
  query: [
    {
      __kptID: '*',
      firstName: filterFirstName.value,
      lastName: filterLastName.value,
      corporationName: filterCompany.value,
      zctWebCorporationAccountManagerName: filterAM.value,
      type: filterGenericAccounts.value ? 'Limited View' : '',
    },
  ],
}))

// used to reload when region/state filters change (same as Nuxt2)
const fireFilter = computed(() => {
  const u: any = ui.value || {}
  return (u.regionFilter || '') + (u.stateFilter || '')
})

// --- core loaders ---
async function loadContacts() {
  isLoading.value = true

  try {
    const data: any = await $fetch('/api/contact', {
      method: 'POST',
      body: searchCriteraContacts.value,
    })

    contacts.value = Array.isArray(data?.data) ? data.data : []
    totalFound.value = Number.isFinite(data?.foundCount)
      ? data.foundCount
      : 0
  } catch (e) {
    console.error('[contactList] loadContacts error', e)
    contacts.value = []
    totalFound.value = 0
  } finally {
    isLoading.value = false
  }
}

// --- table actions ---
function changePage(page: number) {
  currentPage.value = page
  loadContacts()
}

function onSort(column: any, direction: 'asc' | 'desc') {
  currentPage.value = 1

  const fieldName =
    typeof column === 'string'
      ? column
      : column?.field || sortField.value || 'corporationName'

  sortField.value = fieldName
  sortOrder.value = direction === 'asc' ? 'ascend' : 'descend'

  loadContacts()
}

// --- login as contact ---
async function loginAs(contactID: string) {
  try {
    const res: any = await $fetch('/getLoginURL', {
      method: 'POST',
      body: { contactID },
    })

    if (!res?.data?.success) {
      throw res?.data?.error || 'Login As failed'
    }

    window.open(res.data.loginURL, '_blank')
  } catch (e: any) {
    console.error(e)
    // if you still have Buefy bridge:
    // @ts-ignore
    window?.$nuxt?.$buefy?.snackbar?.open?.({
      message: String(e),
      type: 'is-danger',
    })
  }
}

// --- debounce helper ---
function scheduleReload() {
  if (timeoutID.value) clearTimeout(timeoutID.value)
  timeoutID.value = window.setTimeout(() => {
    currentPage.value = 1
    loadContacts()
  }, 700)
}

// --- watchers ---
watch(
  [filterFirstName, filterLastName, filterCompany, filterAM, filterGenericAccounts],
  scheduleReload,
)

watch(fireFilter, () => {
  currentPage.value = 1
  loadContacts()
})

// --- lifecycle ---
onMounted(() => {
  filterGenericAccounts.value = true
  loadContacts()
})
</script>

<style scoped>
.filtersFlex {
  display: flex;
}

.search-field-firstname {
  width: 200px;
}

.search-field-lastname {
  width: 200px;
}

.search-field-company {
  width: 300px;
}

.search-field-generic {
  padding-left: 10px;
}

.projectListDetail {
  border-bottom-style: solid;
  border-bottom-color: #E5E5E5;
  border-bottom-width: 1px;
}

.projects {
  width: 100%;
  height: 125px;
  display: block;
  background-color: white;
  padding: 10px 10px 10px 20px;
  margin-bottom: 15px;
}

.projectsCard {
  background-color: white;
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  min-height: 600px;
  display: flex;
}

.nuxt-link-active {
  background-color: burlywood;
}

.detailView {
  padding: 0 0 0 0;
}

section {
  margin: 30px;
  padding: 0 0 0 0;
}
</style>
