<script>
import PasswordStrength from '@/components/PasswordStrength.vue'
import { useApi } from '~/composables/useApi'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/store/appStore'

export default {
  name: 'resetPassword',
  components: { PasswordStrength },

  setup () {
    const api = useApi()
    const appStore = useAppStore()
    const { user } = storeToRefs(appStore)

    return { api, appStore, user }
  },

  data () {
    return {
      currentPassword: null,
      passwordOne: '',
      passwordTwo: '',
      pwScore: 0
    }
  },

  mounted () {
    this.currentPassword = this.$route.params.currentPassword
    this.checkLoadError()
  },

  computed: {
    requireFields () { return !this.passwordOne || !this.passwordTwo },
    requireMatch () { return this.passwordOne !== this.passwordTwo },
    requireLength () { return !this.passwordOne || this.passwordOne.length < 7 },
    requireLower () { return !this.passwordOne || this.passwordOne.search(/[a-z]/) < 0 },
    requireUpper () { return !this.passwordOne || this.passwordOne.search(/[A-Z]/) < 0 },
    requireNumber () { return !this.passwordOne || this.passwordOne.search(/[0-9]/) < 0 },
    requireSpecial () { return !this.passwordOne || this.passwordOne.search(/[!@#\$%\^&*]/) < 0 }
  },

  methods: {
    passwordMatch () {
      if (this.requireFields)  { this.$buefy.snackbar.open({ message: 'Please fill in all fields', type: 'is-danger' }); return }
      if (this.requireMatch)   { this.$buefy.snackbar.open({ message: 'Passwords do not match', type: 'is-danger' }); return }
      if (this.requireLength)  { this.$buefy.snackbar.open({ message: 'Passwords must contain at least 7 characters', type: 'is-danger' }); return }
      if (this.requireLower)   { this.$buefy.snackbar.open({ message: 'Your password needs at least one lower case letter', type: 'is-danger' }); return }
      if (this.requireUpper)   { this.$buefy.snackbar.open({ message: 'Your password needs at least one upper case letter', type: 'is-danger' }); return }
      if (this.requireNumber)  { this.$buefy.snackbar.open({ message: 'Your password needs at least one number', type: 'is-danger' }); return }
      if (this.requireSpecial) { this.$buefy.snackbar.open({ message: 'Your password needs at least one special character', type: 'is-danger' }); return }
      this.resetPassword()
    },

    async resetPassword () {
      try {
        const res = await this.api('/resetPassword', {
          method: 'POST',
          body: {
            username: this.user.username,
            password: this.passwordOne,
            currentPassword: this.currentPassword
          },
          server: false
        })

        if (!res?.loggedIn) throw (res?.error || 'Reset failed')

        const newUser = { ...this.user, passwordExpired: false }
        this.appStore.SET_USER(newUser)

        this.$buefy.snackbar.open('Password successfully reset')
        this.$router.push({ name: 'index' })
      } catch (e) {
        console.log(e)
        this.$buefy.snackbar.open({
          message: e?.data?.message || e?.message || String(e),
          type: 'is-danger'
        })
      }
    },

    selectColor (bad) { return bad ? 'is-danger' : 'is-success' },
    selectIcon (bad) { return bad ? 'close-circle-outline' : 'check-circle-outline' },
    textColor (bad) { return bad ? 'red' : 'hsl(141, 53%, 53%)' },

    checkLoadError () {
      if (this.$route.query.message) {
        this.$buefy.snackbar.open({ message: this.$route.query.message, type: 'is-danger' })
      }
    }
  }
}
</script>


<template>
  <section class="section">
    <div class="detailView container">
      <p class="title">Reset Password</p>
      <div class="mainCard">
        <div class="pillar">
          <!-- Current password -->
          <div class="field has-addons-centered">
            <o-field label="Current Password">
              <o-input
                v-model="currentPassword"
                size="is-large"
                type="password"
                placeholder="Current Password"
              />
            </o-field>
          </div>

          <!-- New password -->
          <div class="field has-addons-centered">
            <o-field label="New Password">
              <o-input
                v-model="passwordOne"
                size="is-large"
                type="password"
                placeholder="New Password"
                password-reveal
              />
            </o-field>
            <PasswordStrength v-model="passwordOne" @score="pwScore = $event" />
          </div>

          <!-- Confirm password -->
          <div class="field has-addons-centered">
            <o-field label="Confirm Password">
              <o-input
                v-model="passwordTwo"
                size="is-large"
                type="password"
                placeholder="Confirm Password"
                password-reveal
              />
            </o-field>
            <PasswordStrength
              v-model="passwordTwo"
              :strength-meter-only="true"
            />
          </div>

          <div class="actionsbox">
            <o-button
              @click="passwordMatch()"
              type="is-info"
              class="loginButton"
            >
              Submit
            </o-button>
          </div>

          <div class="validate is-pulled-right">
            <div class="requireMatch" :style="{ color: textColor(requireMatch) }">
              <o-icon
                :icon="selectIcon(requireMatch)"
                :type="selectColor(requireMatch)"
                size="is-small"
              />
              Passwords Matching
            </div>
            <div
              class="requireLength"
              :style="{ color: textColor(requireLength) }"
            >
              <o-icon
                :icon="selectIcon(requireLength)"
                :type="selectColor(requireLength)"
                size="is-small"
              />
              Is longer than 7 characters
            </div>
            <div class="requireLower" :style="{ color: textColor(requireLower) }">
              <o-icon
                :icon="selectIcon(requireLower)"
                :type="selectColor(requireLower)"
                size="is-small"
              />
              Includes a lowercase letter
            </div>
            <div class="requireUpper" :style="{ color: textColor(requireUpper) }">
              <o-icon
                :icon="selectIcon(requireUpper)"
                :type="selectColor(requireUpper)"
                size="is-small"
              />
              Includes an uppercase letter
            </div>
            <div
              class="requireNumber"
              :style="{ color: textColor(requireNumber) }"
            >
              <o-icon
                :icon="selectIcon(requireNumber)"
                :type="selectColor(requireNumber)"
                size="is-small"
              />
              Includes a number
            </div>
            <div
              class="requireSpecial"
              :style="{ color: textColor(requireSpecial) }"
            >
              <o-icon
                :icon="selectIcon(requireSpecial)"
                :type="selectColor(requireSpecial)"
                size="is-small"
              />
              Includes a special character
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.validate { font-size:14px }
.forgotPassword{ padding-left:10px; padding-top:8px }
.pillar{ max-width:400px }
.mainCard{ padding:15px }
.detailView{ padding:0 }
.actionsbox{ margin:0 auto }
.loginButton,.forgotPassword{ margin-top:10px; margin-bottom:30px; float:left }
.field{ width:100%; margin-bottom:10px }
.logo{ width:auto; display:block; margin-left:auto; margin-right:auto; margin-top:20% }
</style>
