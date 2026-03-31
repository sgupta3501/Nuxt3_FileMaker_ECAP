//pages/projectDetail/[id].vue

<template>

  <section>

    <transition name="fade" mode="out-in">

      <div v-if="!isLoading" class="detailView container">

        <p class="title">Project #{{ project.projectNumber }} - {{ project.name }}</p>



        <!-- TASKS BOX -->

        <div class="projectTasks">

          Tasks

          <div class="projectRequiredTasks">

            <!-- Questionnaires -->

            <div

              class="grid-item"

              v-for="q in questionnaires"

              :key="q.__kptID"

            >

              <div class="expirationIcon">

                <o-icon

                  :class="iconColor(q.zctWebQuestionnaireStatus)"

                  :icon="iconType(q.zctWebQuestionnaireStatus)"

                  type="is-info"

                  size="large"

                />

              </div>

              <NuxtLink :to="'/informationRequest/' + q.recordId">

                <a class="projectHyperLink">

                  <u>{{ q.zctQuestionnaireName }}</u>

                </a>

              </NuxtLink>

              <p>{{ q.zctWebQuestionnaireStatus }}</p>

            </div>



            <!-- Required documents -->
            <div class="grid-item">
              <div class="expirationIcon">
                <o-icon
                  :class="iconColor(project.zctWebRequiredDocumentsStatus)"
                  :icon="iconType(project.zctWebRequiredDocumentsStatus)"
                  type="is-danger"
                  size="large"
                />
              </div>

              <!-- use the numeric recordId for uploads, like Nuxt2 -->
              <NuxtLink
                :to="'/uploads/' + project.recordId"
                class="projectHyperLink"
              >
                <u>Upload Required Documents</u>
              </NuxtLink>

              <p>{{ project.zctWebRequiredDocumentText }}</p>
            </div>




          </div> <!-- ✅ close projectRequiredTasks -->

        </div>   <!-- ✅ close projectTasks -->



        <!-- MAIN CARD -->

        <div class="projectsCard">

          <!-- TIMELINE -->

          <div class="requirements">

            <div class="mainTitle">

              Timeline

              <p class="subHead">

                Please note that most audits take 60-70 days to complete.

              </p>

            </div>

            <div class="projectsMainBody">

              <div class="projectsLeft">

                <div

                  v-for="milestone in project.milestones"

                  :key="milestone.name"

                  class="projectSubDetailLeft"

                  :style="'top: ' + milestone.percent + '%;'"

                >

                  <p>{{ milestone.name }}</p>

                  <p class="subHead">{{ milestone.displayText }}</p>

                </div>

              </div>



              <div class="lineCont">

                <div

                  class="line"

                  :style="{

                    background:

                      'linear-gradient(to bottom,  #4AD991 '

                      + (project.zcnWebCompletionPercent || 0)

                      + '% , #4AD991 0%, #E5E5E5 0% )'

                  }"

                >

                  <div

                    v-for="milestone in project.milestones"

                    :key="milestone.name + '-circle'"

                    :class="circleColor(milestone.status)"

                    :style="'top: ' + milestone.percent + '%;'"

                  ></div>

                </div>

              </div>



              <div class="projectsRight">

                <div

                  v-for="milestone in project.milestones"

                  :key="milestone.name + '-right'"

                  class="projectSubDetailRight"

                  :style="'top: ' + milestone.percent + '%;'"

                >

                  <p v-if="milestone.status === 'Complete'">

                    {{ milestone.completedText }}

                  </p>

                  <p

                    v-if="milestone.status === 'Complete'"

                    class="subHead"

                  >

                    {{ milestone.status }}

                  </p>

                </div>

              </div>

            </div>

          </div>



          <!-- PROJECT TEAM -->

          <div class="uploads">

            <div class="projectTeamTitle">

              Project Team

            </div>

            <div class="projectTeam">

              <div

                v-for="member in members"

                :key="member.name"

                class="individual"

              >

                <div class="headshot">

                  <img

                    v-if="member.zctWebPhotoFileName"

                    class="pictureHeadshot"

                    :src="'https://ecapsolution.com/users/' + member.zctWebPhotoFileName"

                  >

                </div>

                <div class="individualTitle">

                  <p>{{ member.name }}</p>

                  <p class="miniSubHead">{{ member.zctWebTitle }}</p>

                  <p class="miniSubHead">

                    <a :href="'mailto:' + member.zctWebEmail">

                      {{ member.zctWebEmail }}

                    </a>

                  </p>

                </div>

              </div>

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

  </section>

</template>



<script setup lang="ts">

import { ref, onMounted } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { storeToRefs } from 'pinia'

import { useAppStore } from '@/store/appStore'

import loader from '@/components/Loader.vue'



definePageMeta({

  middleware: ['protected', 'limited-view', 'new-password'],

})



const route = useRoute()

const router = useRouter()



const appStore = useAppStore()

const { user } = storeToRefs(appStore)



// ---------- state ----------

const isLoading = ref(true)

const project = ref<any>({})

const members = ref<any[]>([])

const questionnaires = ref<any[]>([])



useHead(() => ({

  title: project.value?.projectNumber

    ? `eCAP® | Project ${project.value.projectNumber}`

    : 'eCAP® | Project',

}))



// ---------- helpers ----------

function safeParseJSON(str: string) {

  try {

    return JSON.parse(str)

  } catch {

    return []

  }

}



function circleColor(status: string) {

  if (status === 'Complete') return 'circleGreen'

  if (status === 'Audit') return 'circleYellow'

  if (status === 'Overdue') return 'circleRed'

  return 'circle'

}



function iconType(status: string) {

  if (status === 'Complete') return 'check-circle'

  if (status === 'Incomplete') return 'help-circle'

  return 'alert-circle'

}



function iconColor(status: string) {

  if (status === 'Complete') return 'greenIcon'

  if (status === 'Incomplete') return 'yellowIcon'

  return 'redIcon'

}



// ---------- data loaders ----------

async function loadProject() {

  const id = route.params.id as string

  const resp = await $fetch<{ data: any }>(`/api/projects/${id}`)

  const p = resp?.data || {}



  p.milestones = p.zctWebMileStones

    ? safeParseJSON(p.zctWebMileStones)

    : []



  project.value = p



  const corpId = (user.value as any)?.corporationID

  if (corpId && project.value._kftCorporationID !== corpId) {

    // same logic as Nuxt2 (but using a simple alert instead of Buefy)

    alert('You cannot view this page.')

    router.push('/projectList') // adjust if your path is different

    throw new Error('Forbidden project for this user')

  }

}



async function loadProjectMembers() {

  if (!project.value.__kptID) return



  const body = {

    query: [

      { _kftProjectID: project.value.__kptID },

    ],

  }



  const resp = await $fetch<{ data: any[] }>('/api/projectMembers', {

    method: 'POST',

    body,

  })



  members.value = resp?.data || []

}



async function loadQuestionnaires() {

  if (!project.value.__kptID) return



  const body = {

    query: [

      { _kftProjectID: project.value.__kptID },

    ],

  }



  const resp = await $fetch<{ data: any[] }>('/api/questionnaires', {

    method: 'POST',

    body,

  })



  const rows = resp?.data || []

  questionnaires.value = rows.map((q: any) => ({

    ...q,

    questions: q.zctWebQuestionLines

      ? safeParseJSON(q.zctWebQuestionLines)

      : [],

  }))

}



async function loadPageData() {

  try {

    isLoading.value = true

    await loadProject()

    await loadProjectMembers()

    await loadQuestionnaires()

  } catch (e) {

    console.error('[ProjectDetail] loadPageData error', e)

  } finally {

    isLoading.value = false

  }

}



onMounted(() => {

  loadPageData()

})

</script>



<!-- keep your existing styles exactly the same -->

<style scoped>

/* (same CSS you pasted – unchanged) */

a{

  color:#3B86FF;

  text-decoration-line: underline;

}



.projectTeam{

  padding: 10px;

}



.individual{

  display: flex;

  max-height: 75px;

  padding-bottom: 10px;

}



.pictureHeadshot{

  width: 100%;

  height: auto;

}



.headshot{

  position: relative;

  width: 50px;

  height: 50px;

  overflow: hidden;

  border-radius: 75px;

  margin-right: 10px;

  flex: 0 50px;

}



.individualTitle{

  flex: 1;

}



.projectSubDetailLeft{

  text-align: right;

  position: absolute;

  right: 0%;

}



.projectSubDetailRight{

  text-align: left;

  position: absolute;

  left: 0%;

}



.projectsMainBody{

  height: 100%;

  width: 100%;

  display: flex;

}



.projectsLeft{

  height: 80%;

  flex: 1;

  margin: auto;

  position: relative;

}



.projectsRight{

  height: 80%;

  flex: 1;

  margin: auto;

  position: relative;

}



.miniSubHead{

  color: rgba(163,166,180,1);

  font-size: x-small;

}



.subHead{

  color: rgba(163,166,180,1);

  font-size: smaller;

}



.circleGreen {

  background: #fff;

  height: 25px;

  width: 25px;

  text-align: center;

  transform:rotate(45deg);

  border: 4px solid #4AD991;

  background: #B5FCD8;

  position: absolute;

  left: -9px;

  border-radius: 3px;  

}



.circleYellow {

  background: #fff;

  height: 25px;

  width: 25px;

  text-align: center;

  transform:rotate(45deg);

  border: 4px solid #FFCA83;

  background: #fff;

  position: absolute;

  left: -9px;

  border-radius: 3px;  

}



.circleRed {

  background: #fff;

  height: 25px;

  width: 25px;

  text-align: center;

  transform:rotate(45deg);

  border: 4px solid #FF7285;

  background: #fff;

  position: absolute;

  left: -9px;

  border-radius: 3px;  

}



.circle {

  background: #fff;

  height: 25px;

  width: 25px;

  text-align: center;

  transform:rotate(45deg);

  border: 4px solid #E5E5E5;

  background: #fff;

  position: absolute;

  left: -9px;

  border-radius: 3px;  

}



.lineCont {

  height: 100%;

  width: 100%;

  margin: auto;

  flex: 0 10%;

}



.line {

  width: 6px;

  height: 80%;

  background: #E5E5E5;

  border-radius: 5px;

  margin: auto;

  top: 9.5%;

  position: relative;

}



.projectHyperlink{

  padding-top: 5px;

}



.projectRequiredTasks{

  display: grid;

  grid-template-columns: auto auto auto;

}



.grid-item{

  padding-top: 10px;

  padding-bottom: 10px;

}



.attorneyClientPrivilege{

  flex: 1;

  padding-top: 10px;

}



.redIcon{

  background: #ffc0c0;

  padding: 20px;

  border-radius: 50%;

  float: left;

  margin: 5px;

}



.greenIcon{

  background: #B5FCD8;

  padding: 20px;

  border-radius: 50%;

  float: left;

  margin: 5px;

}



.yellowIcon{

  background: #FFF4E5;

  padding: 20px;

  border-radius: 50%;

  float: left;

  margin: 5px;

}



.projectTasks{

  display: block;

  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));

  background-color: white;

  padding: 10px 10px 10px 20px;

  margin-bottom: 30px;

}



.nuxt-link-active{

  background-color:burlywood;

}



.detailView{

    padding: 0 0 0 0;

}



section{

    margin: 30px;

    padding: 0 0 0 0;

}



.projectsCard{

  background-color: white;

  filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.039));

  min-height: 800px;

  display: flex;

}



.requirements{

  border-right: 1px solid #F1F1F3;

  flex: 0 0 75%;

  padding: 15px;

}



.uploads{

  flex: 1;

}



.projectTeamTitle{

  padding: 15px;

  border-bottom: 1px solid #F1F1F3;

}



.uploadList{

  padding: 15px;

}



button{

  width: 100%;

}

</style>

