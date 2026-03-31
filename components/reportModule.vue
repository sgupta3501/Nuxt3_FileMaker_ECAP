<template>
  <div class="wholeBorder">
    <p class="component-header"><strong>Available Services</strong></p>

    <!-- DESKTOP / WIDE -->
    <div class="mobile-hide-modules">
      <div class="table-container">
        <table class="table is-hoverable is-fullwidth" v-if="!loading">
          <tbody>
            <!-- GROUPS: Purchased, Available -->
            <template
              v-for="(group, gIdx) in safeReportModules"
              :key="'group-' + gIdx"
            >
              <!-- group “header” row = just the chevron, same as Buefy detail row -->
              <tr class="is-detail-row" @click="toggle(gIdx)">
                <td class="chevron-cell">
                  <span class="detail-chevron">
                    <svg
                      class="chevron-icon"
                      :class="{ 'is-expanded': openedDetails[gIdx] }"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"
                      />
                    </svg>
                  </span>
                </td>
                <!-- this cell is intentionally empty so only the chevron shows,
                     just like your Nuxt2 layout where Purchased/Available
                     labels aren’t visible -->
                <td></td>
              </tr>

              <!-- CHILD MODULES FOR THIS GROUP -->
              <tr
                v-for="(item, mIdx) in moduleChildren(group)"
                :key="childKey(gIdx, mIdx, item)"
                v-if="openedDetails[gIdx]"
                @click="emitModule(item)"
                class="module-row"
              >
                <td></td>
                <td class="modules">
                  {{ item.moduleName || '' }}
                </td>
              </tr>
            </template>
          </tbody>
        </table>

        <section class="section" v-else>
          <div class="content has-text-grey has-text-centered">
            <p>Loading…</p>
          </div>
        </section>
      </div>
    </div>

    <!-- MOBILE VERSION (kept same behavior as Nuxt2) -->
    <div class="mobile-report-modules">
      <o-collapse
        v-for="(group, idx) in safeReportModules"
        :key="'m-group-' + idx"
        class="card"
        :open="isOpen === idx"
        @update:open="(val: any) => isOpen = val ? idx : -1"
      >
        <template #trigger="{ open }">
          <div class="card-header" role="button">
            <p class="card-header-title">
              {{ group.moduleName || '' }}
            </p>
            <span class="card-header-icon">
              <o-icon :icon="open ? 'chevron-down' : 'chevron-up'" />
            </span>
          </div>
        </template>

        <div class="card-content sub-collapse">
          <o-collapse
            v-for="(mod, modIdx) in moduleChildren(group)"
            :key="'m-mod-' + idx + '-' + modIdx"
            class="card"
            :open="isOpenTwo === modIdx && isOpen === idx"
            @update:open="(val: any) => isOpenTwo = val ? modIdx : -1"
          >
            <template #trigger="{ open }">
              <div class="card-header" role="button">
                <p class="card-header-title">
                  &nbsp;&nbsp;&nbsp;&nbsp;{{ mod.moduleName || '' }}
                </p>
                <span class="card-header-icon">
                  <o-icon :icon="open ? 'chevron-down' : 'chevron-up'" />
                </span>
              </div>
            </template>

            <div class="card-content">
              <div class="content subReportModuleDescription">
                {{ mod.description || '' }}
              </div>
            </div>
          </o-collapse>
        </div>
      </o-collapse>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  loading?: boolean
  reportModules: any[]
}>()

const emit = defineEmits<{
  (e: 'load-report-module', mod: any): void
}>()

/**
 * Clean the incoming array so template logic is simple
 * (same idea as your Nuxt2 `safeReportModules`).
 */
const safeReportModules = computed(() => {
  if (!Array.isArray(props.reportModules)) return []
  return props.reportModules
    .filter((g) => g && typeof g === 'object')
    .map((g) => ({
      ...g,
      moduleName: g.moduleName || '',
      modules: Array.isArray(g.modules)
        ? g.modules.filter((m: any) => m && typeof m === 'object')
        : []
    }))
})

/**
 * One boolean per group → controls its chevron + children,
 * exactly like Buefy’s opened-detailed.
 */
const openedDetails = ref<boolean[]>([])

/**
 * Mobile collapse state
 */
const isOpen = ref<number>(0)
const isOpenTwo = ref<number>(0)

/**
 * Initialize/refresh chevron state:
 *  - "Purchased" open by default
 *  - others closed (e.g., "Available")
 */
const initOpened = () => {
  openedDetails.value = safeReportModules.value.map((g) =>
    g.moduleName === 'Purchased'
  )
}

watch(safeReportModules, initOpened, { immediate: true })

const toggle = (groupIndex: number) => {
  openedDetails.value[groupIndex] = !openedDetails.value[groupIndex]
}

const moduleChildren = (group: any) => {
  return group && Array.isArray(group.modules) ? group.modules : []
}

const childKey = (gIdx: number, mIdx: number, mod: any) =>
  mod.moduleName || `mod-${gIdx}-${mIdx}`

const emitModule = (mod: any) => {
  emit('load-report-module', mod)
}
</script>

<style scoped>
.component-header {
  padding-top: 5px;
  padding-bottom: 5px;
  padding-left: 10px;
}

.wholeBorder {
  border-left: 1px solid #f1f1f3;
  border-right: 1px solid #f1f1f3;
  border-bottom: 1px solid #f1f1f3;
}

/* desktop only */
.mobile-hide-modules {
  display: block;
}
.mobile-report-modules {
  display: none;
}

@media (max-width: 768px) {
  .mobile-hide-modules {
    display: none;
  }
  .mobile-report-modules {
    display: block;
  }
}

/* group header row (just the chevron) */
.is-detail-row {
  cursor: pointer;
}

.chevron-cell {
  width: 32px;
  padding-left: 10px;
}

.detail-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.chevron-icon {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}

/* rotated when open, like Buefy’s detail icon */
.chevron-icon.is-expanded {
  transform: rotate(90deg);
}

/* child module rows */
.modules {
  cursor: pointer;
  padding-left: 8px;
}

.sub-collapse {
  padding: 0;
}

.subReportModuleDescription {
  padding-left: 40px;
}
</style>
