//store\user.ts
import { defineStore } from 'pinia'

type EcUser = {
  corporationID?: string
  name?: string
  userType?: string
  availableFacilities?: (string | number)[]
}

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null as EcUser | null
  }),
  actions: {
    setUser(u: any) { this.user = u }
  }
})
