<template>
  <div>
    <div class="modal-card" style="width: auto">
      <header class="modal-card-head">
        <p class="modal-card-title">Task Details</p>
      </header>

      <section class="modal-card-body">
        <div class="row">
          <div class="fieldSection">
            <p class="modalLabel">Task Name</p>
            {{ Task.taskName }}
          </div>
          <div class="fieldSection">
            <p class="modalLabel">Status</p>
            {{ Task.zctStatus }}
          </div>
        </div>

        <div class="row">
          <div class="fieldSection">
            <p class="modalLabel">Facility</p>
            {{ Task.facilityName }}
          </div>

          <div class="fieldSection">
            <p class="modalLabel">Account Manager</p>
            {{ Task.salespersonName }}
          </div>
        </div>

        <div class="row">
          <div class="fieldSection">
            <p class="modalLabel">Address</p>
            <p v-html="Task.zctWebFacilityAddress"></p>
          </div>
        </div>

        <div class="row">
          <div class="fieldSection">
            <p class="modalLabel">Start Date</p>
            {{ Task.calendarEventStart }}
          </div>

          <div class="fieldSection">
            <p class="modalLabel">Report Due Date</p>
            {{ Task.formattedReportDate }}
          </div>

          <div class="fieldSection">
            <p class="modalLabel">Regulatory Due Date</p>
            {{ Task.calendarEventEnd }}
          </div>
        </div>
      </section>

      <footer class="modal-card-foot">
        <button class="button" type="button" @click="handleClose">
          Close
        </button>
      </footer>
    </div>
  </div>  <!-- Single root element here -->
</template>

<script>
export default {
  name: 'TaskModal',
  props: {
    Task: {
      type: Object,
      required: true
    }
  },
  methods: {
    handleClose () {
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
.modal-card-head {
  background-color:  #002747;
}
.modal-card-title {
  color: white;
}
.row {
  display: flex;
}
.modal-card-body {
  min-width: 600px;
}
.fieldSection {
  padding-bottom: 15px;
  flex: 1;
}
.modalLabel {
  color: rgba(163,166,180,1);
  font-size: smaller;
}
</style>
