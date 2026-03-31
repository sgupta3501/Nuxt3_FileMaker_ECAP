<template>
  <section>
    <transition name="fade" mode="out-in">
      <div v-if="!isLoading" class="detailView container">
        <div class="projectsCard">
          <div class="projects">
            <p class="projectsHeader">Projects</p>

            <o-table
              v-if="Array.isArray(projects)"
              :data="projects"
              fullwidth
              striped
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
              :default-sort="[sortField, sortOrderUI]"
              :default-sort-direction="sortOrderUI"
            >
              <!-- Project Number -->
              <o-table-column
                field="projectNumber"
                label="Number"
                width="100"
                sortable
                v-slot="props"
              >
                {{ props.row.projectNumber || '' }}
              </o-table-column>

              <!-- Name -->
              <o-table-column
                field="name"
                label="Name"
                sortable
                v-slot="props"
              >
                {{ props.row.name || '' }}
              </o-table-column>

              <!-- Type -->
              <o-table-column
                field="projectType"
                label="Type"
                sortable
                v-slot="props"
              >
                {{ props.row.projectType || '' }}
              </o-table-column>

              <!-- Facility -->
              <o-table-column
                field="facilityName"
                label="Facility"
                sortable
                v-slot="props"
              >
                {{ props.row.facilityName || '' }}
              </o-table-column>

              <!-- Due Date -->
              <o-table-column
                field="scheduledAuditDate"
                label="Due Date"
                width="120"
                sortable
                v-slot="props"
              >
                {{ props.row.scheduledAuditDate || '' }}
              </o-table-column>

              <!-- “Show More” button -->
              <o-table-column
                field="open"
                label=""
                width="120"
                v-slot="props"
              >
                <NuxtLink
                  v-if="props.row && (props.row.__kptID || props.row.recordId)"
                  :to="'/projectDetail/' + (props.row.__kptID || props.row.recordId)"
                >
                  <button class="action-btn">
                    Show More
                  </button>
                </NuxtLink>
              </o-table-column>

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

      <loader
        v-else
        :color="' #002747'"
        :borderWidth="5"
        :duration="1.5"
        :size="25"
        :background="'#F0F0f84d'"
      />
    </transition>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/store/appStore'
import loader from '@/components/Loader.vue'

definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password', 'nav-script'],
})

useHead({ title: 'eCAP® | Projects' })

const appStore = useAppStore()
const { user, ui } = storeToRefs(appStore)

// ---------- local state ----------
const isLoading      = ref(true)
const projects       = ref<any[]>([])
const sortField      = ref<'projectNumber' | string>('projectNumber')

// FileMaker sort value (what you POST)
const sortOrderFM    = ref<'ascend' | 'descend'>('ascend')

// Oruga UI sort value
const sortOrderUI = computed<'asc' | 'desc'>(() =>
  sortOrderFM.value === 'ascend' ? 'asc' : 'desc'
)

const currentPage    = ref(1)
const totalFound     = ref(0)
const resultsPerPage = ref(8)

// fireFilter: trigger reload on global filter change
const fireFilter = computed(
  () => `${ui.value.regionFilter || ''}-${ui.value.stateFilter || ''}`
)

const searchCriteriaProjects = computed(() => {
  const criteria: any = {
    page: currentPage.value,
    limit: resultsPerPage.value,
    sortField: sortField.value,
    sortOrder: sortOrderFM.value,   // backend gets ascend/descend
    query: [] as any[],
  }

  const u: any = user.value
  if (!u || !u.corporationID) {
    // server/api/projects will fall back to { isDisplayedOnWeb: 1 }
    return criteria
  }

  if (u.userType !== 'User') {
    criteria.query.push({
      _kftCorporationID: u.corporationID,
      isDisplayedOnWeb: 1,
      isCancelled: '=',
      zctWebProjectState: ui.value.stateFilter,
      zctWebProjectRegion: ui.value.regionFilter,
    })
  } else {
    ;(u.availableFacilities || []).forEach((facilityID: string) => {
      criteria.query.push({
        _kftCorporationID: u.corporationID,
        isDisplayedOnWeb: 1,
        isCancelled: '=',
        zctWebProjectState: ui.value.stateFilter,
        zctWebProjectRegion: ui.value.regionFilter,
        _kftFacilityID: facilityID,
      })
    })
  }

  return criteria
})

async function loadProjects() {
  isLoading.value = true
  try {
    const url = '/api/projects'
    console.log('[ProjectList] Search criteria:', searchCriteriaProjects.value)

    const resp = await $fetch<{ data: any[]; foundCount: number }>(url, {
      method: 'POST',
      body: searchCriteriaProjects.value,
    })

    const raw = Array.isArray(resp?.data) ? resp.data : []
    totalFound.value = resp?.foundCount ?? 0

    projects.value = raw
      .filter((p) => p && typeof p === 'object')
      .map((p: any) => ({
        projectNumber:      p.projectNumber || p.number || '',
        name:               p.name || p.projectName || '(no name)',
        projectType:        p.projectType || p.type || '',
        facilityName:       p.facilityName || p.zctFacilityName || '',
        scheduledAuditDate: p.scheduledAuditDate || p.dueDate || '',
        recordId:           p.recordId || p.recordID || p.record_id || '',
        milestones:         p.zctWebMileStones ? safeParseJSON(p.zctWebMileStones) : [],
        ...p,
      }))
  } catch (err) {
    console.error('PROJECTS LOAD ERR:', err)
    projects.value = []
    totalFound.value = 0
  } finally {
    isLoading.value = false
  }
}

function safeParseJSON(str: string) {
  try {
    return JSON.parse(str)
  } catch {
    return []
  }
}

function changePage(page: number) {
  currentPage.value = page
  loadProjects()
}

/**
 * Oruga @sort handler
 * It may send (field, order) or a payload object.
 * We always convert its 'asc'/'desc' to FileMaker 'ascend'/'descend'.
 */
function onSort(fieldOrPayload: any, orderMaybe?: 'asc' | 'desc') {
  let field: string
  let order: 'asc' | 'desc'

  if (fieldOrPayload && typeof fieldOrPayload === 'object' && 'field' in fieldOrPayload) {
    field = String(fieldOrPayload.field || '')
    order = (fieldOrPayload.order as 'asc' | 'desc') || 'asc'
  } else {
    field = String(fieldOrPayload || '')
    order = (orderMaybe as 'asc' | 'desc') || 'asc'
  }

  if (!field) field = 'projectNumber'

  currentPage.value = 1
  sortField.value   = field
  sortOrderFM.value = order === 'asc' ? 'ascend' : 'descend'
  loadProjects()
}

// ---------- watchers ----------

// When user (corpID) or global filters change, reload
watch(
  () => ({
    corpId: (user.value as any)?.corporationID,
    filtersKey: fireFilter.value,
  }),
  ({ corpId }) => {
    console.log('[ProjectList] user from store:', user.value)
    if (!corpId) {
      console.warn('[ProjectList] No corporationID on user; cannot load projects.')
      return
    }
    currentPage.value = 1
    loadProjects()
  },
  { immediate: true }
)
</script>

<style scoped>
.projectListDetail {
  border-bottom-style: solid;
  border-bottom-color: #e5e5e5;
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
  padding: 0;
}

section {
  margin: 30px;
  padding: 0;
}

/* ============================
   TABLE – Nuxt2/Buefy-style
   ============================ */

:deep(.o-table) {
  width: 100%;
  border-collapse: collapse;
  background-color: #ffffff;
}

:deep(.o-table__th),
:deep(.o-table__td) {
  border: 1px solid #dbdbdb;
  padding: 0.75em 0.75em;
  vertical-align: middle;
  text-align: left;
}

:deep(.o-table__th) {
  background-color: #f5f5f5;
  color: #363636;
  font-weight: 600;
  border-bottom: 2px solid #dbdbdb;
}

/* header text (Number, Name, Type, Facility, Due Date) */
:deep(.o-table__th > span:first-child) {
  font-weight: 600;
  font-size: 1.05rem;
  color: #363636;
}

/* hover row */
:deep(.o-table__tr) {
  transition: background-color 0.2s;
}

:deep(.o-table__tr:hover) {
  background-color: #fafafa;
}

/* sortable header cursor */
:deep(.o-table__th--sortable) {
  cursor: pointer;
  user-select: none;
}

:deep(.o-table__th--sortable:hover) {
  background-color: #eee;
}

/* sort arrow default */
:deep(.o-table__th .sort-icon .icon i) {
  font-size: 0.9rem;
  font-weight: 700;
  color: #363636;
}

/* sort arrow when this column is active */
:deep(.o-table__th--sorted .sort-icon .icon i) {
  color: #002747 !important;
}

/* last column (Show More) right-aligned */
:deep(.o-table__td:last-child) {
  padding-right: 1rem;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

:deep(.o-table__th:last-child) {
  text-align: right;
  padding-right: 1rem;
}

/* Make header labels bold */
:deep(th.is-sortable > span:first-child),
:deep(th.is-current-sort > span:first-child) {
  font-weight: 600 !important;
  color: #363636 !important;
}

/* Make sort arrow bold/darker */
:deep(th .sort-icon .icon i) {
  font-weight: 700 !important;
  color: #363636 !important;
}

/* Optional: darker when actively sorted */
:deep(th.is-current-sort .sort-icon .icon i) {
  color: #002747 !important;
}

/* ============================
   SHOW MORE button
   ============================ */

.action-btn {
  background-color: #002747;
  border: 1px solid #002747;
  color: #ffffff;
  padding: 0.5rem 0.9rem;
  border-radius: 4px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  min-width: 120px;
  height: 36px;
}

.action-btn:hover {
  background-color: #002747;
  border-color: #002747;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* ============================
   PAGINATION – Oruga
   ============================ */

:deep(.o-pag) {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 1.5rem;
  padding: 1rem 0;
}

:deep(.o-pag__link) {
  border: 2px solid #dbdbdb;
  border-radius: 4px;
  min-width: 2.75em;
  min-height: 2.75em;
  padding: 0.5em 0.75em;
  margin: 0 0.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

:deep(.o-pag__link:hover:not(.o-pag__link--current):not(.o-pag__link--disabled)) {
  background-color: #f5f5f5;
  border-color: #b5b5b5;
}

:deep(.o-pag__link--current) {
  background-color: #002747 !important;
  border-color: #002747 !important;
  color: white !important;
  font-weight: 600;
}

:deep(.o-pag__link--disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
