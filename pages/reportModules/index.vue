<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import ReportMods from '@/components/reportModule.vue'
import { useAppStore } from '@/store/appStore'

definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password', 'nav-script'],
})

useHead({ title: 'eCAP® | Report Modules' })

const route = useRoute()
const appStore = useAppStore()
const { user } = storeToRefs(appStore)

const isLoading = ref(true)
const reportLoading = ref(true)
const reportModulesList = ref<any[]>([])
const currentReportModule = ref<any | null>(null)

function changePage(reportModule: any) {
  currentReportModule.value = reportModule || null
}


watch(
  () => user.value,
  (val) => {
    console.log('[ReportModules] user from store:', val)
  },
  { immediate: true }
)

async function loadModules(corpId: string) {
  reportLoading.value = true
  const url = '/api/corporation'

  try {
    const resp = await $fetch<{ data: any[] }>(url, {
      method: 'POST',
      body: { corporationID: corpId },
    })

    const results = resp?.data ? resp.data : []
    const parsed =
      results[0] && results[0].zctCorporationReportModulesJSON
        ? JSON.parse(results[0].zctCorporationReportModulesJSON)
        : []

    reportModulesList.value = Array.isArray(parsed) ? parsed : []

    // pick first module (first non-empty bucket)
    let firstModule: any = null
    for (const bucket of reportModulesList.value) {
      if (bucket && bucket.modules && bucket.modules.length) {
        firstModule = bucket.modules[0]
        break
      }
    }

    const routeParams = route.params as any
    if (!routeParams || Object.keys(routeParams).length === 0) {
      currentReportModule.value = firstModule || null
    } else {
      currentReportModule.value = routeParams.reportModule || firstModule || null
    }
  } catch (err) {
    console.error('REPORT MODULES LOAD ERR:', err)
    reportModulesList.value = []
    currentReportModule.value = null
  } finally {
    isLoading.value = false
    reportLoading.value = false
  }
}

// 🔁 watch for corporationID and load once
const modulesLoaded = ref(false)

watch(
  () => user.value?.corporationID,
  (corpId) => {
    console.log('[ReportModules] user from store:', user.value)
    if (!corpId || modulesLoaded.value) return
    modulesLoaded.value = true
    loadModules(corpId)
  },
  { immediate: true }
)

onMounted(() => {
  // nothing here now; watcher will fire when user is ready
})
</script>



<template>
  <section>
    <div class="detailView container">
      <p class="title">Report Modules</p>

      

      <div class="mainCard">
        <ReportMods
          class="masterDetail"
          :loading="reportLoading"
          :report-modules="reportModulesList"
          @load-report-module="changePage"
        />

        <transition name="fade" mode="out-in">
          <div
            v-if="!isLoading && currentReportModule"
            class="detailBody reportModsBody"
            :key="currentReportModule.moduleName || 'placeholder'"
          >
            <img
              v-if="currentReportModule.fileName"
              class="displayImage"
              :src="'https://dev.ecapsolution.com/images/' + currentReportModule.fileName"
              :alt="currentReportModule.moduleName"
            />

            <h1><strong>{{ currentReportModule.moduleName || '' }}</strong></h1>
            <p>{{ currentReportModule.description || '' }}</p>

            <br />

            <a
              v-if="!currentReportModule.isPurchased"
              :href="
                'mailto:Marketing@augustmack.com?subject=Report Module Access Request eCAP: ' +
                encodeURIComponent(currentReportModule.moduleName || '') +
                ' &body=I would like more information on requesting access for the following report module on the eCAP Portal: ' +
                encodeURIComponent(currentReportModule.moduleName || '')
              "
            >
              <button v-if="!currentReportModule.isIncluded" class="button is-info is-pulled-left">
                Request Access
              </button>
            </a>
          </div>
        </transition>
      </div>
    </div>
  </section>
</template>

<style scoped>
.displayImage {
  display: block;
  max-width: 50%;
  margin-left: auto;
  margin-right: auto;
}

.masterDetail {
  max-height: 600px;
  overflow-y: auto;
  flex: 0 0 25%;
}

.detailBody {
  flex: 1;
  padding: 15px;
  transition: all 0.5s ease;
}

.detailView {
  padding: 0;
}

section {
  margin: 30px;
  padding: 0;
}

.mainCard {
  display: flex;
}

/* Bulma-style button */
.button {
  cursor: pointer;
  justify-content: center;
  padding: calc(0.5em - 1px) 1em;
  text-align: center;
  white-space: nowrap;
  background-color: #fff;
  border: 1px solid #dbdbdb;
  border-radius: 4px;
  color: #363636;
  font-size: 1rem;
  height: 2.5em;
  line-height: 1.5;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  transition: all 0.2s ease;
}

.button.is-info {
  background-color: #3273dc;
  border-color: transparent;
  color: #fff;
}

.button.is-info:hover {
  background-color: #276cda;
}

.button.is-pulled-left {
  float: left;
}

.title {
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.125;
  color: #363636;
  margin-bottom: 1.5rem;
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>


