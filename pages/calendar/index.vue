<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'

import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'

definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password', 'nav-script'],
  layout: 'default'
})


useHead({ title: 'eCAP® | Calendar' })

// --------- store (same pattern as other Nuxt3 pages) ----------
const app = useAppStore()
const { user, ui } = storeToRefs(app)

// --------- state ----------
const fullCalendar = ref<any | null>(null)
const tasks        = ref<any[]>([])
const events       = ref<any[]>([])

const calendarPlugins = [dayGridPlugin, interactionPlugin, timeGridPlugin, listPlugin]



// ---------- "New Task" button (same IDs as Nuxt2) ----------
const customButtons = computed<Record<string, any>>(() => {
  const id = user.value?.id
  if (
    id === '6BAFADED-D3BD-4D94-95FE-F6DDA906009F' ||
    id === '60F079D0-009A-6542-8366-6FB3FAFE195B' ||
    id === '6D1E3E0A-9737-514F-BFA2-1E80009BD074'
  ) {
    return {
      newTask: {
        text: 'New Task',
        click: () => newTaskModal()
      }
    }
  }
  // no extra button for other users
  return {}
})


// ---------- search criteria (1:1 with Nuxt2) ----------
const searchCriteria = computed(() => {
  const req: any = {
    page: 1,
    limit: 1000,
    sortField: 'dueDate',
    sortOrder: 'ascend',
    query: [] as any[]
  }

  if (user.value?.userType !== 'User') {
    req.query.push({
      _kftCorporationID: user.value?.corporationID,
      isCompleted: '',
      _kftFacilityID: '',
      zctWebTaskState: ui.value?.stateFilter,
      zctWebTaskRegion: ui.value?.regionFilter,
      zcnWebIsFacilityActive: 1
    })
  } else {
    const facs: string[] = Array.isArray(user.value?.availableFacilities)
      ? user.value!.availableFacilities
      : []

    facs.forEach(facilityID => {
      req.query.push({
        _kftCorporationID: user.value?.corporationID,
        isCompleted: '',
        _kftFacilityID: facilityID,
        zctWebTaskState: ui.value?.stateFilter,
        zctWebTaskRegion: ui.value?.regionFilter,
        zcnWebIsFacilityActive: 1
      })
    })
  }

  return req
})

// fireFilter watcher (region + state)
const fireFilter = computed(
  () => `${ui.value?.regionFilter || ''}${ui.value?.stateFilter || ''}`
)

watch(fireFilter, () => {
  loadPage()
})

// ---------- LOAD PAGE ----------
async function loadPage () {
  events.value = []

  try {
    const resp: any = await $fetch('/api/tasks', {
      method: 'POST',
      body: searchCriteria.value
    })

    tasks.value = Array.isArray(resp?.data) ? resp.data : []

    // Build events for FullCalendar (start/report/deadline)
    tasks.value.forEach(task => {
      let obj: any

      obj = task.zctCalendarJsonWebStart
        ? JSON.parse(task.zctCalendarJsonWebStart)
        : null
      if (obj && obj.type === 'start') events.value.push(obj)

      obj = task.zctCalendarJsonWebReport
        ? JSON.parse(task.zctCalendarJsonWebReport)
        : null
      if (obj && obj.type === 'report') events.value.push(obj)

      obj = task.zctCalendarJsonWebEnd
        ? JSON.parse(task.zctCalendarJsonWebEnd)
        : null
      if (obj && obj.type === 'deadline') events.value.push(obj)
    })
  } catch (e) {
    console.error('[CALENDAR] loadPage error', e)
  }
}

// ---------- MODALS ----------
const nuxtApp = useNuxtApp() as any   // for $buefy

async function openModal (info: any) {
  const taskID = info.event.extendedProps?.FMID
  const Task = tasks.value.find(t => t.__kptID === taskID) || {}

  if (Task.isWebTask && !Task.isCompleted) {
    Task.isEdit = true
    nuxtApp.$buefy?.modal?.open?.({
      parent: null,
      props: { Task },
      component: (await import('~/components/taskModalNew.vue')).default,
      hasModalCard: true,
      canCancel: false,
      events: { loadPage: () => loadPage() }
    })
  } else {
    nuxtApp.$buefy?.modal?.open?.({
      parent: null,
      props: { Task },
      component: (await import('~/components/taskModal.vue')).default,
      hasModalCard: true,
      canCancel: false
    })
  }
}

function navToDate (arg: any) {
  const api = fullCalendar.value?.getApi?.()
  if (api) api.changeView('listDay', arg.date)
}

async function newTaskModal () {
  nuxtApp.$buefy?.modal?.open?.({
    parent: null,
    props: { Task: { isEdit: false } },
    component: (await import('~/components/taskModalNew.vue')).default,
    hasModalCard: true,
    canCancel: false,
    events: { loadPage: () => loadPage() }
  })
}

// ---------- FullCalendar options (Vue 3 style) ----------
const calendarOptions = computed(() => {
  const hasNewTask = !!(customButtons.value as any).newTask

  return {
    plugins: calendarPlugins,
    initialView: 'dayGridMonth',
    selectable: true,
    handleWindowResize: true,
    events: events.value,
    // TS-safe cast here
    customButtons: customButtons.value as any,
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: hasNewTask
        ? 'newTask dayGridDay,timeGridWeek,dayGridMonth,listDay'
        : 'dayGridDay,timeGridWeek,dayGridMonth,listDay'
    },
    eventClick: openModal,
    dateClick: navToDate
  }
})

onMounted(() => {
  loadPage()
})
</script>

<template>
  <section>
    <div class="detailView container">
      <p class="title">Compliance Calendar</p>

      <div class="legend">
        <h3 class="legendTitle">Legend</h3>
        <div class="legendBox">
          <div class="legendSquare" :style="{ 'background-color': '#007000' }">
            Start Date
          </div>
          <div class="legendSquare" :style="{ 'background-color': '#FFBF00' }">
            Report Date
          </div>
          <div class="legendSquare" :style="{ 'background-color': '#FF4C3A' }">
            Regulatory Due Date
          </div>
          <div class="legendSquare" :style="{ 'background-color': '#318AF2' }">
            User Created
          </div>
        </div>
      </div>

      <div class="mainCard" id="calendar">
        <ClientOnly>
          <FullCalendar
            ref="fullCalendar"
            :options="calendarOptions"
            
          />
        </ClientOnly>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.legendTitle{
  font-size: 20px;
  font-weight: bold;
  padding-left: 12px;
}

.legend{
  display: block;
  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));
  background-color: white;
  padding: 10px 10px 10px 20px;
  margin-bottom: 30px;
}

.legendBox{
  display: flex;
}

.legendObj{
  flex: 1;
  display: flex;
}

.legendSquare{
  color: white;
  padding-top: 2px;
  text-align: center;
  margin: 10px;
  padding: auto;
  height: 30px;
  border-radius: 10px;
  flex: 1;
}

.nuxt-link-active{
  background-color: burlywood;
}

.detailView{
  padding: 0;
}

section{
  margin: 30px;
  padding: 0;
}

.mainCard{
  padding: 15px;
}
</style>
