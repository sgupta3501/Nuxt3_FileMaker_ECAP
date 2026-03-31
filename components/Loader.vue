<template>
  <div v-if="active" class="overlay" role="status" aria-busy="true">
    <div class="spinner"></div>
    <slot>Loading�</slot>
  </div>
</template>

<script>
export default {
  name: 'Loader',
  props: {
    active: { type: Boolean, default: false }
  }
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, .65);
  z-index: 9999;
}
.spinner {
  width: 42px;
  height: 42px;
  border: 4px solid #ddd;
  border-top-color: #333;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: .5rem;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>




