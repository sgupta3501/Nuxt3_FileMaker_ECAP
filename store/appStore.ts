//store\appStore.js

/*import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    // logged-in user info, null before login
    user: null as any,

    // list of facilities
    facilities: [] as any[],

    // ui state (filters, etc)
    ui: {
      stateFilter: '',
      regionFilter: '',
      regionPlaceHolder: '',
      tabs: []
    } as any
  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    facilityCount: (state) => state.facilities.length || 0,
    uiStateFilter: (state) => state.ui?.stateFilter || ''
  },

  actions: {
    // replaces SET_USER / setUser
    SET_USER(payload: any) {
      this.user = payload || null
    },
    setUser(payload: any) {
      this.user = payload || null
    },

    // replaces SET_FACILITIES
    SET_FACILITIES(payload: any[]) {
      this.facilities = Array.isArray(payload) ? payload : []
    },

    // replaces SET_UI (merge not replace)
    SET_UI(payload: any) {
      this.ui = {
        ...this.ui,
        ...(payload || {})
      }
    }
  }
})*/

// store/appStore.ts
/*import { defineStore } from 'pinia'

export interface User {
  id?: string | number
  name?: string
  userType?: 'Limited View' | 'Standard' | string
  [k: string]: unknown
}

export interface Facility {
  __kptID?: string
  recordId?: string | number
  name?: string
  addrLine1?: string
  addrCity?: string
  addrState?: string
  [k: string]: unknown
}

export interface UIState {
  stateFilter: string
  regionFilter: string
  regionPlaceHolder: string
  tabs: string[]
}

export const useAppStore = defineStore('app', {
  state: () => ({
    user: null as User | null,
    facilities: [] as Facility[],
    ui: {
      stateFilter: '',
      regionFilter: '',
      regionPlaceHolder: '',
      tabs: []
    } as UIState
  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    facilityCount: (state) => state.facilities.length || 0,
    uiStateFilter: (state) => state.ui.stateFilter || ''
  },

  actions: {
    SET_USER(payload: User | null) {
      this.user = payload ?? null
    },
    setUser(payload: User | null) {
      this.user = payload ?? null
    },
    SET_FACILITIES(payload: Facility[]) {
      this.facilities = Array.isArray(payload) ? payload : []
    },
    SET_UI(payload: Partial<UIState>) {
      this.ui = { ...this.ui, ...(payload ?? {}) }
    }
  }
})*/

// store/appStore.ts
import { defineStore } from 'pinia'

export interface User {
  id?: string | number
  name?: string
  userType?: 'Limited View' | 'Standard' | string
  corporationID?: string        // ✅ add this
  loggedIn?: boolean            // ✅ also useful for auth
  [k: string]: unknown
}

export interface Facility {
  __kptID?: string
  recordId?: string | number
  name?: string
  addrLine1?: string
  addrCity?: string
  addrState?: string
  [k: string]: unknown
}

export interface UIState {
  stateFilter: string
  regionFilter: string
  regionPlaceHolder: string
  tabs: string[]
  showArchived: boolean
  showCompletedTask: boolean
}

export const useAppStore = defineStore('app', {
  state: () => ({
    user: null as User | null,
    facilities: [] as Facility[],
    ui: {
      stateFilter: '',
      regionFilter: '',
      regionPlaceHolder: '',
      tabs: [],
      showArchived: false,
      showCompletedTask: false,
    } as UIState

  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    facilityCount: (state) => state.facilities.length || 0,
    uiStateFilter: (state) => state.ui.stateFilter || ''
  },

  actions: {
    SET_USER(payload: User | null) {
      this.user = payload ?? null
    },
    setUser(payload: User | null) {
      this.user = payload ?? null
    },
    SET_FACILITIES(payload: Facility[]) {
      this.facilities = Array.isArray(payload) ? payload : []
    },
    SET_UI(payload: Partial<UIState>) {
      this.ui = { ...this.ui, ...(payload ?? {}) }
    }
  }
})

