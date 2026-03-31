<template>
  <section class="section">
    <transition name="fade" mode="out-in">
      <div v-if="!isLoading">
        <div class="titleBar">
          <p class="title">Tasks</p>
          <o-input
            v-model="taskNameFilter"   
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
            <div class="description">Filter Tasks</div>
            <div class="archiveFilters">
              <o-checkbox v-model="showCompletedTask">
                Show Completed
              </o-checkbox>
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
                  :custom-label="customLabel"
                  :close-on-select="false"
                  :multiple="true"
                  :hide-selected="true"
                  @close="loadPage"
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
                      <p class="option__title">
                        {{ option.name.substring(0, 30) }}
                      </p>
                      <p class="option__small">
                        {{ option.addrCity }}, {{ option.addrState }}
                      </p>
                      <i
                        aria-hidden="true"
                        tabindex="1"
                        class="multiselect__tag-icon"
                        @click="
                          remove(option);
                          loadPage();
                        "
                      />
                    </div>
                  </template>
                </Multiselect>
              </div>
            </div>
          </div>
          <div class="searchResults">
            <div class="hits">Tasks ({{ totalFound }} Results)</div>
            <div class="activeFilters">
              <Tag
                :facilitiesList="activeFilters"
                @remove-tag="removeTag"
                :key="componentKey"
              />
            </div>
            <div class="resultsList">
              <o-table
                :data="tasks"
                backend-pagination
                paginated
                backend-sorting
                hoverable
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
                <!-- Due Date column -->
                <o-table-column
                  field="dueDate"
                  label="Due Date"
                  width="100"
                  sortable
                  #default="{ row }"
                >
                  {{ row?.dueDate || '' }}
                  <p class="subHead">
                    {{ formatDueFromNow(row?.dueDate) }}
                  </p>
                </o-table-column>

                <!-- Account Manager / Assigned To -->
                <o-table-column
                  field="salespersonName"
                  label="Account Manager"
                  subheading="Assigned To"
                  width="120"
                  sortable
                  #default="{ row }"
                >
                  {{ row?.salespersonName || '' }}
                  <p class="subHead">
                    {{ row?.assignedName || '' }}
                  </p>
                </o-table-column>

                <!-- Task Name / Facility -->
                <o-table-column
                  field="taskName"
                  label="Name"
                  subheading="Facility"
                  width="120"
                  sortable
                  #default="{ row }"
                >
                  {{ row?.taskName || '' }}
                  <p class="subHead">
                    {{ row?.facilityName || '' }}
                  </p>
                </o-table-column>

                <!-- Status -->
                <o-table-column
                  field="zctStatus"
                  label="Status"
                  width="120"
                  sortable
                  #default="{ row }"
                >
                  {{ row?.zctStatus || '' }}
                </o-table-column>

               <!-- Open button -->
              <o-table-column
                field="Open"
                label=""
                width="120"
                numeric
                #default="{ row }"
              >
                <div class="open-cell">
                  <button
                    v-if="row"
                    @click="openModal(row)"
                    class="action-btn"
                    title="Open Task"
                  >
                    <o-icon icon="menu" size="small"></o-icon>
                  </button>
                </div>
              </o-table-column>


                <!-- Empty state -->
                <template #empty>
                  <section class="section" v-if="!loading">
                    <div class="content has-text-grey has-text-centered">
                      <p>
                        <o-icon icon="alert-decagram" size="large"></o-icon>
                      </p>

                      <p
                        v-if="
                          !reportGroupName &&
                          !dateRangeEnd &&
                          !dateRangeStart &&
                          !taskNameFilter &&
                          !showCompletedTask &&
                          selectedFacilities.length == 0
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
    <!-- 🔹 Oruga modal wrapper -->
    <o-modal v-model:active="isTaskModalActive" has-modal-card>
      <TaskModal
        v-if="selectedTask"
        :Task="selectedTask"
        @close="isTaskModalActive = false"
      />
    </o-modal>
  </section>
</template>

<style scoped>
.subHead {
  color: rgba(163, 166, 180, 1);
  
}

a {
  color: black;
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

.search-wrapper {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  color: #b5b5b5;
  pointer-events: none;
  z-index: 1;
}

/* Remove .masterFilter and add this instead: */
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

.detailView {
  padding: 0 0 0 0;
}

.control {
  padding-bottom: 10px;
}

.filters {
  padding: 0 0 0 3px;
  margin: 0;
}
.filtersList {
  display: inline-block;
  background-color: #0e3069;
  color: white;
  padding: 2px 5px;
  font-family: sans-serif;
  font-size: 12px;
  border: 1px solid #aaa;
  border-radius: 4px;
  margin-top: 3px;
  margin-right: 5px;
  margin-bottom: 5px;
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

.calendar-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #b5b5b5;
  pointer-events: none;
  z-index: 1;
}

.date-control-group .o-datepicker {
  flex: 1;
}

.date-control-group :deep(.o-datepicker .o-input input) {
  padding-left: 2.5rem;
  border-radius: 4px 0 0 4px;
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

.archiveFilters {
  width: 100%;
  padding: 20px;
  border-bottom: 1px solid #f1f1f3;
}

.description {
  width: 100%;
  padding: 20px;
  border-bottom: 1px solid #f1f1f3;
  font-weight: 600;
  font-size: 1.1rem;
}

.facilityList {
  width: 100%;
  padding: 20px;
}

.facilityList label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #363636;
}

.filterBar {
  border-right: 1px solid #f1f1f3;
  min-width: 280px;
  background-color: #ffffff;   /* or just white */
}


.searchResults {
  padding: 20px;
  flex: 1;
}

.mainCard {
  display: flex;
  background-color: white;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2), 0 6px 20px 0 rgba(0, 0, 0, 0.19);
  border-radius: 6px;
  overflow: hidden;
}

.section {
  margin: 30px;
  padding: 0 0 0 0;
}

.mobile-filter-toggle {
  display: none;
}

/* Action button in table */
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
  margin-left: 0;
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


/* 1️⃣ First header row (Due Date, Account Manager, Name, Status) */
:deep(table.table thead tr:first-child > th > span) {
  font-weight: 600;      /* bold */
  font-size: 1.1rem;
  color: #363636;
}

/* 2️⃣ Second header row (Assigned To, Facility) */
:deep(table.table thead tr:nth-child(2) > th > span) {
  font-weight: 400;      /* normal */
  font-size: 0.9rem;
  color: #a3a6b4;
}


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

:deep(.o-datepicker .o-input input::placeholder) {
  color: #b5b5b5;
}

:deep(.o-datepicker .o-input input:focus) {
  border-color:  #002747;
  box-shadow: 0 0 0 0.125em rgba(15, 47, 105, 0.25);
  outline: none;
}

/* Primary button styling */
:deep(.o-button--variant-primary) {
  background-color:  #002747;
  border-color:  #002747;
  color: #ffffff;
}

:deep(.o-button--variant-primary:hover) {
  background-color: #0a1f47;
  border-color: #0a1f47;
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
  padding-right: 1rem;
  display: flex;
  justify-content: flex-end;   /* 👈 pushes button to the right edge */
  align-items: center;
}



:deep(.o-table__th:last-child) {
  text-align: right;
  padding-right: 1rem;
}


:deep(.o-table__tr--hoverable:hover) {
  background-color: #fafafa;
  cursor: pointer;
}

:deep(.o-table__tr) {
  transition: background-color 0.15s ease;
}

/* Sort arrows */
:deep(.o-table-th--sortable .o-icon) {
  color: #a3a6b4;
}

:deep(.o-table-th--sorted .o-icon) {
  color:  #002747;
}

/* === PAGINATION – Mimic Nuxt2 Look === */
:deep(.o-pagination) {
  margin-top: 1.5rem;
  justify-content: flex-start;       /* Align pagination items left like Nuxt2 */
}

/* Each pagination button (1,2,3,4, arrows) */
:deep(.o-pagination__link) {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 2.5rem;
  height: 2.5rem;
  padding: 0;                        /* Square buttons like Nuxt2 */
  border-radius: 4px;
  border: 1px solid #dbdbdb;
  background-color: #ffffff;
  color: #363636;
  font-size: 0.95rem;
  transition: background-color 0.15s, border-color 0.15s, transform 0.1s;
}

/* Hover effect for non-active page buttons */
:deep(.o-pagination__link:hover:not(.o-pagination__link--current):not(.o-pagination__link--disabled)) {
  background-color: #f5f5f5;
  border-color: #b5b5b5;
  transform: translateY(-1px);
}

/* Active page button – solid navy with white text */
:deep(.o-pagination__link--current) {
  background-color: #002747 !important;  /* Same blue as Nuxt2 */
  border-color: #002747 !important;
  color: #ffffff !important;
  font-weight: 600;
}

/* Previous/Next arrows – same as Nuxt2 style */
:deep(.o-pagination__link--previous),
:deep(.o-pagination__link--next) {
  border-radius: 4px;
}

/* Disabled arrow (e.g., "previous" on page 1) */
:deep(.o-pagination__link--disabled) {
  background-color: #f5f5f5;
  border-color: #e0e0e0;
  color: #b5b5b5;
  cursor: default;
  transform: none;
}

/* Move arrows after page numbers */
:deep(.o-pagination__list) {
  display: flex;
  justify-content: flex-start; /* Align all items to the left */
}

:deep(.o-pagination__item.is-prev) {
  order: 99; /* Push "previous" arrow after page numbers */
  margin-left: 5px;
}

:deep(.o-pagination__item.is-next) {
  order: 100; /* Push "next" arrow after page numbers */
  margin-left: 5px;
}

/* Checkbox styling */
:deep(.o-checkbox input[type='checkbox']:checked + .check) {
  background-color: #002747;
  border-color: #002747;
}

/* Input styling */
:deep(.o-input__wrapper input) {
  border-color: #dbdbdb;
  border-radius: 4px;
  box-shadow: inset 0 1px 2px rgba(10, 10, 10, 0.1);
}

:deep(.o-input__wrapper input::placeholder) {
  color: #b5b5b5;
}

:deep(.o-input__wrapper input:focus) {
  border-color:  #002747;
  box-shadow: 0 0 0 0.125em rgba(15, 47, 105, 0.25);
}

/* Active filters area */
.activeFilters {
  margin-bottom: 1rem;
}

/* Mobile responsive */
@media screen and (max-width: 768px) {
  .mobile-filter-toggle {
    display: block;
    width: 100%;
    padding: 1rem;
    background-color:  #002747;
    color: white;
    border: none;
    cursor: pointer;
    font-size: 1rem;
  }

  .filterButton {
    margin: 0;
    font-weight: 500;
  }

  .filterBar {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 80%;
    height: 100vh;
    z-index: 100;
    overflow-y: auto;
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
  }

  .filterBar.filter-menu-open {
    display: block;
  }

  .mainCard {
    flex-direction: column;
  }

 .titleBar {
  display: flex;
  flex-direction: column;   /* ⬅️ stack title then search */
  align-items: stretch;
  margin-bottom: 20px;
}

.title {
  flex: none;              /* no 65% anymore */
  font-size: 2rem;
  font-weight: 600;
  margin: 0 0 10px 0;      /* little gap below title */
}


  .search-wrapper {
    flex: none;
  }
}

/* Make the "Open" column content align to the far right */
:deep(.open-cell) {
  display: flex;
  justify-content: flex-end;  /* pushes hamburger to right */
  align-items: center;
}

/* Optional – make sure the last column’s cell has no extra centering */
:deep(.o-table__td:last-child) {
  padding-right: 1rem;
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}


</style>

<script>
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)

import Card from '~/components/Card'
import page from "~/layouts/default"
import Tag from '~/components/Tag'
import Multiselect from 'vue-multiselect'
import TaskModal from '~/components/taskModal'
import loader from '@/components/Loader.vue'

import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'

export default {
  name: 'tasks',
  layout: 'default',
  middleware:['protected', 'limited-view', 'new-password', 'nav-script'],

  // 🔹 NEW: bridge Pinia → this.user / this.facilities / this.ui / this.SET_UI
  setup() {
    useHead({
     title: "eCAP® | Tasks"
    })
    
    const appStore = useAppStore()
    const { user, facilities, ui } = storeToRefs(appStore)
    const { SET_UI } = appStore

    return {
      user,
      facilities,
      ui,
      SET_UI
    }
  },
  
  data(){
    return{
      componentKey: 0,
      loading: true,
      taskNameFilter: null,
      reportModules:[
          {
            reportTemplates: null,
          }
      ],
      reportGroupName: null,
      activeId: null,
      activeName: null,
      totalFound: 0,
      resultsPerPage: 10,
      currentPage: 1,
      showCompletedTask: false,
      tasks: [],
      facilitiesList: [],
      taskFoundCount: 0,
      dateRangeStart: null,
      dateRangeEnd: null,
      showFilterMenu: false,
      sortField: "dueDate",
      sortOrder: "ascend",

      selectedFacilities: [],
      reportGroupID: null,
      isLoading: true,

      isTaskModalActive: false,
      selectedTask: null
    }
  },

  head(){
    return{
      title: "eCAP® | Tasks"
    }
  },

  
  components: {
      Tag, Multiselect, TaskModal, loader
  },

  computed: {
   

    searchCritera(){
      var forceUpdate = this.componentKey

      if(!this.dateRangeStart && !this.dateRangeEnd){
        var filterDate = ''
      }
      else if (!this.dateRangeStart && this.dateRangeEnd){
        var filterDate = '...' + this.dateRangeEnd.toLocaleDateString() 
      }
      else if (this.dateRangeStart && !this.dateRangeEnd){
        var filterDate = this.dateRangeStart.toLocaleDateString() + '...'
      }
      else if (this.dateRangeStart && this.dateRangeEnd){
        var filterDate = this.dateRangeStart.toLocaleDateString() + '...' + this.dateRangeEnd.toLocaleDateString()
      } 

      // var filterFacilities = !this.selectedFacilities.length ? this.selectedFacilities : this.facilitiesList
      if(this.selectedFacilities.length || this.user.userType != "User"){
        var filterFacilities = this.selectedFacilities
      }else {
        var filterFacilities = this.facilitiesList 
      }

      var filterCompleted = this.showCompletedTask ? '' : '='
      var filterTaskName = this.taskNameFilter ? this.taskNameFilter : ''
      // var filterReportGroup = this.reportGroupID ? this.reportGroupID : ''
      var filterActiveID = this.activeId ? this.activeId : ''
      var i = 0;
      var request = {
          page: this.currentPage,
          limit: this.resultsPerPage,
          sortField: this.sortField,
          sortOrder: this.sortOrder,
          query: [],
      }
      do {
          let facilityID = filterFacilities.length ? filterFacilities[i].__kptID : ''
          let obj = { 
              '_kftCorporationID': this.user.corporationID,
              'isCompleted': filterCompleted, 
              '_kftFacilityID': facilityID, 
              'taskName': filterTaskName,
              'dueDate': filterDate,
              // 'zctReportModuleIDWeb': filterActiveID,
              // 'zctReportGroupIDWeb': filterReportGroup,
              'zctWebTaskState': '',
              'zctWebTaskRegion': '',
              'zcnWebIsFacilityActive': 1
          }
          request.query.push(obj)
          i++;
      }
      while (i < filterFacilities.length);

      return request
    },

    pageCount(){
      return Math.ceil(this.totalFound / this.resultsPerPage)
    },

    activeFilters(){
      var filters = [];
      var forceUpdate = this.componentKey

      //completed filter
      if (this.showCompletedTask) {
          var obj = {
              'name': 'Completed',
              'type' : 'isCompleted',
              'key' : 'isCompleted'
          }
          filters.push(obj)
      }

      //report modules filter
      // var groupName = this.reportGroupName ? ": " + this.reportGroupName : ''
      // if (this.activeId) {
      //     var obj = {
      //         'name' : this.activeName + groupName,
      //         'type' : 'reportModules',
      //         'key' : this.activeId
      //     }
      //     filters.push(obj)
      // }

      //location filters
      this.selectedFacilities.forEach((facility)=>{
        var obj = { 
                'name': facility.name,
                'type' : 'location',
                'key' : facility.__kptID
            }
            filters.push(obj)
      })

      //date range filter
      if(!this.dateRangeStart && !this.dateRangeEnd){
      var filterDate = ''
      }
      else if (!this.dateRangeStart && this.dateRangeEnd){
      var filterDate = 'Before ' + this.dateRangeEnd.toLocaleDateString() 
      }
      else if (this.dateRangeStart && !this.dateRangeEnd){
      var filterDate = 'After ' + this.dateRangeStart.toLocaleDateString()
      }
      else if (this.dateRangeStart && this.dateRangeEnd){
      var filterDate = 'Between ' + this.dateRangeStart.toLocaleDateString() + ' and ' + this.dateRangeEnd.toLocaleDateString()
      } 
      if (filterDate) {
          var obj = {
              'name' : filterDate,
              'type' : 'dateRange',
              'key' : 'dateRange'
          }
          filters.push(obj)
      }
      return filters
    },

    fireFilter() {
      return (this.ui?.regionFilter ?? '') + (this.ui?.stateFilter ?? '')
    },

    defaultSortOrder() {
    // Oruga wants 'asc' | 'desc' for the UI,
    // but we store 'ascend' | 'descend' for FileMaker.
    return this.sortOrder === 'descend' ? 'desc' : 'asc'
  }

  },

  props: [
    'id'
  ],

  mounted(){
    this.loadPageData()
    // this.loadPage(),
    // this.loadSubData()
  },

  watch: {
    showCompletedTask: function (){
      const newUI = { ...(this.ui || {}) }
      newUI.showCompletedTask = this.showCompletedTask
      this.SET_UI(newUI)
      this.loadPage()
    },
    
  facilities: {
      deep: true,
      immediate: true,
      handler (newList) {
        if (Array.isArray(newList) && newList.length > 0) {
          // when default.vue loads facilities into the store, refresh our filter list
          this.loadFacilities()
        }
      }
    },

    taskNameFilter(){
      this.currentPage = 1
      this.loadPage()
    },

    dateRangeStart(){
      this.currentPage = 1
      this.loadPage()
    },

    dateRangeEnd(){
      this.currentPage = 1
      this.loadPage()
    },

    activeId(){
      this.currentPage = 1
      this.loadPage()
    },

    fireFilter(){
      this.currentPage = 1
      this.loadPage()
      this.loadFacilities()
    }
  },

  methods: {
    

    formatDueFromNow(date) {
      if (!date) return ''
      return dayjs(date).fromNow()
    },

    loadPage: async function () {
    this.componentKey++
    this.loading = true

    const url = encodeURI("/api/tasks")
    let responseData = null // store server response so we can log later

    try {
      const data = await $fetch(url, { method: 'POST', body: this.searchCritera })
      responseData = data
      const raw = Array.isArray(data?.data) ? data.data : []
      this.totalFound = Number.isFinite(data?.foundCount) ? data.foundCount : 0


      // normalize to match the columns your <o-table> is rendering
      this.tasks = raw
        .filter(t => t && typeof t === "object")
        .map(t => ({
          dueDate:         t.dueDate || t.reportDueDate || t.dueDateTask || "",
          salespersonName: t.salespersonName || t.accountManagerName || "",
          assignedName:    t.assignedName || t.assignedTo || "",
          taskName:        t.taskName || t.task || t.name || "",
          facilityName:    t.facilityName || t.zctFacilityName || "",
          zctStatus:       t.zctStatus || t.status || "",
          isCompleted:     t.isCompleted || 0,
          // keep originals for modal
          ...t,
        }))
    } catch (err) {
      console.error("TASKS LOAD ERR:", err)
      this.tasks = []
      this.totalFound = 0
    }

    // safe logs (will NOT crash render)
    console.log("TASKS RESPONSE >>>", responseData)
    console.log("TASKS MAPPED   >>>", this.tasks)

    this.loading = false
  },



    async loadSubData() {
      // load facilities from user
      this.loadFacilities()

      // only call /api/corporation if we actually have a corporationID
      if (!this.user || !this.user.corporationID) {
        return
      }

      const url = encodeURI("/api/corporation")
      const data = await $fetch(url, {
        method: 'POST',
        body: { corporationID: this.user.corporationID }
      })
      // this.reportModules = data?.results?.reportModules || []
    },


    async loadFacilities () {
      const ui = this.ui || {}

      // 1) take facilities straight from Pinia store
      const allFacilities = Array.isArray(this.facilities) ? this.facilities : []
      console.log('TASKS – facilities from store:', allFacilities.length)

      const newArray = []

      allFacilities.forEach((currentFacility) => {
        const byRegion = ui.regionFilter && ui.regionFilter === currentFacility.addrRegion
        const byState  = ui.stateFilter  && ui.stateFilter  === currentFacility.addrState

        if (
          (!ui.regionFilter && !ui.stateFilter) ||
          (ui.regionFilter && !ui.stateFilter && byRegion) ||
          (!ui.regionFilter && ui.stateFilter && byState) ||
          (byRegion && byState)
        ) {
          newArray.push({ ...currentFacility, isFilteredBy: false })
        }
      })

      this.facilitiesList = newArray
      console.log('TASKS – facilities after filters:', this.facilitiesList.length)
    },


    boldText: function(param1, param2){
      if (param1 == param2) {
          return 'bold'
      }
      else{
          return ''
      }
    },

    changePage: function(page){
        this.currentPage = page;
        this.loadPage()
    },

    removeTag(facility){
      if (facility.type == 'isCompleted') {
        this.showCompletedTask = false
      }
      else if (facility.type == 'reportModules') {
        this.activeId = null            
        this.activeName = null  
        this.reportGroupID = null   
        this.reportGroupName = null
      }
      else if (facility.type == 'location') {
        let index = this.selectedFacilities.findIndex((currenFacility) => {
          return facility.__kptID == currenFacility.__kptID
        })
        this.selectedFacilities.splice(index,1)

        // var i = 0;
        // this.facilitiesList.forEach((currenFacility) => {
        //     if (facility.key == currenFacility.__kptID) {
        //         this.facilitiesList[i].isFilteredBy = false
        //     }
        //     i++
        // });
      }
      else if(facility.type == 'dateRange'){
        this.dateRangeStart = null  
        this.dateRangeEnd = null
      }

      this.componentKey++
      this.loadPage()
    },

    toggleMobileFilter(){
        this.showFilterMenu = !this.showFilterMenu
    },

    onSort(column, direction) {
      this.currentPage = 1

      // Oruga sometimes sends a string, sometimes the whole column object
      const fieldName =
        typeof column === 'string'
          ? column
          : column?.field || this.sortField || 'dueDate'

      const fmOrder = direction === 'asc' ? 'ascend' : 'descend'

      this.sortField = fieldName
      this.sortOrder = fmOrder

      this.loadPage()
    },


    customLabel ({ name, addrState, addrCity }) {
        return `${name}, ${addrState}, ${addrCity}`
      },

    openModal (task) {
      this.selectedTask = task
      this.isTaskModalActive = true
    },



    async loadPageData(){
      try{
        this.isLoading = true,
        await this.loadSubData()  // 1) load facilities (and corporation bits)
        await this.loadPage()     // 2) then load tasks with proper filters
        
      }
      catch(e){
        console.log(e)
      }
      finally{
        this.isLoading = false
      }
    }
  },
}
</script>
