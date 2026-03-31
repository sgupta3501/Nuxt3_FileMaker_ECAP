<script setup>
definePageMeta({ layout: 'home' })

import { ref } from 'vue'
import { useApi } from '~/composables/useApi'

const api = useApi()

const username  = ref('')
const isLoading = ref(false)
const note      = ref('')
const noteType  = ref('is-info') // 'is-info' | 'is-success' | 'is-danger'

function toast(msg, type = 'is-info') {
  note.value = msg
  noteType.value = type
  setTimeout(() => { note.value = '' }, 3000)
}

function requireFields() {
  if (!username.value.trim()) {
    toast('Please fill in all field(s)', 'is-danger')
    return
  }
  submit()
}

async function submit() {
  isLoading.value = true
  try {
    await api('/forgotPassword', {
      method: 'POST',
      body: { username: username.value.trim() },
      server: false
    })
    toast('If that email exists, a reset link has been sent.', 'is-success')
  } catch (e) {
    console.log(e)
    toast(String(e?.data?.message || e?.message || e || 'Request failed'), 'is-danger')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <section class="section">
    <img class="logo" src="https://augustmack.com/wp-content/uploads/2019/11/logo.png" alt="August Mack" />

    <div v-if="note" :class="['notification', noteType]" role="alert">{{ note }}</div>

    <div class="field has-addons-centered">
      <label class="label">Email</label>
      <div class="control">
        <input
          v-model="username"
          class="input is-large"
          type="text"
          placeholder="Email"
          @keyup.enter="requireFields"
        />
      </div>
    </div>

    <div class="actionsbox">
      <button class="button is-info loginButton" :disabled="isLoading" @click="requireFields">
        <span v-if="!isLoading">Submit</span>
        <span v-else>Submitting…</span>
      </button>

      <NuxtLink :to="{ name: 'login' }" exact-active-class="is-active" class="forgotPassword">
        Back
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.forgotPassword { padding-left:10px; padding-top:8px }
.section { max-width:400px; margin:0 auto; padding:200px 20px 0 20px }
.actionsbox { margin:0 auto }
.loginButton, .forgotPassword { margin-top:10px; margin-bottom:30px; float:left }
.field { width:100%; margin-bottom:10px }
.logo { width:auto; display:block; margin-left:auto; margin-right:auto; margin-top:20% }

/* lightweight toast */
.notification { margin-bottom: 12px; padding: 10px 12px; border-radius: 6px }
.is-info { background:#eef6ff; color:#0c4a6e }
.is-success { background:#ecfdf5; color:#065f46 }
.is-danger { background:#fef2f2; color:#7f1d1d }
</style>
