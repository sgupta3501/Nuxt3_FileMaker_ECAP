ni -ItemType Directory -Force .\components | Out-Null
@'
<template>
  <div class="pw">
    <input
      class="input"
      :value="value"
      type="password"
      autocomplete="new-password"
      @input="onInput($event.target.value)"
<!-- N3FIX move to <script>:       placeholder="New password" -->
    />
    <div class="meter">
      <div class="bar" :style="{ width:  (score+1) * 20 + '%'}"></div>
    </div>
    <small class="hint">{{ label }}</small>
  </div>
</template>

<script>
import { zxcvbn } from '@zxcvbn-ts/core'

export default {
  name: 'PasswordStrength',
  props: { value: { type: String, default: '' } },
  data: () => ({ score: 0 }),
  computed: {
    label () {
      return ['Very weak','Weak','Fair','Good','Strong'][this.score] || 'Very weak'
    }
  },
  methods: {
    onInput (val) {
      this.$emit('input', val)
      try {
        this.score = zxcvbn(val || '').score
      } catch (e) {
        this.score = 0
      }
      this.$emit('score', this.score)
    }
  }
}
</script>

<style scoped lang="scss">
.pw { display: grid; gap: .5rem; }
.meter { height: 6px; background: #eee; border-radius: 999px; overflow: hidden; }
.bar { height: 100%; background: #48c78e; transition: width .25s ease; }
.hint { color:#666; }
</style>
'@ | Set-Content -Encoding UTF8 .\components\PasswordStrength.vue




