<template>
  <form action="">
      <div class="modal-card" style="width: auto">
          <header class="modal-card-head">
<!-- N3FIX move to <script>:               <p class="modal-card-title">New Task</p> -->
          </header>
          <section class="modal-card-body">

            <div class="row">
              <div class="fieldSection">
                <o-field label="Due date">
                    <o-datepicker
                        v-model="task.calendarEventStart"
                        :show-week-number="true"
                        placeholder="Click to select..."
                        icon="calendar-today"
                        trap-focus>
                    </o-datepicker>
                </o-field>
              </div>            
            </div>

                        <div class="row">
              <div class="fieldSection">
                <o-field class="search-field" label="Task Name">
                  <o-input v-model="task.taskName"/>
                </o-field>
              </div>
              <!-- <div class="fieldSection">
                <p class="modalLabel">Status</p>
                {{task.zctStatus}}
              </div> -->
            </div>

            <div class="row">
              <div class="fieldSection">
                <o-field label="Facility">
                  <o-select v-if="user.regions" v-model="task._kftFacilityID" placeholder="Select a Facility" expanded>
                      <option v-for="(facility) in facilities" :value="facility.__kptID" :key="facility.__kptID">{{facility.name}}, {{facility.addrLine1}}</option>
                  </o-select>
                </o-field>
              </div>
            </div>


            <div class="row">
              <div class="fieldSection">
                <o-field label="Task Details">
                  <o-input type="textarea" v-model="task.taskDetail"/>
                </o-field>
              </div>
            </div>

            <o-progress v-if="isLoading" type="is-info" size="is-small"></o-progress>

          </section>
          <footer class="modal-card-foot">
            <div class="modalFooter">
              <div class="modalButtonsLeft modalFooterPart">
                <button class="button  modalFooterPart" :disabled="isLoading" type="button" @click="$parent.close()">Cancel</button>
                <button class="button  modalFooterPart" :disabled="isLoading" type="button" @click="submitTask()">Save</button>
              </div>
              <div>
                <button class="button deleteButton" :disabled="isLoading" v-if="Task.isEdit" type="button" @click="deleteTask()">Delete</button>
              </div>
            </div>
          </footer>
          
      </div>
  </form>
</template>

<script>
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/store/appStore'
import { useApi } from '~/composables/useApi'

export default {
  name: 'TaskModalNew',

  props: {
    Task: {
      type: Object,
      required: false
    }
  },

  setup () {
    const api = useApi()
    const appStore = useAppStore()
    const { user, facilities, ui } = storeToRefs(appStore)

    return { api, user, facilities, ui }
  },

  data () {
    return {
      task: {
        _kftFacilityID: null,
        taskName: null,
        zctStatus: null,
        taskDetail: null,
        calendarEventStart: null,
        isEdit: false
      },
      isLoading: false
    }
  },

  computed: {
    taskPayload () {
      return {
        corporationID: this.user.corporationID,
        facilityID: this.task._kftFacilityID,
        contactID: this.user.id,
        name: this.task.taskName,
        dueDate: this.task.calendarEventStart,
        description: this.task.taskDetail,
        accountManagerID: this.user.accountManagerUserID,
        isEdit: this.Task.isEdit,
        taskID: this.Task.__kptID
      }
    }
  },

  mounted () {
    if (this.Task && this.Task.isEdit) {
      this.loadData()
    }
  },

  methods: {
    async submitTask () {
      if (!this.task._kftFacilityID || !this.task.taskName || !this.task.taskDetail) {
        this.$buefy.snackbar.open({
          message: 'Please fill in all required fields.',
          type: 'is-danger'
        })
        return
      }

      this.isLoading = true

      try {
        const res = await this.api('/createTask', {
          method: 'POST',
          body: this.taskPayload,
          server: false
        })

        if (res?.success === false) throw (res?.error || 'Create task failed')

        this.$parent.close()
        this.$emit('loadPage', true)

        const dialog = this.Task.isEdit ? 'Task Updated' : 'Task Created'
        this.$buefy.snackbar.open(dialog)
      } catch (e) {
        console.log(e)
        this.$buefy.snackbar.open({
          message: e,
          type: 'is-danger'
        })
      } finally {
        this.isLoading = false
      }
    },

    async deleteTask () {
      this.isLoading = true

      try {
        const res = await this.api('/deleteTask', {
          method: 'POST',
          body: { taskID: this.Task.__kptID, corporationID: this.user.corporationID },
          server: false
        })

        if (res?.success === false) throw (res?.error || 'Delete task failed')

        this.$parent.close()
        this.$emit('loadPage', true)
        this.$buefy.snackbar.open('Task Deleted')
      } catch (e) {
        console.log(e)
        this.$buefy.snackbar.open({
          message: e,
          type: 'is-danger'
        })
      } finally {
        this.isLoading = false
      }
    },

    loadData () {
      this.task._kftFacilityID = this.Task._kftFacilityID
      this.task.taskName = this.Task.taskName
      this.task.zctStatus = this.Task.zctStatus
      this.task.taskDetail = this.Task.taskDetail
      const newDate = new Date(this.Task.dueDate + ' 00:00:00')
      this.task.calendarEventStart = newDate
      this.task.isEdit = this.Task.isEdit
    }
  }
}
</script>


<style scoped>
.deleteButton{
  color: red;
}

.modalButtonsLeft{
  display: flex;
  justify-content: flex-start;
}

.modalButtonsRight{
  flex: 1;
  justify-content: flex-end;
}

.modalFooter{
  width: 100%;
  display: flex;
  justify-content: space-between;
}

.modalFooterPart{
  flex: 0.25;
}

.modal-card-head{
  background-color:  #002747;
}

.modal-card-title{
  color: white;
}

.row{
  display: flex;
}

.modal-card-body{
  min-width: 600px;
  min-height: 500px;
}

.fieldSection{
  padding-bottom: 15px;
  flex: 1;
}

.modalLabel{
  color: rgba(163,166,180,1);
  font-size: smaller;
}

</style>




