<template>
  <section class="section">
    <p class="title">Documents</p>
    <div class="mainCard">
      <!-- content goes here -->
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'

const appStore = useAppStore()
const { user } = storeToRefs(appStore)

// placeholder like old `test: null`
const test = ref<unknown>(null)
</script>

<style scoped>
.mainCard {
  margin: 30px;
  background-color: white;
  height: 100%;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2),
              0 6px 20px 0 rgba(0, 0, 0, 0.19);
}

.section {
  height: 100%;
  padding: 0 0 0 0;
}

.title {
  margin: 30px;
}
</style>
