<!-- pages/contactUs.vue -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/store/appStore'
import { useOruga } from '@oruga-ui/oruga-next'

definePageMeta({
  middleware: ['protected', 'limited-view', 'new-password', 'nav-script'],
})

useHead(() => ({ title: 'eCAP® | Contact Us' }))

const oruga = useOruga()
const appStore = useAppStore()
const { user } = storeToRefs(appStore)

const type = ref('')
const description = ref('')
const isLoading = ref(false)

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

/** Nuxt2-style dark snackbar w/ OK on right */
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
    hasIcon: false,
    actionText: 'OK',
    // @ts-ignore
    onAction: (_evt: any, close: () => void) => close?.(),
  })
}

const payload = computed(() => ({
  corporationID: user.value?.corporationID,
  contactID: user.value?.id,
  subject: (type.value || '').trim(),
  description: (description.value || '').trim(),
  accountManagerID: user.value?.accountManagerUserID,
}))

async function submitRequest() {
  // validation (Nuxt2 parity)
  if (!payload.value.subject && !payload.value.description) {
    showSnackbar('Please enter a subject and description', 'danger')
    return
  }
  if (!payload.value.subject) {
    showSnackbar('Please enter a subject', 'danger')
    return
  }
  if (!payload.value.description) {
    showSnackbar('Please enter a description', 'danger')
    return
  }

  // make progress visible (even if request is super fast)
  isLoading.value = true
  const minVisible = sleep(700)

  try {
    const res: any = await $fetch('/api/contactUs', {
      method: 'POST',
      body: payload.value,
    })

    await minVisible

    // accept multiple response shapes
    const success =
      res?.success === true ||
      res?.data?.success === true ||
      res?.data?.data?.success === true

    if (!success) {
      const errMsg =
        res?.error ||
        res?.data?.error ||
        res?.messages?.[0]?.message ||
        'Request failed'
      throw new Error(errMsg)
    }

    type.value = ''
    description.value = ''
    showSnackbar('Notified!', 'success')
  } catch (e: any) {
    console.error('[contactUs] error:', e)
    await minVisible
    showSnackbar(e?.message || 'Request failed', 'danger')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <section>
    <div class="detailView container">
      <p class="title">Contact Us</p>

      <div class="mainCard">
        <o-field label="Subject">
          <o-input v-model="type" placeholder="Subject" expanded />
        </o-field>

        <o-field label="Description">
          <o-input v-model="description" placeholder="Description" expanded type="textarea" />
        </o-field>

        <!-- ✅ Bulma progress (same visual idea as Nuxt2 b-progress) -->
        <progress
          v-if="isLoading"
          class="progress is-small is-info"
          max="100"
        >
          Loading
        </progress>

        <p>*This email will be sent to your account manager.</p>

        <o-button
          class="is-pulled-right submitBtn"
          variant="info"
          :disabled="isLoading"
          @click="submitRequest"
        >
          Submit
        </o-button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.detailView { padding: 0; }
section { margin: 30px; padding: 0; }
.mainCard { padding: 15px; }

.submitBtn {
  background-color: #3B86FF;
  border-color: #3B86FF;
  color: white;
}

/* Nuxt2 snackbar look */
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
