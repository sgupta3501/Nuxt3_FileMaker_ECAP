<template>
  <section>
    <div>
      <p class="title">Search Results</p>
      <div class="mainBoxCard">
        <!-- LEFT: TASKS -->
        <div class="subCard">
          <div class="resultCard">
            <o-input
              v-model="globalFilter"
              placeholder="Search..."
              type="search"
              icon="magnify"
              class="masterFilter"
            />

            <p class="tableHeader">Tasks</p>

            <o-table
              :data="tasks"
              :loading="tasksLoading"
              backend-pagination
              paginated
              backend-sorting
              hoverable
              :pagination-simple="false"
              :per-page="resultsPerPage"
              :total="taskFoundCount"
              :current-page="taskCurrentPage"
              @page-change="taskChangePage"
              @sort="onSortTask"
              :default-sort="[taskSortField, taskSortOrder]"
              :default-sort-direction="taskDefaultSortOrder"
            >
              <!-- Due Date -->
              <o-table-column
                field="dueDate"
                label="Due Date"
                width="100"
                sortable
                v-slot="props"
              >
                {{ props.row.dueDate }}
              </o-table-column>

              <!-- Task / Facility -->
              <o-table-column
                field="taskName"
                label="Task / Facility"
                width="180"
                sortable
                v-slot="props"
              >
                {{ props.row.taskName }}
                <span v-if="props.row.isCompleted" class="has-text-danger">
                  Completed
                </span>
              </o-table-column>

              <!-- Responsible Party -->
              <o-table-column
                field="salespersonName"
                label="Responible Party"
                width="120"
                sortable
                v-slot="props"
              >
                {{ props.row.salespersonName }}
              </o-table-column>

              <!-- Report Due Date -->
              <o-table-column
                field="reportDueDate"
                label="Report Due Date"
                width="120"
                sortable
                v-slot="props"
              >
                {{ props.row.reportDueDate }}
              </o-table-column>

              <!-- Open button -->
              <o-table-column
                field="Open"
                label=""
                width="120"
                numeric
                v-slot="props"
              >
                <o-button
                  @click="openModal(props.row)"
                  type="is-primary"
                  icon-right="menu"
                />
              </o-table-column>

              <!-- Empty state -->
              <template #empty>
                <section class="section">
                  <div class="content has-text-grey has-text-centered">
                    <p>
                      <o-icon icon="alert-decagram" size="is-large" />
                    </p>
                    <p>No open tasks meet this search criteria.</p>
                  </div>
                </section>
              </template>
            </o-table>
          </div>
        </div>

        <!-- RIGHT: DOCUMENTS -->
        <div class="subCard">
          <div class="resultCardTwo">
            <p class="tableHeader">Documents</p>

            <o-table
              :data="document"
              :loading="docsLoading"
              backend-pagination
              backend-sorting
              hoverable
              paginated
              :pagination-simple="false"
              :per-page="resultsPerPage"
              :total="documentFoundCount"
              :current-page="documentCurrentPage"
              @page-change="documentChangePage"
              @sort="onSortDoc"
              :default-sort="[docSortField, docSortOrder]"
              :default-sort-direction="docDefaultSortOrder"
            >
              <!-- Date -->
              <o-table-column
                field="documentDate"
                label="Date"
                width="40"
                sortable
                v-slot="props"
              >
                {{ props.row.documentDate }}
              </o-table-column>

              <!-- File -->
              <o-table-column
                field="documentName"
                label="File"
                width="120"
                sortable
                v-slot="props"
              >
                {{ props.row.documentName }}
                <span v-if="props.row.isArchived" class="has-text-danger">
                  Archived
                </span>
              </o-table-column>

              <!-- Report Module / Group -->
              <o-table-column
                field="reportModuleName"
                label="Report Module"
                subheading="Report Group"
                width="120"
                sortable
                v-slot="props"
              >
                {{ props.row.reportModuleName }}
                <p class="subHead">{{ props.row.reportGroup }}</p>
              </o-table-column>

              <!-- Open buttons -->
              <o-table-column
                field="Open"
                label=""
                width="40"
                numeric
                v-slot="props"
              >
                <o-button
                  @click="openDocument(props.row.__kptID)"
                  type="is-primary"
                  icon-right="download"
                />
                <o-button
                  @click="openDocument(props.row.__kptID, true)"
                  type="is-primary"
                  icon-right="eye"
                />
              </o-table-column>

              <!-- Empty state -->
              <template #empty>
                <section class="section">
                  <div class="content has-text-grey has-text-centered">
                    <p>
                      <o-icon icon="alert-decagram" size="is-large" />
                    </p>
                    <p>No documents meet this search criteria.</p>
                  </div>
                </section>
              </template>
            </o-table>
          </div>
        </div>
      </div>
    </div>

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
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/store/appStore'
import TaskModal from '~/components/taskModal.vue'

definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password'],
})

useHead({
  title: 'eCAP® | Search Results',
})

const route = useRoute()
const appStore = useAppStore()
const { user, ui } = storeToRefs(appStore)

// ---------- state ----------
const globalFilter = ref<string | null>(null)
const resultsPerPage = ref(5)

// tasks
const tasks = ref<any[]>([])
const taskFoundCount = ref(0)
const taskCurrentPage = ref(1)
const taskSortField = ref<'dueDate' | string>('dueDate')
const taskSortOrder = ref<'ascend' | 'descend'>('ascend')

// documents
const document = ref<any[]>([])
const documentFoundCount = ref(0)
const documentCurrentPage = ref(1)
const docSortField = ref<'documentName' | string>('documentName')
const docSortOrder = ref<'ascend' | 'descend'>('ascend')

// loading flags
const docsLoading = ref(true)
const tasksLoading = ref(true)

// modal
const isTaskModalActive = ref(false)
const selectedTask = ref<any | null>(null)

// debounce
const timeoutID = ref<number | null>(null)

// ---------- computed ----------
const taskDefaultSortOrder = computed(() =>
  taskSortOrder.value === 'descend' ? 'desc' : 'asc'
)

const docDefaultSortOrder = computed(() =>
  docSortOrder.value === 'descend' ? 'desc' : 'asc'
)

// mimic old “watch ui.region/state” behaviour
const fireFilter = computed(() => {
  const u: any = ui.value || {}
  return (u.regionFilter || '') + (u.stateFilter || '')
})

const searchCriteraTasks = computed(() => {
  const u: any = user.value || {}
  return {
    page: taskCurrentPage.value,
    limit: resultsPerPage.value,
    sortField: taskSortField.value,
    sortOrder: taskSortOrder.value,
    query: [
      {
        _kftCorporationID: u.corporationID,
        taskName: globalFilter.value || '',
        zcnWebIsFacilityActive: 1,
      },
    ],
  }
})

const searchCriteraDocs = computed(() => {
  const u: any = user.value || {}
  return {
    page: documentCurrentPage.value,
    limit: resultsPerPage.value,
    sortField: docSortField.value,
    sortOrder: docSortOrder.value,
    query: [
      {
        _kftCorporationID: u.corporationID,
        documentName: globalFilter.value || '',
        zcnWebIsFacilityActive: 1,
      },
    ],
  }
})

// ---------- loaders ----------
async function loadSubData() {
  tasksLoading.value = true
  docsLoading.value = true

  try {
    // tasks
    const tasksData: any = await $fetch('/api/tasks', {
      method: 'POST',
      body: searchCriteraTasks.value,
    })
    tasks.value = Array.isArray(tasksData?.data) ? tasksData.data : []
    taskFoundCount.value = Number.isFinite(tasksData?.foundCount)
      ? tasksData.foundCount
      : 0

    // documents
    const docsData: any = await $fetch('/api/documents', {
      method: 'POST',
      body: searchCriteraDocs.value,
    })
    document.value = Array.isArray(docsData?.data) ? docsData.data : []
    documentFoundCount.value = Number.isFinite(docsData?.foundCount)
      ? docsData.foundCount
      : 0
  } catch (e) {
    console.error('[searchResults] loadSubData error', e)
  } finally {
    tasksLoading.value = false
    docsLoading.value = false
  }
}

// ---------- table actions ----------
function onSortTask(column: any, direction: 'asc' | 'desc') {
  taskCurrentPage.value = 1
  const fieldName =
    typeof column === 'string'
      ? column
      : column?.field || taskSortField.value || 'dueDate'

  taskSortField.value = fieldName
  taskSortOrder.value = direction === 'asc' ? 'ascend' : 'descend'
  loadSubData()
}

function onSortDoc(column: any, direction: 'asc' | 'desc') {
  documentCurrentPage.value = 1
  const fieldName =
    typeof column === 'string'
      ? column
      : column?.field || docSortField.value || 'documentName'

  docSortField.value = fieldName
  docSortOrder.value = direction === 'asc' ? 'ascend' : 'descend'
  loadSubData()
}

function taskChangePage(page: number) {
  taskCurrentPage.value = page
  loadSubData()
}

function documentChangePage(page: number) {
  documentCurrentPage.value = page
  loadSubData()
}

// ---------- modal ----------
function openModal(task: any) {
  selectedTask.value = task
  isTaskModalActive.value = true
}

// ---------- document open ----------
async function openDocument(documentID: string, newTab = false) {
  const searchCritera = [{ __kptID: documentID }]

  const data: any = await $fetch('/api/singleDocument', {
    method: 'POST',
    body: searchCritera,
  })

  const documentDownload = Array.isArray(data?.data) ? data.data : []
  if (!documentDownload.length) return

  // only run in browser & use window.document so TS doesn't confuse it
  if (process.client) {
    const linkSource = documentDownload[0].url
    const fileName = documentDownload[0].zctFileNameContainer

    const downloadLink: HTMLAnchorElement =
      window.document.createElement('a')

    downloadLink.href = linkSource

    if (newTab) {
      downloadLink.target = '_blank'
    } else {
      downloadLink.download = fileName
    }

    downloadLink.click()
  }
}


// ---------- debounce for globalFilter ----------
function scheduleReload() {
  if (timeoutID.value) clearTimeout(timeoutID.value)
  timeoutID.value = window.setTimeout(() => {
    taskCurrentPage.value = 1
    documentCurrentPage.value = 1
    loadSubData()
  }, 1000)
}

// ---------- watchers ----------
watch(globalFilter, scheduleReload)
watch(fireFilter, () => {
  taskCurrentPage.value = 1
  documentCurrentPage.value = 1
  loadSubData()
})

// ---------- lifecycle ----------
onMounted(() => {
  globalFilter.value =
    (route.params.globalSearchCriteria as string | undefined) || null
  loadSubData()
})
</script>

<style scoped>
.tableHeader {
  font-size: larger;
  padding-bottom: 5px;
}

.masterFilter {
  padding-bottom: 30px;
}

.title {
  padding: 0 !important;
}

.mainBoxCard {
  display: flex;
}

.resultCard {
  background-color: white;
  padding: 10px;
  height: 600px;
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
}

.resultCardTwo {
  margin-top: 65px;
  background-color: white;
  padding: 10px;
  height: 600px;
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
}

.subCard {
  flex: 1;
  margin-right: 15px;
  padding: 10px;
}

.detailView {
  padding: 0 0 0 0;
}

section {
  margin: 30px;
  padding: 0 0 0 0;
}
</style>
