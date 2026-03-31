<script setup>
definePageMeta({ layout: "home" })
const router = useRouter()
const routes = computed(() => router.getRoutes().map(r => r.path).sort())
</script>
<template><pre>{{ routes }}</pre></template>
