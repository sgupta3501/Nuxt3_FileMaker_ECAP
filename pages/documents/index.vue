<template>
  <section class="section">
    <transition name="fade" mode="out-in">
      <div v-if="!isLoading">
       <div class="titleBar">
        <p class="title">Documents</p>
        <o-input
          v-model="fileNameFilter"
          placeholder="Search..."
          type="search"
          icon="magnify"
          expanded
        />
      </div>

        <div class="mainCard">
          <button class="mobile-filter-toggle" @click="toggleMobileFilter">
            <p class="filterButton">Tap to Filter...</p>
          </button>
          <div class="filterBar" :class="{ 'filter-menu-open': showFilterMenu }">
            <div class="description">Filter Documents</div>
            <div class="archiveFilters" v-if="!isLimitedView">
              <o-checkbox v-model="showArchived">Show Archived</o-checkbox>
            </div>
            <div class="reportTypes" v-if="reportModules.length">
              <ul>
                <li
                  class="reportModules"
                  v-for="reportModule in reportModules"
                  :key="reportModule.__kptID"
                >
                  <a
                    @click="
                      updateReportModule(
                        reportModule.__kptID,
                        reportModule.moduleName
                      )
                    "
                    :style="{
                      'font-weight': boldText(reportModule.__kptID, activeId),
                    }"
                  >
                    {{ reportModule.moduleName }}
                  </a>
                  <ul v-if="reportModule.__kptID == activeId">
                    <li
                      class="reportSubgroup"
                      v-for="reportGroup in reportModule.reportGroup"
                      :key="reportGroup.__kptID"
                    >
                      <a
                        @click="
                          updateReportGroup(
                            reportGroup.reportGroupName,
                            reportGroup.reportGroupId
                          )
                        "
                        :style="{
                          'font-weight': boldText(
                            reportGroup.reportGroupName,
                            reportGroupName
                          ),
                        }"
                      >
                        {{ reportGroup.reportGroupName }}
                      </a>
                    </li>
                  </ul>
                </li>
              </ul>
            </div>
            <div class="dateRangeFilters">
              <div class="date-field-wrapper">
                <label>Start Date</label>
                <div class="date-control-group">
                  <o-datepicker
                    v-model="dateRangeStart"
                    placeholder="Start Date"
                    icon="calendar-today"
                  >
                  </o-datepicker>
                  <button class="clear-btn" @click="dateRangeStart = null">
                    <o-icon icon="close"></o-icon>
                  </button>
                </div>
              </div>
              <div class="date-field-wrapper">
                <label>End Date</label>
                <div class="date-control-group">
                  <o-datepicker
                    v-model="dateRangeEnd"
                    placeholder="End Date"
                    icon="calendar-today"
                  >
                  </o-datepicker>
                  <button class="clear-btn" @click="dateRangeEnd = null">
                    <o-icon icon="close"></o-icon>
                  </button>
                </div>
              </div>
            </div>
            <div class="facilityList">
              <div>
                <label>Facility</label>
                <Multiselect
                  v-model="selectedFacilities"
                  :options="facilitiesList"
                  track-by="__kptID"
                  label="name"
                  :custom-label="customLabel"
                  :close-on-select="false"
                  :multiple="true"
                  :hide-selected="true"
                  @close="loadDocuments"
                >
                  <template #option="{ option }">
                    <div class="option__desc">
                      <p class="option__title">{{ option.name }}</p>
                      <p class="option__small">
                        {{ option.addrCity }}, {{ option.addrState }}
                      </p>
                    </div>
                  </template>

                  <template #tag="{ option, remove }">
                    <div class="multiselect__tag">
                      <p class="option__title">{{ option.name.substring(0, 30) }}</p>
                      <p class="option__small">
                        {{ option.addrCity }}, {{ option.addrState }}
                      </p>
                      <i
                        aria-hidden="true"
                        tabindex="1"
                        class="multiselect__tag-icon"
                        @click="remove(option); loadDocuments()"
                      ></i>
                    </div>
                  </template>
                </Multiselect>
              </div>
            </div>
          </div>
          <div class="searchResults">
            <div class="hits">Documents ({{ totalFound }} Results)</div>
            <div class="activeFilters">
              <Tag
                :facilitiesList="activeFilters"
                @remove-tag="removeTag"
                :key="componentKey"
              ></Tag>
            </div>
            <div class="resultsList">
              <o-table
                :data="documents"
                backend-pagination
                backend-sorting
                hoverable
                paginated
                :loading="loading"
                :pagination-simple="false"
                :per-page="resultsPerPage"
                :total="totalFound"
                :current-page="currentPage"
                @page-change="changePage"
                @sort="onSort"
                :default-sort="[sortField, defaultSortOrder]"
                :default-sort-direction="defaultSortOrder"
              >
                <!-- Date -->
                <o-table-column
                  field="documentDate"
                  label="Date"
                  width="120"
                  sortable
                  #default="{ row }"
                >
                  {{ row?.documentDate || '' }}
                  <p class="subHead">
                    {{ formatRelativeDate(row?.documentDate) }}
                  </p>

                </o-table-column>

                <!-- Document Name / File Name / Archived -->
                <o-table-column
                  class="hits"
                  field="documentName"
                  label="Document Name"
                  subheading="File Name"
                  sortable
                  #default="{ row }"
                >
                  {{ row?.documentName || '' }}
                  <span v-if="row?.isArchived" class="has-text-danger">
                    Archived
                  </span>
                  <p class="subHead">{{ row?.zctFileNameContainer || '' }}</p>
                </o-table-column>

                <!-- Report Module / Group -->
                <o-table-column
                  field="reportModuleName"
                  label="Report Module"
                  subheading="Report Group"
                  sortable
                  #default="{ row }"
                >
                  {{ row?.reportModuleName || '' }}
                  <p class="subHead">{{ row?.reportGroup || '' }}</p>
                </o-table-column>

                <!-- Actions -->
                <o-table-column
                  field="open"
                  label=""
                  width="120"
                  numeric
                  #default="{ row }"
                >
                  <button 
                    @click="openDocument(row?.__kptID)"
                    class="action-btn"
                    title="Download"
                  >
                    <o-icon icon="download" size="small"></o-icon>
                  </button>
                  <button 
                    @click="openDocument(row?.__kptID, true)"
                    class="action-btn"
                    title="Preview"
                  >
                    <o-icon icon="eye" size="small"></o-icon>
                  </button>
                </o-table-column>

                <template #empty>
                  <section class="section" v-if="!loading">
                    <div class="content has-text-grey has-text-centered">
                      <p><o-icon icon="alert-decagram" size="large" /></p>
                      <p
                        v-if="
                          !reportGroupName &&
                          !dateRangeEnd &&
                          !dateRangeStart &&
                          !fileNameFilter &&
                          !showArchived &&
                          selectedFacilities.length === 0
                        "
                      >
                        Nothing here.
                      </p>
                      <p v-else>No matches against your search criteria.</p>
                    </div>
                  </section>
                </template>
              </o-table>
            </div>
          </div>
        </div>
      </div>
      <loader
        v-else
        :color="' #002747'"
        :borderWidth="5"
        :duration="1.5"
        :size="25"
        :background="''"
      />
    </transition>
  </section>
</template>

<style scoped>
.subHead {
  color: rgba(163, 166, 180, 1);
  font-size: 0.875rem;

}

.dateRangeFilters {
  width: 100%;
  padding: 20px;
  border-bottom: 1px solid #f1f1f3;
}

.date-field-wrapper {
  margin-bottom: 15px;
}

.date-field-wrapper:last-child {
  margin-bottom: 0;
}

.date-field-wrapper label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #363636;
  font-size: 0.875rem;
}

.date-control-group {
  display: flex;
  align-items: stretch;
  position: relative;
}

.date-control-group .o-datepicker {
  flex: 1;
}

.date-control-group .clear-btn {
  background: white;
  border: 1px solid #dbdbdb;
  border-left: none;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  border-radius: 0 4px 4px 0;
}

.date-control-group .clear-btn:hover {
  background-color: #f5f5f5;
  border-color: #b5b5b5;
}

.date-control-group :deep(.o-datepicker .o-input input) {
  border-radius: 4px 0 0 4px;
}

.titleBar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.title {
  flex: 0 0 65%;
  font-size: 2rem;
  font-weight: 600;
  margin: 0;
}

/* make the expanded o-input fill the remaining space */
:deep(.o-input.o-input--expanded) {
  width: 100%;
  flex: 1;
}

:deep(.o-input.o-input--expanded input) {
  padding: 0.5rem 0.75rem;
  border: 1px solid #dbdbdb;
  border-radius: 4px;
  font-size: 1rem;
  box-shadow: inset 0 1px 2px rgba(10, 10, 10, 0.1);
}



.hits {
  padding-bottom: 12px;
  
}

.reportSubgroup {
  padding-left: 10px;
}

.reportTypes {
  width: 100%;
  padding: 20px;
  border-bottom: 1px solid #f1f1f3;
}

.reportTypes ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.reportTypes a {
  cursor: pointer;
  color: #363636;
  text-decoration: none;
  display: block;
  padding: 4px 0;
}

.reportTypes a:hover {
  color:#002747;
}

.archiveFilters {
  width: 100%;
  padding: 20px;
  border-bottom: 1px solid #f1f1f3;
}

.description{
    width: 100%;
    padding: 20px;
    border-bottom: 1px solid #F1F1F3; 
}

.facilityList{
    width: 100%;
    padding: 20px;
}

.facilityList label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #363636;
}

.filterBar{
    border-right: 1px solid #F1F1F3;
    /* flex: 0 0 25%; */
}

.searchResults{
    padding: 15px;
    flex: 1;
}

.mainCard{
  background-color: white;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2), 0 6px 20px 0 rgba(0, 0, 0, 0.19);
  display: flex;
}

.section {
  margin: 30px;
  padding: 0;
}

.mobile-filter-toggle {
  display: none;
}

/* Oruga field customization - REMOVED, using custom solution */

/* Make datepicker input match Buefy style */
:deep(.o-datepicker .o-input__wrapper) {
  width: 100%;
}

:deep(.o-datepicker .o-input input) {
  border: 1px solid #dbdbdb;
  padding: 0.5rem 0.75rem;
  font-size: 1rem;
  box-shadow: inset 0 1px 2px rgba(10, 10, 10, 0.1);
}

:deep(.o-datepicker .o-input input:focus) {
  border-color: #002747;
  box-shadow: 0 0 0 0.125em rgba(15, 47, 105, 0.25);
  outline: none;
}

/* Primary button styling */
:deep(.o-button--variant-primary) {
  background-color: #002747;
  border-color: #002747;
  color: #ffffff;
}

:deep(.o-button--variant-primary:hover) {
  background-color: #002747;
  border-color: #002747;
}

/* Icon-only buttons in table */
.action-btn {
  background-color: #002747;
  border: 1px solid #002747;
  color: white;
  padding: 0.5rem 0.65rem;
  border-radius: 4px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  min-width: 40px;
  height: 36px;
  margin-left: 0.5rem;
}

.action-btn:first-child {
  margin-left: 0;
}

.action-btn:hover {
  background-color:  #002747;
  border-color:  #002747;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.action-btn :deep(.o-icon) {
  margin: 0;
}

/* Table styling to match Buefy */
:deep(.o-table) {
  background-color: white;
  width: 100%;
}

:deep(.o-table__wrapper) {
  overflow-x: auto;
}

:deep(.o-table__td) {
  padding: 0.75em;
  vertical-align: middle;
  border-bottom: 1px solid #f5f5f5;
}

:deep(.o-table__td:last-child) {
  text-align: right;
  padding-right: 1rem;
}

/* Table header styling – match Nuxt2 */


:deep(.o-table__tr--hoverable:hover) {
  background-color: #fafafa;
  cursor: pointer;
}

:deep(.o-table__tr) {
  transition: background-color 0.15s ease;
}

/* ================================================
   SORT ARROWS (Documents table)
   ================================================ */

/* base look for all sort arrows */
:deep(.sort-icon .icon i) {
  font-size: 1.05rem;
  color: #363636;
}

/* when that column is sorted */
:deep(th[aria-sort="ascending"] .sort-icon .icon i),
:deep(th[aria-sort="descending"] .sort-icon .icon i) {
  color: #002747 !important;
}

/* Sort arrows in Documents table – bold/dark */
:deep(.o-table-th--sortable .o-icon),
:deep(.o-table__th--sortable .o-icon) {
  color: #363636 !important;   /* darker, matches header */
  font-size: 1rem;
}

:deep(.o-table-th--sorted .o-icon),
:deep(.o-table__th--sorted .o-icon) {
  color: #002747 !important;   /* active sort = navy */
}


/* === DOCUMENTS HEADER: Date / Document Name / Report Module === */
:deep(table.table.is-hoverable thead tr[aria-rowindex="1"] th > span:first-child) {
  font-weight: 600 !important;      /* bold header text */
  font-size: 1.05rem !important;
  color: #363636 !important;
}


/* Pagination styling */
:deep(.o-pagination) {
  margin-top: 1.5rem;
}

:deep(.o-pagination__link--current) {
  background-color:  #002747;
  border-color:  #002747;
  color: white;
}

/* Checkbox styling */
:deep(.o-checkbox input[type='checkbox']:checked + .check) {
  background-color:  #002747;
  border-color:  #002747;
}

/* Input styling */
:deep(.o-input__wrapper input) {
  border-color: #dbdbdb;
  border-radius: 4px;
  box-shadow: inset 0 1px 2px rgba(10, 10, 10, 0.1);
}

:deep(.o-input__wrapper input:focus) {
  border-color:  #002747;
  box-shadow: 0 0 0 0.125em rgba(15, 47, 105, 0.25);
}

/* Match the clear button in date fields to Buefy style - MOVED TO .date-control-group */

/* Active filters area */
.activeFilters {
  margin-bottom: 1rem;
}


</style>


<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/store/appStore'
import { useApi } from '@/composables/useApi'

import Tag from '@/components/Tag.vue'
import Multiselect from 'vue-multiselect'

import loader from '@/components/Loader.vue'

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)



const formatRelativeDate = (value: string | Date | null | undefined) => {
  if (!value) return ''
  return dayjs(value).fromNow()
}


definePageMeta({
  middleware: ['protected', 'new-password', 'nav-script'],
})

useHead({
  title: 'eCAP® | Documents',
})

const api = useApi()
const route = useRoute()
const nuxtApp = useNuxtApp()
const oruga = (nuxtApp as any).$oruga as any


// ---------- Pinia store ----------
const appStore = useAppStore()
const { user, ui, facilities } = storeToRefs(appStore)

// ---------- state (was data()) ----------
const componentKey       = ref(0)
const loading            = ref(true)
const fileNameFilter     = ref<string | null>(null)
const activeId           = ref<string | null>(null)
const activeName         = ref<string | null>(null)
const reportGroupName    = ref<string | null>(null)
const facilitiesList     = ref<any[]>([])
const documents          = ref<any[]>([])
const reportModules      = ref<any[]>([{ reportTemplates: null }])
const showArchived       = ref<boolean | null>(null)
const totalFound         = ref(0)
const resultsPerPage     = ref(10)
const currentPage        = ref(1)
const dateRangeStart     = ref<Date | null>(null)
const dateRangeEnd       = ref<Date | null>(null)
const showFilterMenu     = ref(false)
const sortField          = ref<'documentName' | string>('documentName')
const sortOrder          = ref<'ascend' | 'descend'>('ascend')
const defaultSortOrder = computed<'asc' | 'desc'>(() =>
  sortOrder.value === 'descend' ? 'desc' : 'asc'
)
const selectedFacilities = ref<any[]>([])
const reportGroupID      = ref<string | null>(null)
const isLoading          = ref(true)

// used so we only run loadPageData once after user is ready
const pageInitialized    = ref(false)

// ---------- computed ----------

const isLimitedView = computed(() => user.value?.userType === 'Limited View')

const searchCritera = computed(() => {
  // make activeFilters recompute
  void componentKey.value

  const u       = user.value || {}
  const uiState = ui.value || {}

  const userType = u.userType ?? ''
  const corpId   = u.corporationID ?? ''
  const region   = uiState.regionFilter ?? ''
  const state    = uiState.stateFilter ?? ''
  const limited  = userType === 'Limited View'

  // limited users: never see archived
  const filterArchived = limited ? '=' : (showArchived.value ? '' : '=')

  // date range → FileMaker format
  let filterDate = ''
  if (!dateRangeStart.value && !dateRangeEnd.value) {
    filterDate = ''
  } else if (!dateRangeStart.value && dateRangeEnd.value) {
    filterDate = '...' + dateRangeEnd.value.toLocaleDateString()
  } else if (dateRangeStart.value && !dateRangeEnd.value) {
    filterDate = dateRangeStart.value.toLocaleDateString() + '...'
  } else if (dateRangeStart.value && dateRangeEnd.value) {
    filterDate =
      dateRangeStart.value.toLocaleDateString() +
      '...' +
      dateRangeEnd.value.toLocaleDateString()
  }

  const baseFacilities = Array.isArray(facilitiesList.value)
    ? facilitiesList.value
    : []

  const hasSelection =
    Array.isArray(selectedFacilities.value) &&
    selectedFacilities.value.length > 0

  const filterFacilities =
    hasSelection || userType !== 'User'
      ? selectedFacilities.value ?? []
      : baseFacilities

  const filterActiveID     = activeId.value ?? ''
  const filterDocumentName = fileNameFilter.value ?? ''
  const filterReportGroup  = reportGroupID.value ?? ''
  const limitedViewFlag    = limited ? 1 : ''

  const request: any = {
    page:      currentPage.value ?? 1,
    sortField: sortField.value ?? 'documentName',
    sortOrder: sortOrder.value ?? 'ascend',
    limit:     resultsPerPage.value ?? 10,
    query:     [] as any[]
  }

  const loopCount = Math.max(1, filterFacilities.length)

  for (let i = 0; i < loopCount; i++) {
    const facilityID = filterFacilities.length
      ? filterFacilities[i]?.__kptID ?? ''
      : ''

    const q1 = {
      _kftCorporationID:      corpId,
      isArchived:             filterArchived,
      _kftReportModuleID:     filterActiveID,
      _kftReportGroupID:      filterReportGroup,
      documentDate:           filterDate,
      zctFileNameContainer:   filterDocumentName,
      _kftFacilityID:         facilityID,
      zcnDisplayInLimitedView: limitedViewFlag,
      zctWebDocumentState:    state,
      zctWebDocumentRegion:   region,
      zcnWebIsFacilityActive: 1,
    }

    const q2 = {
      _kftCorporationID:      corpId,
      isArchived:             filterArchived,
      _kftReportModuleID:     filterActiveID,
      reportGroup:            filterReportGroup,
      documentDate:           filterDate,
      documentName:           filterDocumentName,
      _kftFacilityID:         facilityID,
      zcnDisplayInLimitedView: limitedViewFlag,
      zctWebDocumentState:    state,
      zctWebDocumentRegion:   region,
      zcnWebIsFacilityActive: 1,
    }

    request.query.push(q1, q2)
  }

  return request
})

const pageCount = computed(() =>
  Math.ceil((totalFound.value || 0) / (resultsPerPage.value || 1))
)

const activeFilters = computed(() => {
  const filters: any[] = []
  void componentKey.value

  // archived
  if (showArchived.value) {
    filters.push({
      name: 'Archived',
      type: 'isArchived',
      key:  'isArchived',
    })
  }

  // report module + group
  const groupName = reportGroupName.value ? ': ' + reportGroupName.value : ''
  if (activeId.value) {
    filters.push({
      name: (activeName.value || '') + groupName,
      type: 'reportModules',
      key:  activeId.value,
    })
  }

  // facilities
  selectedFacilities.value.forEach((facility: any) => {
    filters.push({
      name: facility.name,
      type: 'location',
      key:  facility.__kptID,
    })
  })

  // date range
  let filterDate = ''
  if (!dateRangeStart.value && !dateRangeEnd.value) {
    filterDate = ''
  } else if (!dateRangeStart.value && dateRangeEnd.value) {
    filterDate = 'Before ' + dateRangeEnd.value.toLocaleDateString()
  } else if (dateRangeStart.value && !dateRangeEnd.value) {
    filterDate = 'After ' + dateRangeStart.value.toLocaleDateString()
  } else if (dateRangeStart.value && dateRangeEnd.value) {
    filterDate =
      'Between ' +
      dateRangeStart.value.toLocaleDateString() +
      ' and ' +
      dateRangeEnd.value.toLocaleDateString()
  }
  if (filterDate) {
    filters.push({
      name: filterDate,
      type: 'dateRange',
      key:  'dateRange',
    })
  }

  return filters
})

// this drives the "global filter" watcher
const fireFilter = computed(
  () => (ui.value?.regionFilter ?? '') + (ui.value?.stateFilter ?? '')
)

// ---------- core loaders ----------

const loadFacilities = () => {
  const regionFilter = ui.value?.regionFilter || ''
  const stateFilter  = ui.value?.stateFilter  || ''

  // Prefer Pinia facilities; fall back to legacy user.allFacilities
  const fromStore = Array.isArray(facilities.value) ? facilities.value : []
  const fromUser  = Array.isArray((user.value as any)?.allFacilities)
    ? (user.value as any).allFacilities
    : []

  const rawFacilities: any[] =
    (fromStore.length ? fromStore : fromUser) || []

  console.log('[DOCS] rawFacilities length:', rawFacilities.length)

  const newArray: any[] = []

  rawFacilities.forEach((currentFacility: any) => {
    if (!regionFilter && !stateFilter) {
      currentFacility.isFilteredBy = false
      newArray.push(currentFacility)
    } else if (
      regionFilter &&
      !stateFilter &&
      regionFilter === currentFacility.addrRegion
    ) {
      currentFacility.isFilteredBy = false
      newArray.push(currentFacility)
    } else if (
      !regionFilter &&
      stateFilter &&
      stateFilter === currentFacility.addrState
    ) {
      currentFacility.isFilteredBy = false
      newArray.push(currentFacility)
    } else if (
      currentFacility.addrRegion === regionFilter &&
      currentFacility.addrState  === stateFilter
    ) {
      currentFacility.isFilteredBy = false
      newArray.push(currentFacility)
    }
  })

  facilitiesList.value = newArray
  console.log('[DOCS] facilitiesList length:', facilitiesList.value.length)
}


const loadDocuments = async () => {
  loading.value = true
  componentKey.value++

  try {
    const res = await api('/documents', {
      method: 'POST',
      body: searchCritera.value,
    })

    // res IS: { data: recordArray, foundCount }
    const raw = res as any

    const rawDocs = raw.data ?? []
    totalFound.value = raw.foundCount ?? 0

    documents.value = rawDocs
      .filter((d: any) => d && typeof d === 'object')
      .map((d: any) => ({
        documentDate:         d.documentDate || d.creationTStamp || d.creationDate || '',
        documentName:         d.documentName || d.zctFileNameContainer || '(no name)',
        zctFileNameContainer: d.zctFileNameContainer || '',
        reportModuleName:     d.reportModuleName || d.moduleName || '',
        reportGroup:          d.reportGroup || d.reportGroupName || '',
        isArchived:           d.isArchived || 0,
        __kptID:              d.__kptID || d.__kptId || d.id || '',
        ...d,
      }))
  } catch (err) {
    console.error('DOC LOAD ERR:', err)
    documents.value = []
    totalFound.value = 0
  } finally {
    loading.value = false
  }
}


const loadSubData = async () => {
  loadFacilities()

  try {
    const res = await api('/getModuleFilters', {
      method: 'POST',
      body: {
        corporationID: user.value?.corporationID ?? '',
        userType:      user.value?.userType ?? '',
      },
    })

    const raw = (res as any)?.data ?? res

    if (!raw?.success) {
      throw raw?.error ?? 'Failed to load module filters'
    }

    console.log(raw)
    reportModules.value = raw.result || []
  } catch (e: any) {
    console.error(e)
    oruga?.notification?.open?.({
      message: String(e),
      variant: 'danger',
    })
  }
}

const checkLoadError = () => {
  const msg = route.query?.message
  if (!msg) return

  const text = Array.isArray(msg) ? msg[0] : msg

  oruga?.notification?.open?.({
      message: String(text),
      variant: 'danger',
  })
}

const loadPageData = async () => {
  try {
    isLoading.value = true
    await loadSubData()
    await loadDocuments()
    checkLoadError()
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

// ---------- actions used in template ----------

const openDocument = async (documentID: string, newTab = false) => {
  if (!documentID) return

  try {
    const searchCriteria = [{ __kptID: documentID }]

    // Use $fetch directly with a big timeout for large base64 payloads
    const res = await $fetch('/api/singleDocument', {
      method: 'POST',
      body: searchCriteria,
      timeout: 120_000, // 120 seconds – adjust as you like
    }) as any

    const docs = res?.data ?? []
    if (!docs.length) {
      console.warn('No document data returned for', documentID)
      return
    }

    const doc = docs[0]
    const linkSource = doc.url as string
    const fileName   = doc.zctFileNameContainer as string

    if (process.client && linkSource) {
      const a = document.createElement('a')
      a.href = linkSource

      if (newTab) {
        a.target = '_blank'
      } else {
        a.download = fileName || 'document.pdf'
      }

      a.click()
    }
  } catch (error) {
    console.error('Error opening document:', error)
  }
}


const updateReportModule = (param: string, name: string) => {
  if (param === activeId.value) {
    activeId.value      = null
    reportGroupID.value = null
    activeName.value    = null
  } else {
    activeId.value      = param
    reportGroupID.value = null
    activeName.value    = name
  }
  reportGroupName.value = null
}

const updateReportGroup = (param: string, paramID: string) => {
  if (param === reportGroupName.value) {
    reportGroupName.value = null
    reportGroupID.value   = null
  } else {
    reportGroupName.value = param
    reportGroupID.value   = paramID
  }
}

const boldText = (param1: any, param2: any) =>
  param1 === param2 ? 'bold' : ''

const changePage = (page: number) => {
  currentPage.value = page
  loadDocuments()
}

const removeTag = (facility: any) => {
  if (facility.type === 'isArchived') {
    showArchived.value = false
  } else if (facility.type === 'reportModules') {
    activeId.value      = null
    reportGroupID.value = null
    activeName.value    = null
    reportGroupName.value = null
  } else if (facility.type === 'location') {
    const idx = selectedFacilities.value.findIndex(
      (f: any) => facility.__kptID === f.__kptID
    )
    if (idx !== -1) {
      selectedFacilities.value.splice(idx, 1)
    }
  } else if (facility.type === 'dateRange') {
    dateRangeStart.value = null
    dateRangeEnd.value   = null
  }

  componentKey.value++
  loadDocuments()
}

const toggleMobileFilter = () => {
  showFilterMenu.value = !showFilterMenu.value
}

const onSort = (colOrField: any, order: 'asc' | 'desc') => {
  // Oruga sometimes passes the whole column object as first arg.
  // If it's an object, use its .field. If it's already a string, use it directly.
  const field =
    typeof colOrField === 'string'
      ? colOrField
      : colOrField?.field || sortField.value || 'documentName'

  sortField.value = field
  sortOrder.value = order === 'asc' ? 'ascend' : 'descend'

  currentPage.value = 1
  loadDocuments()
}



const customLabel = ({ name, addrState, addrCity }: any) =>
  `${name}, ${addrState}, ${addrCity}`

// ---------- watchers ----------

// run page load once user.corporationID is available (from protected middleware)
watch(
  () => user.value?.corporationID,
  (corpId) => {
    if (!corpId || pageInitialized.value) return
    pageInitialized.value = true
    loadPageData()
  },
  { immediate: true }
)

watch(reportGroupName, () => {
  currentPage.value = 1
  loadDocuments()
})

watch(
  () => facilities.value,
  (val) => {
    if (!val || !Array.isArray(val) || !val.length) return
    console.log('[DOCS] facilities store updated; reloading facilityList')
    loadFacilities()
  },
  { immediate: true }
)


watch(activeId, () => {
  currentPage.value = 1
  loadDocuments()
})

watch(showArchived, () => {
  currentPage.value = 1
  loadDocuments()
})

watch(fileNameFilter, () => {
  currentPage.value = 1
  loadDocuments()
})

watch(dateRangeStart, () => {
  currentPage.value = 1
  loadDocuments()
})

watch(dateRangeEnd, () => {
  currentPage.value = 1
  loadDocuments()
})

// global region/state filters from header
watch(fireFilter, () => {
  currentPage.value = 1
  loadFacilities()
  loadDocuments()
})
</script>
