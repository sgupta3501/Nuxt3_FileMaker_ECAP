<template>
  <section>
    <div v-if="currentFacility" class="detailView container">
      <div class="infoBox">
        <p class="title">{{ currentFacility?.name || '' }}</p>
        {{ currentFacility?.zctAddressDisplay || '' }}
      </div>

      <div class="main-card-body">
        <div class="facility-master-detail">
          <FacilityDetail
            :facilitiesList="facilityList"
            :currentFacilityKey="currentFacility?.__kptID"
            @selectedFacility="changeFacility"
            @queryFacility="facilityQuery"
          />
        </div>

        <div class="mainCard">
          <transition name="fade" mode="out-in">
            <div class="tabbox" v-if="!isLoading && facilityList.length">
              <o-tabs type="boxed">
                <!-- Tasks Tab -->
                <o-tab-item label="Tasks" icon="library-books">
                  <div class="control">
                    <o-switch v-model="showCompletedTask">Show Complete</o-switch>
                  </div>

                  <o-table
                    :data="tasks || []"
                    :paginated="true"
                    :per-page="resultsPerPage"
                    :current-page="taskCurrentPage"
                    :total="taskFoundCount"
                    backend-pagination
                    backend-sorting
                    hoverable
                    @page-change="taskChangePage"
                    @sort="onSortTask"
                    :default-sort="[taskSortField, taskSortOrderUI]"
                    :default-sort-direction="taskDefaultSortOrder"
                  >
                    <o-table-column 
                      field="dueDate" 
                      label="Due Date" 
                      width="100" 
                      sortable 
                      v-slot="props"
                    >
                      {{ props.row?.dueDate ?? '' }}
                    </o-table-column>

                    <o-table-column 
                      field="taskName" 
                      label="Task / Facility" 
                      width="180" 
                      sortable 
                      v-slot="props"
                    >
                      {{ props.row?.taskName ?? '' }}
                      <span v-if="props.row?.isCompleted" class="has-text-danger"> Completed</span>
                    </o-table-column>

                    <o-table-column 
                      field="salespersonName" 
                      label="Responsible Party" 
                      width="120" 
                      sortable 
                      v-slot="props"
                    >
                      {{ props.row?.salespersonName ?? '' }}
                    </o-table-column>

                    <o-table-column 
                      field="reportDueDate" 
                      label="Report Due Date" 
                      width="120" 
                      sortable 
                      v-slot="props"
                    >
                      {{ props.row?.reportDueDate ?? '' }}
                    </o-table-column>

                    <o-table-column
                      field="open"
                      label=""
                      width="120"
                      :th-class="'action-col'"
                      :td-class="'action-col'"
                      v-slot="props"
                    >
                      <div class="open-cell">
                        <button
                          @click="openModal(props.row)"
                          class="action-btn"
                          title="Open Task"
                        >
                          <o-icon icon="menu" size="small"></o-icon>
                        </button>
                      </div>
                    </o-table-column>


                    <template #empty>
                      <section class="section">
                        <div class="content has-text-grey has-text-centered">
                          <p><o-icon icon="alert-decagram" size="large" /></p>
                          <p>No Open Tasks for this facility.</p>
                        </div>
                      </section>
                    </template>
                  </o-table>
                </o-tab-item>

                <!-- Documents Tab -->
                <o-tab-item label="Documents" icon="folder">
                  <div class="documentFilters">
                    <div class="subFilter control" v-if="!isLimitedView">
                      <o-switch v-model="showArchived">Show Archived</o-switch>
                    </div>

                    <div class="subFilter">
                      <div class="reportFilters">
                        <o-field v-if="!isLimitedView" class="reportSearching" grouped>
                          <o-select v-model="reportModuleFilter" placeholder="Report Module">
                            <!-- ✅ placeholder option -->
                            <option :value="null" disabled hidden>
                              Report Module
                            </option>

                            <option v-for="rm in reportModules" :key="rm.__kptID" :value="rm">
                              {{ rm.moduleName }}
                            </option>
                          </o-select>

                          <p class="control">
                            <button class="button" @click="reportModuleFilter = null">
                              <o-icon icon="close"/>
                            </button>
                          </p>
                        </o-field>
                      </div>

                      <div class="reportFilters">
                        <o-field v-if="!isLimitedView && reportModuleFilter" class="reportSearching" grouped>
                          <o-select v-model="reportGroupFilter" placeholder="Report Group">
                              <option :value="null" disabled hidden>
                                Report Group
                              </option>

                              <option v-for="rg in reportGroups" :key="rg.reportGroupId" :value="rg">
                                {{ rg.reportGroupName }}
                              </option>
                            </o-select>

                          <p class="control">
                            <button class="button" @click="reportGroupFilter = null">
                              <o-icon icon="close"/>
                            </button>
                          </p>
                        </o-field>
                      </div>
                    </div>
                  </div>

                  <o-table
                    :data="documents || []"
                    :paginated="true"
                    :per-page="resultsPerPage"
                    :current-page="documentCurrentPage"
                    :total="documentFoundCount"
                    backend-pagination
                    backend-sorting
                    hoverable
                    @page-change="documentChangePage"
                    @sort="onSortDoc"
                    :default-sort="[docSortField, docSortOrderUI]"
                    :default-sort-direction="docDefaultSortOrder"
                  >
                    <o-table-column 
                      field="documentDate" 
                      label="Date" 
                      width="40" 
                      sortable 
                      v-slot="props"
                    >
                      {{ props.row?.documentDate ?? '' }}
                    </o-table-column>

                    <o-table-column 
                      field="documentName" 
                      label="File" 
                      width="120" 
                      sortable 
                      v-slot="props"
                    >
                      {{ props.row?.documentName ?? '' }}
                      <span v-if="props.row?.isArchived" class="has-text-danger"> Archived</span>
                    </o-table-column>

                    <o-table-column 
                      field="reportModuleName" 
                      label="Report Module" 
                      subheading="Report Group" 
                      width="120" 
                      sortable 
                      v-slot="props"
                    >
                      {{ props.row?.reportModuleName ?? '' }}
                      <p class="subHead">{{ props.row?.reportGroup ?? '' }}</p>
                    </o-table-column>

                   <o-table-column
                    field="open"
                    label=""
                    width="40"
                    :th-class="'action-col'"
                    :td-class="'action-col'"
                    v-slot="props"
                  >
                    <div class="open-cell">
                      <button 
                        @click="openDocument(props.row?.__kptID)"
                        class="action-btn"
                        title="Download"
                      >
                        <o-icon icon="download" size="small"></o-icon>
                      </button>
                      <button 
                        @click="openDocument(props.row?.__kptID, true)"
                        class="action-btn"
                        title="Preview"
                      >
                        <o-icon icon="eye" size="small"></o-icon>
                      </button>
                    </div>
                  </o-table-column>



                    <template #empty>
                      <section class="section">
                        <div class="content has-text-grey has-text-centered">
                          <p><o-icon icon="alert-decagram" size="large" /></p>
                          <p>Nothing here.</p>
                        </div>
                      </section>
                    </template>
                  </o-table>
                </o-tab-item>
              </o-tabs>
            </div>
          </transition>
           <!-- 🔽 add this -->
          <o-modal v-model:active="isTaskModalActive" has-modal-card>
            <TaskModal
              v-if="selectedTask"
              :Task="selectedTask"
              @close="isTaskModalActive = false"
            />
          </o-modal>

        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import FacilityDetail from '@/components/FacilityMasterDetail.vue'
import TaskModal from '@/components/taskModal.vue'
import { useAppStore } from '@/store/appStore'

definePageMeta({})
useHead({ title: 'eCAP® | Facilities' })

const app = useAppStore()
const user = computed(() => app.user || null)
const ui   = computed(() => app.ui   || {})


const isTaskModalActive = ref(false)
const selectedTask = ref<any | null>(null)

const regionFilter = computed(() => ui.value?.regionFilter ?? '')
const stateFilter  = computed(() => ui.value?.stateFilter  ?? '')

const showCompletedTask   = ref(!!ui.value.showCompletedTask)
const showArchived        = ref(!!ui.value.showArchived)
const facilityList        = ref<any[]>([])
const currentFacility     = ref<any | null>(null)

const tasks               = ref<any[]>([])
const taskFoundCount      = ref(0)
const taskCurrentPage     = ref(1)

const documents            = ref<any[]>([])
const documentFoundCount  = ref(0)
const documentCurrentPage = ref(1)

const reportModules       = ref<any[]>([])
const reportGroups        = ref<any[]>([])
const reportModuleFilter  = ref<any | null>(null)
const reportGroupFilter   = ref<any | null>(null)

const facilitySearchQuery = ref('')
const resultsPerPage      = ref(10)

const taskSortField        = ref('dueDate')
const taskSortOrderFM      = ref<'ascend'|'descend'>('ascend')
const taskDefaultSortOrder = ref<'asc'|'desc'>('asc')

const docSortField         = ref('documentName')
const docSortOrderFM       = ref<'ascend'|'descend'>('ascend')
const docDefaultSortOrder  = ref<'asc'|'desc'>('asc')

const taskSortOrderUI = computed<'asc'|'desc'>(() =>
  taskSortOrderFM.value === 'ascend' ? 'asc' : 'desc'
)
const docSortOrderUI = computed<'asc'|'desc'>(() =>
  docSortOrderFM.value === 'ascend' ? 'asc' : 'desc'
)

const isLoading = ref(true)

const isLimitedView = computed(() => user.value?.userType === 'Limited View')

const searchCriteriaFacilities = computed(() => {
  const baseA = {
    _kftCorporationID: user.value?.corporationID,
    addrState: stateFilter.value || '',
    name: facilitySearchQuery.value || '',
    isActive: 1,
    addrRegion: regionFilter.value || ''
  }
  const baseB = {
    _kftCorporationID: user.value?.corporationID,
    addrState: stateFilter.value || '',
    zctAddressDisplay: facilitySearchQuery.value || '',
    isActive: 1,
    addrRegion: regionFilter.value || ''
  }

  if (user.value?.userType !== 'User') {
    return { query: [baseA, baseB] }
  }

  const q: any[] = []
  const facs = Array.isArray(user.value?.availableFacilities)
  ? user.value.availableFacilities
  : []

  for (const fid of facs) {
    q.push({ ...baseA, __kptID: fid })
    q.push({ ...baseB, __kptID: fid })
  }

  return { query: q }
})

const searchCriteriaTasks = computed(() => {
  const isCompleted = showCompletedTask.value ? '*' : '='
  return {
    page: taskCurrentPage.value,
    limit: resultsPerPage.value,
    sortField: taskSortField.value,
    sortOrder: taskSortOrderFM.value,
    query: [{
      _kftCorporationID: user.value?.corporationID,
      isCompleted,
      _kftFacilityID: currentFacility.value?.__kptID || '',
      zcnWebIsFacilityActive: 1
    }]
  }
})

const searchCriteriaDocs = computed(() => {
  const isArchived = isLimitedView.value ? '=' : (showArchived.value ? '*' : '=')
  return {
    page: documentCurrentPage.value,
    limit: resultsPerPage.value,
    sortField: docSortField.value,
    sortOrder: docSortOrderFM.value,
    query: [{
      _kftCorporationID: user.value?.corporationID,
      isArchived,
      _kftReportModuleID: reportModuleFilter.value?.__kptID || '',
      _kftReportGroupID:  reportGroupFilter.value?.reportGroupId || '',
      _kftFacilityID:     currentFacility.value?.__kptID || '',
      zcnWebIsFacilityActive: 1
    }]
  }
})

async function loadFacilities() {
  const resp = await $fetch<{ data: any[] }>('/api/facilities', { 
    method: 'POST', 
    body: searchCriteriaFacilities.value 
  })

  const list = Array.isArray(resp?.data) ? resp.data : []

  facilityList.value = list

  if (list.length) {
    // if we have results, move currentFacility to the first one
    currentFacility.value = list[0]
    await loadSubData()
  } else {
    // NO results:
    //  - keep the previous currentFacility so layout doesn’t disappear
    //  - clear tasks/docs so tables show “Nothing here”
    tasks.value = []
    taskFoundCount.value = 0
    documents.value = []
    documentFoundCount.value = 0
    // currentFacility.value stays as-is (DON’T set it to null)
  }
}


async function loadTasks() {
  if (!currentFacility.value) {
    tasks.value = []
    taskFoundCount.value = 0
    return
  }

  const page  = taskCurrentPage.value
  const limit = Number(resultsPerPage.value) || 10
  const body  = {
    ...searchCriteriaTasks.value,
    page,
    limit,
    offset: (page - 1) * limit + 1
  }

  const resp = await $fetch<{ data: any[]; foundCount: number }>('/api/tasks', {
    method: 'POST',
    body
  })

  const raw = Array.isArray(resp?.data) ? resp.data : []
  taskFoundCount.value = resp?.foundCount ?? 0

  tasks.value = raw
    .filter(Boolean)
    .map(t => ({
      dueDate:         t.dueDate || t.dueDateTask || t.reportDueDate || '',
      taskName:        t.taskName || t.task || t.name || '',
      salespersonName: t.salespersonName || t.accountManagerName || t.salesPerson || '',
      reportDueDate:   t.reportDueDate || '',
      isCompleted:     t.isCompleted || 0,
      ...t
    }))
}

async function loadDocuments() {
  if (!currentFacility.value) {
    documents.value = []
    documentFoundCount.value = 0
    return
  }

  const page  = documentCurrentPage.value
  const limit = Number(resultsPerPage.value) || 10
  const body  = {
    ...searchCriteriaDocs.value,
    page,
    limit,
    offset: (page - 1) * limit + 1
  }

  const resp = await $fetch<{ data: any[]; foundCount: number }>('/api/documents', {
    method: 'POST',
    body
  })

  const raw = Array.isArray(resp?.data) ? resp.data : []
  documentFoundCount.value = resp?.foundCount ?? 0

  documents.value = raw
    .filter(Boolean)
    .map(r => ({
      documentDate:     r.documentDate || r.creationTStamp || r.creationDate || '',
      documentName:     r.documentName || r.zctFileNameContainer || '(no name)',
      reportModuleName: r.reportModuleName || r.moduleName || '',
      reportGroup:      r.reportGroup || r.reportGroupName || '',
      isArchived:       r.isArchived || 0,
      __kptID:          r.__kptID || r.__kptId || r.id || '',
      ...r
    }))
}

async function loadReportModules() {
  try {
    const payload = { 
      corporationID: user.value?.corporationID, 
      userType: user.value?.userType 
    }
    const res: any = await $fetch('/api/getModuleFilters', { 
      method: 'POST', 
      body: payload 
    })
    if (Array.isArray(res)) {
      reportModules.value = res
    } else if (res?.success && Array.isArray(res.result)) {
      reportModules.value = res.result
    } else {
      reportModules.value = Array.isArray(res?.data) ? res.data : []
    }
  } catch (e) {
    console.error('getModuleFilters error:', e)
  }
}

async function loadSubData() {
  await Promise.all([loadTasks(), loadDocuments()])
}

function taskChangePage(p: number) { 
  taskCurrentPage.value = p
  loadTasks() 
}

function documentChangePage(p: number) { 
  documentCurrentPage.value = p
  loadDocuments() 
}

/*function onSortTask(field: string, order: 'asc' | 'desc') {
  taskCurrentPage.value = 1
  taskSortField.value   = field
  taskSortOrderFM.value = (order === 'asc' ? 'ascend' : 'descend')
  loadTasks()
}*/
function onSortTask(field: any, order: 'asc' | 'desc') {
  const f =
    typeof field === 'string'
      ? field
      : field?.field || 'dueDate'

  taskCurrentPage.value = 1
  taskSortField.value   = f
  taskSortOrderFM.value = order === 'asc' ? 'ascend' : 'descend'
  loadTasks()
}


/*function onSortDoc(field: string, order: 'asc' | 'desc') {
  documentCurrentPage.value = 1
  docSortField.value        = field
  docSortOrderFM.value      = (order === 'asc' ? 'ascend' : 'descend')
  loadDocuments()
}*/
function onSortDoc(field: any, order: 'asc' | 'desc') {
  // Oruga passes either "documentName" or a full column object
  const f =
    typeof field === 'string'
      ? field
      : field?.field || 'documentName'

  documentCurrentPage.value = 1
  docSortField.value        = f
  docSortOrderFM.value      = order === 'asc' ? 'ascend' : 'descend'
  loadDocuments()
}


function changeFacility(f: any) { 
  currentFacility.value = f
  loadSubData() 
}

function facilityQuery(q: string) { 
  facilitySearchQuery.value = q
  loadFacilities() 
}

async function openDocument(id: any, newTab = false) {
  if (!id) return

  const payload = { query: [{ __kptID: id }] }
  const res: any = await $fetch('/api/singleDocument', {
    method: 'POST',
    body: payload
  })

  const doc = res?.data?.[0]
  if (!doc || !import.meta.client) return

  const a = window.document.createElement('a')
  a.href = doc.url
  if (newTab) a.target = '_blank'
  else a.download = doc.zctFileNameContainer
  a.click()
}

function openModal(task: any) {
  console.log('Opening modal for task:', task)  // optional
  selectedTask.value = task
  isTaskModalActive.value = true
}


const fireFilter = computed(() => (regionFilter.value || '') + (stateFilter.value || ''))
watch(fireFilter, () => {
  taskCurrentPage.value = 1
  documentCurrentPage.value = 1
  loadFacilities()
})

watch(reportModuleFilter, () => {
  reportGroups.value = reportModuleFilter.value?.reportGroup || []
  reportGroupFilter.value = null
  loadDocuments()
})

watch([showCompletedTask, showArchived], () => {
  app.SET_UI({ 
    showCompletedTask: showCompletedTask.value, 
    showArchived: showArchived.value 
  })
  loadSubData()
})

onMounted(async () => {
  facilityList.value = Array.isArray(app.facilities) ? [...app.facilities] : []
  currentFacility.value = facilityList.value[0] || null
  await loadFacilities()
  await loadSubData()
  await loadReportModules()
  isLoading.value = false
})
</script>

<style scoped>
.nodisplay {
  display: none !important;
}

section {
  margin: 30px;              /* ⬅ add left/right margin like Nuxt2 */
  padding: 0;
  display: flex;
  justify-content: center;   /* keep centering */
}

.infoBox {
  margin: 30px 0;            /* ⬅ creates that nice gap above the card */
}


.title{
  padding-bottom: 5px;
}



.detailView {
  padding: 0;
  margin: 0;
  width: 100%;
  max-width: 1180px;         /* ⬅ same feel as Nuxt2 */
}

/* Wrap for blue list + white content – this gets the card shadow */
.main-card-body {
  width: 100%;
  display: flex;
  background-color: #ffffff;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2), 0 6px 20px rgba(0,0,0,0.19);
  border-radius: 6px;
  overflow: hidden;          /* ⬅ rounded corners for both sides */
}

/* Left facility column (navy panel) */
.facility-master-detail {
  flex: 0 0 22%;
  background-color: #0f2f69;
  min-height: 600px;
}

/* Right side (tabs + tables) */
.mainCard {
  flex: 1;
  background-color: #ffffff;
  margin-top: 0;             /* no extra top offset */
}

/* Filters above Documents table */
.documentFilters {
  display: flex;
  justify-content: space-between;
}

/* left + right blocks */
.subFilter {
  flex: 1;
  display: flex;
  width: 100%;
}

/* inner container for each field + X button */
.reportFilters {
  padding-right: 5px;
  flex: 1;
  width: 100%;
}

/* Oruga select placeholder text – make it visible + light grey */
:deep(.o-sel__placeholder),
:deep(.o-sel__select::placeholder) {
  color: #a3a6b4;
  font-size: 0.95rem;
}


/* Make the select itself wide enough, so you see “Report Module” text */
:deep(.o-field.reportSearching .o-sel__select),
:deep(.o-field.reportSearching select) {
  min-width: 260px;
}


.subHead {
  color: rgba(163, 166, 180, 1);
  font-size: 0.875rem;
  margin-top: 4px;
}

.control {
  padding-bottom: 10px;
}

.tabbox {
  transition: all 0.5s ease;
  padding: 0 0 20px 0;   /* no left/right padding, only bottom */
}


/* ================================================
   TABLES - Match Buefy exactly
   ================================================ */
:deep(.o-table) {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
}

:deep(.o-table__th),
:deep(.o-table__td) {
  border: 1px solid #dbdbdb;
  padding: 0.75em 0.75em; /* slightly more padding */
  vertical-align: middle;
  text-align: left;
}

:deep(.o-table__th) {
  background-color: #f5f5f5;
  color: #363636;
  font-weight: 600;
  border-bottom: 2px solid #dbdbdb; /* thicker bottom border */
}

:deep(.o-table__tr) {
  transition: background-color 0.2s;
}

:deep(.o-table__tr:hover) {
  background-color: #fafafa;
}

/* Sortable column headers - add pointer cursor */
:deep(.o-table__th--sortable) {
  cursor: pointer;
  user-select: none;
}

:deep(.o-table__th--sortable:hover) {
  background-color: #eee;
}

/* Make the last column (hamburger / download / preview) align to the far right */
:deep(.o-table__td:last-child) {
  padding-right: 1rem;
  display: flex;
  justify-content: flex-end;   /* ⬅ push buttons to right edge */
  align-items: center;
}

/* Header of last column aligned right too */
:deep(.o-table__th:last-child) {
  text-align: right;
  padding-right: 1rem;
}

/* Wrapper div around the buttons in your slot */
:deep(.open-cell) {
  width: 100%;
  display: flex;
  justify-content: flex-end;   /* ⬅ buttons grouped on right */
  gap: 0.5rem;                 /* space between download / eye / menu */
}

/* Make the last column (hamburger / download / preview) align to the far right */
:deep(.o-table__td:last-child) {
  padding-right: 1rem;
  display: flex;
  justify-content: flex-end;   /* ⬅ push buttons to right edge */
  align-items: center;
}

/* Header of last column aligned right too */
:deep(.o-table__th:last-child) {
  text-align: right;
  padding-right: 1rem;
}

/* Wrapper div around the buttons in your slot */
:deep(.open-cell) {
  width: 100%;
  display: flex;
  justify-content: flex-end;   /* ⬅ buttons grouped on right */
  gap: 0.5rem;                 /* space between download / eye / menu */
}


/* === DOCUMENTS HEADER: Date / Document Name / Report Module === */
:deep(table.table.is-hoverable thead tr[aria-rowindex="1"] th > span:first-child) {
  font-weight: 600 !important;      /* bold header text */
  font-size: 1.05rem !important;
  color: #363636 !important;
}

/* ================================================
   BUTTONS - Menu icons (Tasks/Documents)
   ================================================ */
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

/* ================================================
   PAGINATION - Bigger, bolder like Buefy
   ================================================ */
:deep(.o-pag) {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 1.5rem;
  padding: 1rem 0;
}

:deep(.o-pag__link) {
  border: 2px solid #dbdbdb; /* thicker border */
  border-radius: 4px;
  min-width: 2.75em; /* bigger */
  min-height: 2.75em;
  padding: 0.5em 0.75em;
  margin: 0 0.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 500; /* bolder text */
  cursor: pointer;
  transition: all 0.2s;
}

:deep(.o-pag__link:hover:not(.o-pag__link--current):not(.o-pag__link--disabled)) {
  background-color: #f5f5f5;
  border-color: #b5b5b5;
}

:deep(.o-pag__link--current) {
  background-color:  #002747 !important;
  border-color:  #002747 !important;
  color: white !important;
  font-weight: 600;
}

:deep(.o-pag__link--disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ================================================
   TABS - Boxed style like Buefy
   ================================================ */
:deep(.o-tabs) {
  margin-bottom: 0;
}

/* TABS – match Nuxt2 Tasks/Documents look */

/* whole tabs bar */
:deep(.o-tabs__nav) {
  border-bottom: 2px solid #dbdbdb;
  display: flex;
  margin-bottom: 0;
  background-color: #f5f5f5;
}

/* default (INACTIVE) tab: grey text + grey icon */
:deep(.o-tabs__nav-item) {
  border: 1px solid transparent;
  border-bottom: none;
  margin-bottom: -2px;
  padding: 0.75em 1.25em;
  cursor: pointer;
  transition: all 0.2s;
  background-color: transparent;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5em;
  color: #a3a6b4;              /* grey text like Nuxt2 “Documents” */
}

:deep(.o-tabs__nav-item .o-icon) {
  color: #a3a6b4 !important;              /* grey icon for inactive tab */
}

/* hover on inactive */
:deep(.o-tabs__nav-item:hover:not(.o-tabs__nav-item--active)) {
  background-color: #eee;
  border-color: #ddd;
}

/* ACTIVE tab: blue text + blue icon + gold underline */
:deep(.o-tabs__nav-item--active) {
  border: 1px solid #dbdbdb;
  border-bottom: 3px solid #d9a520 !important;   /* gold underline */
  background-color: #ffffff !important;
  font-weight: 600;
  color: #0f2f69 !important;                                 /* navy blue text */
  z-index: 1;
}

:deep(.o-tabs__nav-item--active .o-icon) {
  color: #0f2f69 !important;                                /* navy icon when active */
}

/* tab content box */
:deep(.o-tabs__content) {
  padding: 1.5rem;
  background-color: white;
  border: 1px solid #dbdbdb;
  border-top: none;
}


/* ================================================
   SORT ARROWS (Tasks + Documents tables)
   ================================================ */

/* base look for all sort arrows */
:deep(.sort-icon .icon i) {
  font-size: 1.05rem;           /* slightly bigger = looks “bolder” */
  color: #363636;               /* darker grey */
}

/* when that column is actually sorted (asc or desc) */
:deep(th[aria-sort="ascending"] .sort-icon .icon i),
:deep(th[aria-sort="descending"] .sort-icon .icon i) {
  color: #002747 !important;    /* August-Mack navy when active */
}


/* === SWITCH – gold toggle like Nuxt2 === */

/* base track */
:deep(.switch input.check[type="checkbox"]) {
  position: relative;
  width: 2.75em;
  height: 1.5em;
  border-radius: 999px;
  background-color: #dbdbdb;
  border: none;
  cursor: pointer;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  transition: background-color 0.65s ease-out, box-shadow 0.35s ease-out;
  box-shadow: inset 0 0 0 1px #dbdbdb;
}

/* knob */
:deep(.switch input.check[type="checkbox"]::before) {
  content: "";
  position: absolute;
  top: 0.125em;
  left: 0.125em;
  width: 1.25em;
  height: 1.25em;
  border-radius: 999px;
  background-color: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: left 0.65s ease-out;

}

/* CHECKED – August-Mack gold */
:deep(.switch input.check[type="checkbox"]:checked) {
  background-color: #d9a520 !important; /* gold */
  box-shadow: 0 0 0 0.35rem rgba(217, 165, 32, 0.25) !important;
}

/* label text */
:deep(.switch .control-label) {
  margin-left: 0.75em;
  font-weight: 500;
  color: #4a4a4a;
}

/* Make placeholder text visible like Nuxt2 */
:deep(.reportSearching .o-sel__placeholder) {
  color: #a3a6b4 !important;   /* light grey */
  opacity: 1 !important;       /* force visible */
}
/* Force placeholder text for empty selects (Report Module / Report Group) */
:deep(.select.control select.is-empty) {
  color: #a3a6b4 !important;  /* light grey like Nuxt2 */
  opacity: 1 !important;
}


/* Make the select + X sit together like one control */
.reportSearching {
  display: flex;
  width: 100%;
}

.reportSearching :deep(.o-field__body) {
  flex: 1;
}

.reportSearching .button {
  margin-left: -1px;           /* remove gap between select and X */
  border-left: none;
  border-radius: 0 4px 4px 0;  /* square join on the left, rounded on right */
}

/* ================================================
   SELECT DROPDOWN (Report Module/Group filters)
   ================================================ */
:deep(.o-sel) {
  width: 100%;
}

:deep(.o-sel__select),
:deep(.o-field select) {
  width: 100%;
  border: 1px solid #dbdbdb;
  border-radius: 4px;
  padding: 0.5em 2.5em 0.5em 0.75em;
  background-color: white;
  font-size: 1rem;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23363636' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75em center;
}

:deep(.o-sel__select:focus),
:deep(.o-field select:focus) {
  border-color:  #002747;
  outline: none;
  box-shadow: 0 0 0 0.125em rgba(15, 47, 105, 0.25);
}

/* Field grouped (for filter controls) */
:deep(.o-field--grouped) {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Close button next to dropdowns */
.reportSearching .button {
  border: 1px solid #dbdbdb;
  background-color: white;
  border-radius: 4px;
  padding: 0.5em 0.75em;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.5em;
}

.reportSearching .button:hover {
  background-color: #f5f5f5;
  border-color: #b5b5b5;
}

/* ================================================
   UTILITY CLASSES (Buefy compatibility)
   ================================================ */
.has-text-danger {
  color: #ff3860 !important;
  font-weight: 500;
  margin-left: 0.5em;
}

.has-text-grey {
  color: #7a7a7a !important;
}

.has-text-centered {
  text-align: center !important;
}

/* Empty state styling */
:deep(.section) {
  padding: 3rem 1.5rem;
}

.content {
  font-size: 1rem;
}

/* Icon sizing */
:deep(.o-icon) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

:deep(.o-icon--large) {
  font-size: 3rem;
}

/* Loading transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}




</style>