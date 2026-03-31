<!-- pages/uploads/[[projectid]].vue -->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import loader from '@/components/Loader.vue'
import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'
import { useOruga } from '@oruga-ui/oruga-next'

definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password', 'nav-script'],
})

const route = useRoute()
const appStore = useAppStore()
const { user } = storeToRefs(appStore)
const oruga = useOruga()

const isLoading = ref(true)
const project = ref<any>({})
const uploading = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

type UploadItem = {
  id: string
  name: string
  size: number
  status: 'added' | 'uploading' | 'success' | 'error'
  progress: number
  recordId?: string
  error?: string
}
const files = ref<UploadItem[]>([])

const projectID = computed(() => {
  const p = route.params.projectid
  return p ? String(p) : null
})

useHead(() => ({ title: 'eCAP® | Upload' }))

/** Nuxt2-style snackbar: dark bar + OK on right */
function showSnackbar(message: string, variant: 'success' | 'danger' = 'danger') {
  try {
    // @ts-ignore
    oruga.notification.closeAll?.()
  } catch {}

  oruga.notification.open({
    message,
    variant,
    position: 'top',
    duration: 3200,
    closable: false,
    hasIcon: false,     // ✅ prevents weird icon rendering
    actionText: 'OK',
    // @ts-ignore
    onAction: (_evt: any, close: () => void) => close?.(),
  })
}

onMounted(async () => {
  try {
    if (projectID.value) await loadProject()
  } finally {
    isLoading.value = false
  }
})

async function loadProject() {
  try {
    isLoading.value = true
    const resp: any = await $fetch(`/api/projects/${projectID.value}`, { method: 'GET' })
    const fd = resp?.data || {}
    project.value = fd
    project.value.requiredDocs = fd.zctWebRequiredDocuments ? JSON.parse(fd.zctWebRequiredDocuments) : []
  } catch (e) {
    console.error('loadProject error:', e)
    showSnackbar('Failed to load project', 'danger')
  } finally {
    isLoading.value = false
  }
}

function openPicker() {
  fileInputRef.value?.click()
}

function onPick(e: Event) {
  const input = e.target as HTMLInputElement
  const picked = Array.from(input.files || [])
  if (!picked.length) return
  void addAndUpload(picked)
  input.value = ''
}

function onDrop(e: DragEvent) {
  const dropped = Array.from(e.dataTransfer?.files || [])
  if (!dropped.length) return
  void addAndUpload(dropped)
}

function removeFile(index: number) {
  files.value.splice(index, 1)
}

function progressColor(status: UploadItem['status']) {
  if (status === 'added') return '#ffdd57'
  if (status === 'success') return '#4AD991'
  if (status === 'error') return '#ff3860'
  return '#3B86FF'
}

function uploadWithProgress(file: File, onProgress: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    form.append('file', file)

    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/upload')

    xhr.upload.onprogress = (evt) => {
      if (!evt.lengthComputable) return
      onProgress(Math.round((evt.loaded / evt.total) * 100))
    }

    xhr.onerror = () => reject(new Error('Network error uploading file'))

    xhr.onload = () => {
      try {
        if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(`Upload failed (${xhr.status})`))
        const json = JSON.parse(xhr.responseText || '{}')
        const recordId = json?.recordId
        if (!recordId) return reject(new Error('Upload response missing recordId'))
        resolve(String(recordId))
      } catch (err: any) {
        reject(new Error(err?.message || 'Invalid upload response'))
      }
    }

    xhr.send(form)
  })
}

async function addAndUpload(fileList: File[]) {
  uploading.value = true
  try {
    for (const file of fileList) {
      const item: UploadItem = {
        id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
        name: file.name,
        size: file.size,
        status: 'added',
        progress: 0,
      }
      files.value.push(item)

      await new Promise((r) => setTimeout(r, 50))

      item.status = 'uploading'
      item.progress = 3

      try {
        const recordId = await uploadWithProgress(file, (pct) => {
          item.progress = Math.max(3, pct)
        })
        item.recordId = recordId
        item.status = 'success'
        item.progress = 100
      } catch (err: any) {
        item.status = 'error'
        item.error = err?.message || String(err)
        item.progress = 100
      }
    }
  } catch (e) {
    console.error('addAndUpload error:', e)
    showSnackbar('Upload failed', 'danger')
  } finally {
    uploading.value = false
  }
}

/**
 * ✅ KEY FIX:
 * Button stays clickable (no disabled icon).
 * We show the snackbar message on click (Nuxt2 behavior).
 */
async function sendFiles() {
  if (!files.value.length) {
    showSnackbar('There are no documents to send', 'danger')
    return
  }

  if (files.value.some((f) => f.status !== 'success')) {
    showSnackbar('Not all of your documents have successfully processed', 'danger')
    return
  }

  const documentRecordIds = files.value.map((f) => f.recordId).filter(Boolean) as string[]

  const postData = {
    documentRecordIds,
    corporationID: user.value?.corporationID,
    facilityID: project.value?._kftFacilityID,
    projectID: project.value?.__kptID,
    contactName: `${user.value?.firstName || ''} ${user.value?.lastName || ''}`.trim(),
    corporationName: user.value?.corporationName,
  }

  try {
    const res: any = await $fetch('/api/updateDocs', { method: 'POST', body: postData })
    if (!res?.success) throw new Error(res?.error || 'FileMaker script failed')

    files.value = []
    showSnackbar('Document(s) sent', 'success')
  } catch (e: any) {
    console.error('sendFiles error:', e)
    showSnackbar(e?.message || 'Failed to send documents', 'danger')
  }
}

async function completeDocument(isComplete: boolean, requestRecordID: string) {
  try {
    const body = { recordId: requestRecordID, completionStatus: { isCompleted: isComplete ? 1 : '' } }
    await $fetch('/api/completeDocRequest', { method: 'PATCH', body })
  } catch (e) {
    console.error('completeDocument error:', e)
    showSnackbar('Failed to update required document', 'danger')
  }
}
</script>

<template>
  <section>
    <transition name="fade" mode="out-in">
      <div v-if="!isLoading" class="detailView container">
        <p class="title">
          <span v-if="projectID">
            <NuxtLink :to="'/projectDetail/' + projectID">Project #{{ projectID }}</NuxtLink>
            >
          </span>
          Upload Documents
        </p>

        <div class="mainCard">
          <div class="requirements">
            <div class="mainTitle">Required Documents</div>

            <p class="basicInstructions" v-if="!projectID">
              Using the right hand panel, please add the documents you would like us to have access to.
              After adding the documents, make sure to hit the "Send Documents" button to ensure we receive them.
            </p>
            <br v-if="!projectID" />
            <p class="basicInstructions" v-if="!projectID">Thank you.</p>

            <div v-for="type in project.requiredDocs" :key="type.type">
              <div class="requiredHeader">
                <h1>{{ type.type }}</h1>
                <p class="subHead">Check off when Completed</p>
              </div>

              <ul class="requirementsList">
                <li class="requirementsListItem" v-for="doc in type.docs" :key="doc.name">
                  <div class="field">
                    <o-checkbox
                      v-model="doc.isComplete"
                      size="is-small"
                      @input="completeDocument(doc.isComplete, doc.recordID)"
                    >
                      {{ doc.name }}
                    </o-checkbox>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div class="uploads">
            <div class="uploadTitle">
              Upload New
              <p class="subHead">
                After uploading your documents, confirm them and press the 'send documents' button below.
              </p>
              <br />
              <p class="subHead">Accepted file types: .pdf, .doc, .docx, .xls, .xlsx</p>
            </div>

            <div class="uploadList">
              <div class="uploader-action" @dragover.prevent @drop.prevent="onDrop">
                <div class="dz-message">
                  Drag and Drop file here or <a @click.prevent="openPicker">browse.</a>
                </div>

                <input
                  ref="fileInputRef"
                  type="file"
                  multiple
                  class="hiddenFileInput"
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                  @change="onPick"
                />
              </div>

              <div class="uploader-files" v-if="files.length">
                <div class="uploader-file" v-for="(file, index) in files" :key="file.id">
                  <div class="file-details">
                    <div class="file-name">{{ file.name }}</div>

                    <div class="file-progress" :style="{ backgroundColor: progressColor(file.status) }">
                      <span class="progress-indicator" :style="{ width: file.progress + '%' }"></span>
                    </div>

                    <div class="file-meta">
                      {{ file.status }}
                      <span class="is-pulled-right">
                        <button class="clearButton" @click="removeFile(index)" aria-label="Remove file">✕</button>
                      </span>
                    </div>

                    <div v-if="file.status === 'error' && file.error" class="file-error">
                      {{ file.error }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- ✅ IMPORTANT: do NOT use disabled based on files status -->
              <!-- only disable while uploading (optional). If you want ALWAYS clickable, remove :disabled entirely -->
              <o-button type="is-info" class="is-pulled-right sendBtn" @click="sendFiles">

                Send Documents
              </o-button>
            </div>
          </div>
        </div>
      </div>

      <loader v-else :color="'#002747'" :borderWidth="5" :duration="1.5" :size="25" :background="''" />
    </transition>
  </section>
</template>

<style scoped>
.basicInstructions { color: rgba(163, 166, 180, 1); }

.clearButton { border: none; background: none; cursor: pointer; font-size: 14px; color: #ff3860; }
.clearButton:focus { outline: none; }

.file-meta { font-size: x-small; }
.file-name { border-width: 0; font-size: small; padding: 3px 0; }

.uploader-files { padding-bottom: 10px; }

.file-progress { height: 3px; border-radius: 5px; overflow: hidden; }
.progress-indicator { display: block; height: 100%; background-color: rgba(255, 255, 255, 0.55); }

a { color: #3B86FF; text-decoration-line: underline; cursor: pointer; }

.uploader-action {
  padding: 10px;
  height: 100px;
  background-color: #F5F6FA;
  margin-bottom: 10px;
  border-radius: 5px;
  border-style: dashed;
  border-color: #DEDEDE;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hiddenFileInput { display: none; }

.requirementsListItem {
  padding-top: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #F1F1F3;
  padding-left: 5px;
}

.requiredHeader { min-height: 50px; background-color: #F5F6FA; padding: 10px; }
.subHead { color: rgba(163, 166, 180, 1); font-size: smaller; }

.detailView { padding: 0; }
section { margin: 30px; padding: 0; }

.mainCard {
  background-color: white;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2), 0 6px 20px rgba(0,0,0,0.19);
  display: flex;
}

.mainTitle { padding-bottom: 10px; }
.requirements { border-right: 1px solid #F1F1F3; flex: 0 0 75%; padding: 15px; }
.uploads { flex: 1; }

.uploadTitle { padding: 15px; border-bottom: 1px solid #F1F1F3; }
.uploadList { padding: 15px; }

.sendBtn {
  width: 100%;
  margin-top: 10px;
  background-color: #3B86FF;
  border-color: #3B86FF;
  color: white;
}

.sendBtn[disabled] {
  background-color: #cbd5e1;
  border-color: #cbd5e1;
  cursor: not-allowed;
}

.file-error { color: #ff3860; font-size: 12px; margin-top: 6px; }

/* Oruga notification -> Nuxt2 snackbar look */
:deep(.o-notification) {
  border-radius: 0 !important;
  box-shadow: none !important;
  font-size: 14px;
  padding: 12px 16px;
}
:deep(.o-notification--danger),
:deep(.o-notification--success) {
  background: #2f2f2f !important;
  color: #fff !important;
}
:deep(.o-notification__action) {
  color: #4AD991 !important;
  font-weight: 600;
}
</style>
