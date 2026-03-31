<template>
  <div class="timelineCard">
    <div class="timelineTitle">
      Project #{{ project.projectNumber }} - {{ project.name }}
    </div>

    <div id="lineCont">
      <div
        id="line"
        :style="{
          background:
            'linear-gradient(to right,  #4AD991 ' +
            project.zcnWebCompletionPercent +
            '%, #4AD991 0%, #E5E5E5 0% )'
        }"
      >
        <o-tooltip
          v-for="milestone in project.milestones"
          :key="milestone.name"
          :label="milestone.dueDate"
          position="bottom"
          :style="'left: ' + milestone.percent + '%;'"
        >
          <div :class="circleColor(milestone.status)"></div>
        </o-tooltip>
      </div>
    </div>

    <div class="showMore">
    <NuxtLink :to="`/projectDetail/${project.__kptID}`">
      Show More
    </NuxtLink>
  </div>
  </div>
</template>


<style scoped>

a{
  color:#3B86FF;
  text-decoration-line: underline;
}

.showMore{
  padding-top: 20px;
  text-align: right;
  font-size: small;
}

* {
  box-sizing: border-box;
}

.timelineTitle{
  padding-bottom: 10px
}

.timelineCard {
  height: 125px;
  margin: 10px;
  padding: 0;
  font-family: Arial;
  overflow: hidden;
}

#lineCont {
  width: 100%;
  height: 20%;
}

#line {
  height: 6px;
  width: 90%;
  /* background: #E5E5E5; */
  border-radius: 5px;
  margin: auto;
  top: 50%;
  transform: translateY(-50%);
  position: relative;
}


#span {
  display: none;
  width: 70%;
  margin: auto;
  margin-top: 25%;
  text-align: center;
  color: white;
}

/* .circle {
  width: 20px;
  height: 20px;
  background: #e97162;
  border-radius: 15px;
  position: absolute;
  top: -7px;
  border: 3px solid white;
  cursor: pointer;
} */


.circle {
  top: -27px;
  background: #fff;
  height: 25px;
  width: 25px;
  text-align: center;
  transform:rotate(45deg);
  border: 4px solid #E5E5E5;
  background: white;
  position: absolute;
  left: -15px;
  border-radius: 3px;
}

.circleRed {
  top: -27px;
  background: #fff;
  height: 25px;
  width: 25px;
  text-align: center;
  transform:rotate(45deg);
  border: 4px solid #FF7285;
  background: white;
  position: absolute;
  left: -15px;
  border-radius: 3px;
}

.circleGreen {
  top: -27px;
  background: #fff;
  height: 25px;
  width: 25px;
  text-align: center;
  transform:rotate(45deg);
  border: 4px solid #4AD991;
  background: #B5FCD8;
  position: absolute;
  left: -15px;
  border-radius: 3px;  
}

.circleYellow {
  top: -27px;
  background: #fff;
  height: 25px;
  width: 25px;
  text-align: center;
  transform:rotate(45deg);
  border: 4px solid #FFCA83;
  background: white;
  position: absolute;
  border-radius: 3px;  
  left: -15px;
}

</style>

<script>
export default {
  props: {
    project: {
      type: Object,
      required: true
    },
  },

  data(){
    return {
      sliderPercent: '10%',
    }
  },

  methods: {
    emit(facility){
        this.$emit('remove-tag', facility)
    },

    circleColor(status){
      if(status == 'Complete'){
        return 'circleGreen'
      }
      else if( status == 'Audit'){
        return 'circleYellow'
      }
      else if( status == 'Overdue'){
        return 'circleRed'
      }
      else{
        return 'circle'
      }
    }
  }

}
</script>




