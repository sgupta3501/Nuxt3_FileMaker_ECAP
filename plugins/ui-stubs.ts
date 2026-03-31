import { defineNuxtPlugin } from "#app"


import { h } from "vue"

export default defineNuxtPlugin((nuxtApp) => {
  const Stub = {
    name: "UiStub",
    props: { tag: { type: String, default: "div" } },
    setup(props, { slots }) {
      return () => h(props.tag, {}, slots.default ? slots.default() : [])
    }
  }
  const names = [
    "b-icon","b-field","b-select","b-dropdown","b-dropdown-item",
    "b-button","b-progress","b-input","b-message","b-tooltip","b-loading"
  ]
  names.forEach(n => nuxtApp.vueApp.component(n, Stub))
})
