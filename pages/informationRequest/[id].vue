//pages/informationRequest/[id].vue

<script setup lang="ts">
definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password'],
})

import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import loader from '@/components/Loader.vue'
import { useApi } from '~/composables/useApi'
import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'

useHead({ title: 'eCAP® | Information Request' })

const api = useApi()
const route = useRoute()

// user from Pinia (same as other Nuxt3 pages)
const appStore = useAppStore()
const { user } = storeToRefs(appStore)

// ----- state -----
const questionnaire = ref<any>({})
const isLoading = ref(true)
const isSubmitLoading = ref(false)

const id = computed(() => String(route.params.id || ''))

onMounted(() => {
  loadQuestionnaire()
})

// ----- functions -----
async function loadQuestionnaire () {
  try {
    isLoading.value = true

    const url = encodeURI('/api/questionnaires/' + id.value)
    const fmData: any = await api(url, { method: 'GET' })

    const fd = fmData?.response?.data?.[0]?.fieldData || {}
    console.log('fieldData:', fd)

    // 🔹 ENSURE we always have a record id for the project link
    if (!fd.zcnProjectRecordID && fd._kftProjectID) {
      fd.zcnProjectRecordID = fd._kftProjectID
    }

    // ---- safely parse zctWebQuestionLines like Nuxt2 ----
    let questions: any[] = []
    const raw = fd.zctWebQuestionLines

    try {
      if (typeof raw === 'string') {
        questions = JSON.parse(raw || '[]')
      } else if (Array.isArray(raw)) {
        questions = raw
      } else {
        questions = []
      }
    } catch (e) {
      console.error('Failed to parse zctWebQuestionLines', e)
      questions = []
    }

    fd.questions = questions
    questionnaire.value = fd
  } catch (e) {
    console.error('loadQuestionnaire error', e)
  } finally {
    isLoading.value = false
  }
}


async function postAnswer (answer: string, questionRecordID: string) {
  const url = encodeURI('/api/submitAnswer')
  const body = {
    recordId: questionRecordID,
    questionAnswer: { answer },
  }

  await api(url, {
    method: 'PATCH',   // same HTTP verb as Nuxt2
    body
  })
}

function questionnaireComplete (): boolean {
  let required = 0
  let answered = 0

  ;(questionnaire.value.questions || []).forEach((q: any) => {
    if (q.isRequired) {
      required++
      if (q.answer) answered++
    }
  })

  return required === answered
}

async function submit () {
  if (questionnaire.value.isSubmitted) {
    // same message as Nuxt2
    // @ts-ignore
    window?.$nuxt?.$buefy?.snackbar?.open?.({
      message: 'This questionnaire has already been submitted',
      type: 'is-danger',
    })
    return
  }

  if (!questionnaireComplete()) {
    // @ts-ignore
    window?.$nuxt?.$buefy?.snackbar?.open?.({
      message: 'Please complete all required fields.',
      type: 'is-danger',
    })
    return
  }

  try {
    isSubmitLoading.value = true

    const body = {
      questionnaireID: questionnaire.value.__kptID,
      userID: user.value?.id,
      fullName: `${user.value?.firstName} ${user.value?.lastName}`,
      projectID: questionnaire.value._kftProjectID,
      accountManagerUserID: user.value?.accountManagerUserID,
    }

    const resp: any = await api('/submitQuestionnaire', {
      method: 'POST',
      body
    })

    // Nuxt2 checks res.data.success; here resp *is* that object
    if (!resp?.success) {
      throw resp?.error
    }

    questionnaire.value.isSubmitted = 1

    // @ts-ignore
    window?.$nuxt?.$buefy?.snackbar?.open?.('Reponse Submitted')
  } catch (e: any) {
    console.error('submit error', e)
    // @ts-ignore
    window?.$nuxt?.$buefy?.snackbar?.open?.({
      message: String(e),
      type: 'is-danger',
    })
  } finally {
    isSubmitLoading.value = false
  }
}

function buttonColor (param: any) {
  return param ? 'grey' : ''
}
</script>


<template>
  <section>
    <transition name="fade" mode="out-in">
      <div v-if="!isLoading" class="detailView container">
        <p class="title">
          <NuxtLink :to="'/projectDetail/' + questionnaire._kftProjectID">
            Project #{{ questionnaire.zctWebProjectNumber }}
          </NuxtLink>
          >
          {{ questionnaire.zctQuestionnaireName }}
        </p>

        <div class="mainCard">
          <p class="subHead">
            Please note that your answers are automatically saved as you type them in.
          </p>
          <p class="subHead">
            Questions marked with a red asterisk are required.
          </p>

          <div
            class="questionTypes"
            v-for="question in questionnaire.questions"
            :key="question.__kptID"
          >
            <!-- Text - Multi Line -->
            <div
              v-if="question.type === 'Text - Multi Line'"
              class="questionType"
            >
              {{ question.text }}<span v-if="question.isRequired" class="requiredText"> *</span>
              <o-field>
                <o-input
                  type="textarea"
                   expanded
                  :required="!!question.isRequired"
                  v-model="question.answer"
                  @blur="postAnswer(question.answer, question.recordId)"
                  placeholder=""
                />
              </o-field>
            </div>

            <!-- Header -->
            <div v-else-if="question.type === 'Header'" class="questionType">
              <h1><strong>{{ question.text }}</strong></h1>
            </div>

            <!-- Radio - Yes No N/A -->
            <div
              v-else-if="question.type === 'Radio - Yes No N/A'"
              class="questionType"
            >
              <span class="yesnona">Yes</span>
              <span class="yesnona">No</span>
              <span class="yesnona">N/A</span>

              <div class="questions">
                <div class="field radios">
                  <o-field expanded>
                    <o-radio
                      v-model="question.answer"
                      :name="question.__kptID"
                      native-value="Yes"
                      @input="postAnswer(question.answer, question.recordId)"
                    />
                    <o-radio
                      v-model="question.answer"
                      :name="question.__kptID"
                      native-value="No"
                      @input="postAnswer(question.answer, question.recordId)"
                    />
                    <o-radio
                      v-model="question.answer"
                      :name="question.__kptID"
                      native-value="N/A"
                      @input="postAnswer(question.answer, question.recordId)"
                    />
                  </o-field>
                </div>
                <div class="radioQuestion">
                  <span v-if="question.isRequired" class="requiredText">* </span>
                  {{ question.text }}
                </div>
              </div>
            </div>

            <!-- Default text input -->
            <div v-else class="questionType">
              {{ question.text }}<span v-if="question.isRequired" class="requiredText"> *</span>
              <o-field>
                <o-input
                   expanded
                  :required="!!question.isRequired"
                  v-model="question.answer"
                  @blur="postAnswer(question.answer, question.recordId)"
                  placeholder=""
                />
              </o-field>
            </div>
          </div>

          <o-button
            type="is-info"
            class="updateAccount"
            :style="{ 'background-color': buttonColor(questionnaire.isSubmitted) }"
            @click="submit()"
          >
            Submit
          </o-button>

          <o-progress
            v-if="isSubmitLoading"
            class="progessBar"
            type="is-info"
            size="is-small"
          />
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

<style scoped>
.progessBar{ padding-top:5px; padding-bottom:5px }
.requiredText{ color:red }
.yesnona{ padding-right:20px }
.subHead{ color:rgba(163,166,180,1); font-size:smaller; padding-bottom:5px }
a{ color:#3B86FF; text-decoration-line:underline }
.questionType h1{ font-size:larger }
.questionType{ padding:5px 0 }
.stepBottomNavButton{ background-color: #002747; color:#fff }
.stepBottomNav{ padding:0 16px }
.yearInput{ max-width:185px }
.totalEmployeeCount{ padding-top:30px }
.employeeCount{ display:flex; justify-content:flex-start }
.employeeField{ max-width:185px; margin-right:10px; flex-basis:auto }
.stepSectionHeader{ font-size:large; padding-bottom:10px }
.stepTitleBar{ border-top:1px solid #F1F1F3; margin-left:-31px; margin-right:-31px; padding-bottom:20px }
.questions{ display:flex; justify-content:flex-start }
.radios{ flex-basis:auto; padding-right:10px; padding-top:3px }
.radioQuestion{ flex:1; font-size:small }
.healthQuestions{ font-size:small }
section{ margin:30px; padding:0 }
.mainCard{ padding:15px }
</style>
