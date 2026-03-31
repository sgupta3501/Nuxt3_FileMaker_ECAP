<template>
  <section class="section">
    <Transition name="fade" mode="out-in">
      <!-- MAIN CONTENT WHEN NOT LOADING -->
      <div v-if="!isLoading" key="page-loaded">
        <div class="detailView container">
          <!-- HEADER -->
          <div class="infoBox">
            <p class="pageTitle">Dashboard</p>

            <o-input
              v-model="globalFilter"
              placeholder="Search..."
              type="search"
              icon="magnify"
              expanded
              class="headerSearch"
            />
          </div>




          <!-- TRIAL WARNING -->
          <a
            v-if="user?.eCapAccess === 'Trial'"
            class="trialWarning"
            href="mailto:mogburn@augustmack.com?subject=Request eCAP Portal Full Access&body=I'd like more information on upgrading to full access for the eCAP Portal."
          >
            <div class="expirationIcon">
              <o-icon icon="clock-outline" type="is-info" size="large" />
            </div>
            <p><strong class="trialHeader">TRIAL ENDING SOON</strong></p>
            <p>
              Your trial ends
              {{ formatFromNow(user?.expirationDate) }},
              click here to enroll today!
            </p>
          </a>

          <!-- PROJECT TIMELINES -->
          <div
            class="projects"
            v-for="project in projects"
            :key="project.__kptID"
          >
            <ProjectTimeline :project="project" />
          </div>

          <!-- UPCOMING TASKS + RECENT DOCS -->
          <div class="contentInfo">
            <!-- UPCOMING TASKS -->
            <div class="upcomingTasks">
              <p class="taskHeader">Upcoming Tasks</p>

              <o-table
                :data="tasks"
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
                :default-sort="[sortField, defaultSortOrder]"
              >
                <!-- Due Date -->
                <o-table-column
                  field="dueDate"
                  label="Due Date"
                  width="100"
                  sortable
                  v-slot="props"
                >
                  {{ props.row.dueDate || '' }}
                  <p class="subHead">
                    {{ formatFromNow(props.row.dueDate) }}
                  </p>
                </o-table-column>

                <!-- Account Manager / Assigned To -->
                <o-table-column
                  field="salespersonName"
                  label="Account Manager"
                  subheading="Assigned To"
                  width="120"
                  sortable
                  v-slot="props"
                >
                  {{ props.row.salespersonName || '' }}
                  <p class="subHead">
                    {{ props.row.assignedName || '' }}
                  </p>
                </o-table-column>

                <!-- Task Name / Facility -->
                <o-table-column
                  field="taskName"
                  label="Name"
                  subheading="Facility"
                  width="120"
                  sortable
                  v-slot="props"
                >
                  {{ props.row.taskName || '' }}
                  <p class="subHead">
                    {{ props.row.facilityName || '' }}
                  </p>
                </o-table-column>

                <!-- Report Due Date -->
                <o-table-column
                  field="reportDueDate"
                  label="Report Due Date"
                  width="120"
                  sortable
                  v-slot="props"
                >
                  {{ props.row.reportDueDate || '' }}
                </o-table-column>

                <!-- Open button -->
                  <o-table-column
                    field="Open"
                    label=""
                    width="120"
                    numeric
                    v-slot="props"
                  >
                    <div class="open-cell">
                      <button
                        v-if="props.row"
                        @click="openModal(props.row)"
                        class="action-btn"
                        title="Open Task"
                      >
                        <o-icon icon="menu" size="small"></o-icon>
                      </button>
                    </div>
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

            <!-- RECENT DOCUMENTS -->
            <div class="recentDocuments">
              <p class="taskHeader">Recently Uploaded Documents</p>

              <o-table :data="recentDocs">
                <o-table-column
                  field="documentName"
                  label="Name"
                  v-slot="props"
                >
                  {{ props.row.documentName || '' }}
                </o-table-column>

                <o-table-column
                  field="Open"
                  label=""
                  width="120"
                  numeric
                  v-slot="props"
                >
                   <button 
                   v-if="props.row && props.row.__kptID"
                    @click="openDocument(props.row.__kptID)"
                    class="action-btn"
                    title="Download"
                  >
                    <o-icon icon="download" size="small"></o-icon>
                  </button>
                 <button 
                     v-if="props.row && props.row.__kptID"
                    @click="openDocument(props.row.__kptID, true)"
                    class="action-btn"
                    title="Preview"
                  >
                    <o-icon icon="eye" size="small"></o-icon>
                  </button>
            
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

          <!-- NEEDS ATTENTION + SERVICES -->
          <div class="attentionAndMods">
            <div class="needsAttention">
              <div class="needsAttentionHeader">
                Needs Attention ( {{ toggleStatus }} )
                <div class="control is-pulled-right">
                  <o-switch v-model="facilityToggle" />
                </div>
              </div>
              <ul>
                <li v-for="facility in facilitiesList" :key="facility.__kptID">
                  <div class="needsAttentionDetail">
                    <o-icon
                      class="needsAttentionIcon"
                      :icon="iconType(facility.status)"
                      :type="iconColor(facility.status)"
                    />
                    <div class="attentionText">
                      <p><strong>{{ facility.name }}</strong></p>
                      <p class="subHead">{{ facility.statusDetails }}</p>
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <div class="availableServices">
              <ReportMods
                class="masterDetail"
                :loading="reportLoading"
                :report-modules="reportModulesList"
                @load-report-module="goToServices"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- LOADER WHEN isLoading === TRUE -->
      <div v-else key="page-loading">
        <loader
          :color="' #002747'"
          :borderWidth="5"
          :duration="1.5"
          :size="25"
          :background="''"
        />
      </div>
    </Transition>

    <!-- TASK MODAL (Oruga) -->
    <o-modal v-model:active="isTaskModalActive" has-modal-card>
      <TaskModal
        v-if="selectedTask"
        :Task="selectedTask"
        @close="isTaskModalActive = false"
      />
    </o-modal>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import ProjectTimeline from '@/components/ProjectTimeline.vue'
import ReportMods from '@/components/reportModule.vue'
import TaskModal from '@/components/taskModal.vue'
import loader from '@/components/Loader.vue'
import { useAppStore } from '@/store/appStore'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

// --- stores / router ---
const appStore = useAppStore()
const { user, ui } = storeToRefs(appStore)
const router = useRouter()

// --- state ---
const facilityToggle = ref(true)
const tasks = ref<any[]>([])
const currentPage = ref(1)
const totalFound = ref(0)
const resultsPerPage = ref(8)
const facilitiesList = ref<any[]>([])
const taskFoundCount = ref(0)

const sortField = ref<'dueDate' | string>('dueDate')
const sortOrder = ref<'ascend' | 'descend'>('ascend')

const reportLoading = ref(true)
const reportModulesList = ref<any[]>([])
const projects = ref<any[]>([])
const recentDocs = ref<any[]>([])
const globalFilter = ref<string | null>(null)
const timeoutID = ref<number | null>(null)
const isLoading = ref(true)

// modal
const isTaskModalActive = ref(false)
const selectedTask = ref<any | null>(null)

// --- helpers ---
const defaultSortOrder = computed(() =>
  sortOrder.value === 'descend' ? 'desc' : 'asc'
)

const pageCount = computed(() =>
  Math.ceil(totalFound.value / resultsPerPage.value)
)

const toggleStatus = computed(() =>
  facilityToggle.value ? 'All' : 'Warnings'
)

const fireFilter = computed(() => {
  const u = ui.value || ({} as any)
  return (u.regionFilter || '') + (u.stateFilter || '')
})

// ---------- search criteria (same logic as Nuxt2) ----------
const searchCriteraTasks = computed(() => {
  const u: any = user.value
  const query: any[] = []

  if (!u) {
    return {
      page: currentPage.value,
      limit: resultsPerPage.value,
      sortField: sortField.value,
      sortOrder: sortOrder.value,
      query
    }
  }

  if (u.userType !== 'User') {
    query.push({
      _kftCorporationID: u.corporationID,
      isCompleted: '=',
      zctWebTaskState: '',
      zctWebTaskRegion: '',
      zcnWebIsFacilityActive: 1
    })
  } else {
    ;(u.availableFacilities || []).forEach((facilityID: any) => {
      query.push({
        _kftCorporationID: u.corporationID,
        _kftFacilityID: facilityID,
        isCompleted: '=',
        zctWebTaskState: '',
        zctWebTaskRegion: '',
        zcnWebIsFacilityActive: 1
      })
    })
  }

  return {
    page: currentPage.value,
    limit: resultsPerPage.value,
    sortField: sortField.value,
    sortOrder: sortOrder.value,
    query
  }
})



const searchCriteriaFacilities = computed(() => {
  const u: any = user.value
  const query: any[] = []

  if (!u) return { query }

  if (u.userType !== 'User') {
    query.push({
      _kftCorporationID: u.corporationID
    })
  } else {
    ;(u.availableFacilities || []).forEach((facilityID: any) => {
      query.push({
        _kftCorporationID: u.corporationID,
        isActive: 1,
        __kptID: facilityID
      })
    })
  }

  // omit greens if toggle off
  if (!facilityToggle.value) {
    query.push({
      status: 'Green',
      omit: 'true'
    })
  }

  return { query }
})

const searchCriteraProjects = computed(() => {
  const u: any = user.value
  const query: any[] = []

  if (!u) return { page: 1, limit: 3, sortField: 'projectNumber', sortOrder: 'ascend', query }

  const base = {
    _kftCorporationID: u.corporationID,
    isDisplayedOnWeb: 1,
    isCancelled: '='
  }

  if (u.userType !== 'User') {
    query.push(base)
  } else {
    ;(u.availableFacilities || []).forEach((facilityID: any) => {
      query.push({
        ...base,
        _kftFacilityID: facilityID
      })
    })
  }

  return {
    page: 1,
    limit: 3,
    sortField: 'projectNumber',
    sortOrder: 'ascend',
    query
  }
})

// ---------- formatters ----------
function formatFromNow(raw: unknown) {
  if (!raw) return ''
  const s = String(raw)          // convert whatever we get to string
  if (!s.trim()) return ''
  return dayjs(s).fromNow()
}

// ---------- API loaders ----------
async function loadPage() {
  // tasks
  try {
    const taskData: any = await $fetch('/api/tasks', {
      method: 'POST',
      body: searchCriteraTasks.value
    })

    const rawTasks = Array.isArray(taskData?.data) ? taskData.data : []
    totalFound.value = Number.isFinite(taskData?.foundCount)
      ? taskData.foundCount
      : 0
    taskFoundCount.value = totalFound.value

    tasks.value = rawTasks
      .filter((t: any) => t && typeof t === 'object')
      .map((t: any) => ({
        dueDate: t.dueDate || t.reportDueDate || t.dueDateTask || '',
        salespersonName: t.salespersonName || t.accountManagerName || '',
        assignedName: t.assignedName || t.assignedTo || '',
        taskName: t.taskName || t.task || t.name || '',
        facilityName: t.facilityName || t.zctFacilityName || '',
        reportDueDate: t.reportDueDate || '',
        zctStatus: t.zctStatus || t.status || '',
        isCompleted: t.isCompleted || 0,
        ...t
      }))
  } catch (err) {
    console.error('TASKS LOAD ERR:', err)
    tasks.value = []
    totalFound.value = 0
    taskFoundCount.value = 0
  }

  // facilities for "Needs Attention"
  try {
    const facData: any = await $fetch('/api/facilities', {
      method: 'POST',
      body: searchCriteriaFacilities.value
    })
    facilitiesList.value = Array.isArray(facData?.data) ? facData.data : []
  } catch (err) {
    console.error('FACILITIES LOAD ERR:', err)
    facilitiesList.value = []
  }
}

async function loadModules() {
  reportLoading.value = true
  try {
    const data: any = await $fetch('/api/corporation', {
      method: 'POST',
      body: { corporationID: (user.value as any)?.corporationID }
    })

    const results = Array.isArray(data?.data) ? data.data : []
    const json = results[0]?.zctCorporationReportModulesJSON || '[]'
    const parsed = JSON.parse(json)
    reportModulesList.value = Array.isArray(parsed) ? parsed : []
  } catch (err) {
    console.error('REPORT MODULES LOAD ERR:', err)
    reportModulesList.value = []
  } finally {
    reportLoading.value = false
  }
}

async function loadProjects() {
  try {
    const data: any = await $fetch('/api/projects', {
      method: 'POST',
      body: searchCriteraProjects.value
    })
    const arr = Array.isArray(data?.data) ? data.data : []
    projects.value = arr.map((project: any) => ({
      ...project,
      milestones: project.zctWebMileStones
        ? JSON.parse(project.zctWebMileStones)
        : []
    }))
  } catch (err) {
    console.error('PROJECTS LOAD ERR:', err)
    projects.value = []
  }
}

async function loadRecentDocuments() {
  const u: any = user.value
  if (!u) {
    // No user yet – don't call FileMaker
    return
  }

  const filterFacilities: any[] = (u.allFacilities as any[]) || []
  const query: any[] = []

  if (filterFacilities.length) {
    for (const f of filterFacilities) {
      query.push({
        _kftCorporationID: u.corporationID,
        isFromWeb: '=',
        zcnWebIsFacilityActive: 1,
        _kftFacilityID: f.__kptID,
      })
    }
  } else {
    // ✅ fallback so FileMaker never sees empty criteria
    query.push({
      _kftCorporationID: u.corporationID,
      isFromWeb: '=',
      zcnWebIsFacilityActive: 1,
    })
  }

  const body = {
    page: 1,
    limit: 5,
    sortField: 'creationTstamp',
    sortOrder: 'descend',
    query,
  }

  try {
    const data: any = await $fetch('/api/documents', {
      method: 'POST',
      body,
    })

    const arr = Array.isArray(data?.data) ? data.data : []
    recentDocs.value = arr
      .filter((d: any) => d && typeof d === 'object')
      .map((d: any) => ({
        __kptID: d.__kptID || d.__kptId || d.id || '',
        documentName: d.documentName || d.zctFileNameContainer || '(no name)',
        fileName: d.zctFileNameContainer || '',
        ...d,
      }))
  } catch (err) {
    console.error('RECENT DOCS LOAD ERR:', err)
    recentDocs.value = []
  }
}


function checkLoadError() {
  // in Nuxt3, use router.currentRoute
  const query: any = router.currentRoute.value.query
  if (query && query.message) {
    // If you wired a Buefy/Oruga snackbar plugin, call it here.
    console.error('Route error message:', query.message)
  }
}

async function loadPageData() {
  isLoading.value = true
  try {
    await loadPage()
    await loadModules()
    checkLoadError()
    await loadProjects()
    await loadRecentDocuments()
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

// ---------- actions ----------
function iconType(status: string) {
  if (status === 'Green') return 'check-circle'
  if (status === 'Yellow') return 'alert-circle'
  if (status === 'Red') return 'close-circle'
  return 'help-circle'
}

function iconColor(status: string) {
  if (status === 'Green') return 'is-success'
  if (status === 'Yellow') return 'is-warning'
  if (status === 'Red') return 'is-danger'
  return 'is-dark'
}

function changePage(page: number) {
  currentPage.value = page
  loadPage()
}

function onSort(column: any, direction: 'asc' | 'desc') {
  currentPage.value = 1

  const fieldName =
    typeof column === 'string'
      ? column
      : column?.field || sortField.value || 'dueDate'

  sortField.value = fieldName
  sortOrder.value = direction === 'asc' ? 'ascend' : 'descend'

  loadPage()
}

function goToServices(reportModule: any) {
  router.push({
    name: 'reportModules',
    params: { reportModule }
  })
}

function openModal(task: any) {
  selectedTask.value = task
  isTaskModalActive.value = true
}

async function openDocument(documentID: string, newTab = false) {
  const searchCritera = [{ __kptID: documentID }]
  const data: any = await $fetch('/api/singleDocument', {
    method: 'POST',
    body: searchCritera
  })

  const documentDownload = Array.isArray(data?.data) ? data.data : []
  if (!documentDownload.length) return

  const linkSource = documentDownload[0].url
  const fileName = documentDownload[0].zctFileNameContainer

  const downloadLink = document.createElement('a')
  downloadLink.href = linkSource

  if (newTab) {
    downloadLink.target = '_blank'
  } else {
    downloadLink.download = fileName
  }
  downloadLink.click()
}

function loadGlobalFilter() {
  if (!globalFilter.value) return
  router.push({
    name: 'searchResults',
    params: { globalSearchCriteria: globalFilter.value }
  })
}

// ---------- watchers ----------
watch(facilityToggle, () => {
  loadPage()
})

watch(fireFilter, () => {
  currentPage.value = 1
  loadPage()
})

watch(globalFilter, () => {
  if (timeoutID.value) {
    clearTimeout(timeoutID.value)
  }
  timeoutID.value = window.setTimeout(() => {
    loadGlobalFilter()
  }, 1000)
})

watch(
  () => (user.value as any)?.allFacilities,
  (val) => {
    if (val && Array.isArray(val) && val.length) {
      loadRecentDocuments()
    }
  },
  { deep: true }
)

// ---------- lifecycle ----------
onMounted(() => {
  loadPageData()
})
</script>

<style scoped>
.masterFilter{
  flex: 1;
}

.infoBox {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

/* New: only for this header, not global .title */
.pageTitle {
  flex: 0 0 65%;              /* same feel as Tasks page */
  font-size: 2rem;
  font-weight: 600;
  margin: 0;
}

/* Let the search input take the rest of the row */
.headerSearch {
  flex: 1;
}

/* Match Tasks page input look */
:deep(.o-input.headerSearch input) {
  padding: 0.5rem 0.75rem;
  border: 1px solid #dbdbdb;
  border-radius: 4px;
  font-size: 1rem;
  box-shadow: inset 0 1px 2px rgba(10, 10, 10, 0.1);
}


/* 👇 EXACT same overrides as Tasks page */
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
  transition: background-color 0.25s, box-shadow 0.25s;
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
  transition: left 0.25s;

}

/* CHECKED – August-Mack gold */
:deep(.switch input.check[type="checkbox"]:checked) {
  background-color: #d9a520 !important; /* gold */
  box-shadow: 0 0 0 0.35rem rgba(217, 165, 32, 0.25) !important;
}

.attentionAndMods{
  display: flex;
}

.availableServices{
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  background-color: white;
  flex: 1;
  overflow-y: auto;
  max-height: 500px;
  margin: 30px 0px 0px 20px;
}

.projects{
  height: 125px;
  display: block;
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  background-color: white;
  padding: 10px 10px 10px 20px;
  margin-bottom: 30px;
}

.needsAttention{
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  background-color: white;
  max-height: 500px;
  overflow-y: auto;
  padding: 20px;
  margin-top: 30px;
  flex: 1;
}

.has-text-info {
  color:  rgba(86,217,254,1) !important;
}

.trialHeader{
  color: rgba(86,217,254,1)
}

.subHead{
  color: rgba(163,166,180,1)
}

.taskHeader{
  padding-bottom: 10px;
}

.contentInfo{
  display: flex; 
}

.needsAttentionHeader{
  padding-bottom: 10px;
}

.needsAttentionDetail{
  border-top: 1px solid #F1F1F3;  
  height: 75px;
  padding: 10px;
}

.needsAttentionIcon{
  float: left;
  height: 100%;
  padding-right: 15px;
}

.upcomingTasks{
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  background-color: white;
  padding: 20px;
  margin-right: 30px;
  flex: 0 0 65%;
}

.recentDocuments{
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  background-color: white;
  flex: 1;
  padding: 20px;
}

.trialWarning{
  display: block;
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  background-color: white;
  padding: 10px 10px 10px 20px;
  margin-bottom: 30px;
}

.expirationIcon{
  float: left;
  padding-top: 10px;
  padding-right: 10px;
}


section{
  margin: 30px;
  padding: 0 0 0 0;
}

.detailView{
  width: 100%;
  padding: 0 0 0 0;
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


  /* Make the Open column align to the far right like Nuxt2 */
.open-cell {
  width: 100%;
  display: flex;
  justify-content: flex-end;  /* pushes the button to the right */
  align-items: center;
}

/* Optional: a bit of right padding on the last column */
:deep(.o-table__td:last-child) {
  padding-right: 1rem;
}

/* ===== UPCOMING TASKS TABLE HEADERS (Dashboard) ===== */

/* First header row – Due Date, Account Manager, Name, Report Due Date */
.upcomingTasks :deep(table.table thead tr:first-child > th > span) {
  font-weight: 600;      /* bold */
  font-size: 1.1rem;
  color: #363636;
}

/* Second header row – Assigned To, Facility (subheadings) */
.upcomingTasks :deep(table.table thead tr:nth-child(2) > th > span) {
  font-weight: 400;      /* normal, lighter */
  font-size: 0.9rem;
  color: #a3a6b4;
}

/* ===== RECENTLY UPLOADED DOCUMENTS (single header row) ===== */

.recentDocuments :deep(table.table thead tr:first-child > th > span) {
  font-weight: 600;
  font-size: 1.1rem;
  color: #363636;
}


@media only screen and (max-width: 600px) {
  .needsAttention{
    filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
    background-color: white;
    padding: 15px;
  }

  .upcomingTasks{
    filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
    background-color: white;
    padding: 20px;
    margin-right: 30px;
  }

  .home-image {
    width: 100%;
  }


}
</style>
