<template>
  <div>
    <div class="nav">
      <div class="nav-left topLogo">
        <div class="registration-mark">eCAP&reg; PORTAL</div>
        <button class="mobile-menu-toggle" @click="toggleMenu"><o-icon icon="menu" size="is-large"/></button>
      </div>
      <div class="nav-right">
        <div class="headerFilters">
          <p class="filterTitle">Filters</p>
          <o-field class="regionSearch" label="">
            <o-select v-if="user.regions" v-model="regionFilter" :placeholder="regionPlaceHolder">
                <option v-for="(region) in user.regions" :value="region" :key="region.name">{{region.name}}</option>
            </o-select>
          </o-field>
          <o-field class="stateSearch" label="">
            <o-select v-model="stateFilter" placeholder="State" >
                <option v-for="(state) in states" :value="state" :key="state">{{state}} </option>
            </o-select>
          </o-field>
          <button v-if="regionFilter || stateFilter" class="button" @click="regionFilter = null, stateFilter = null">
              <o-icon icon="close"></o-icon>
          </button>
          <p class="filterTitle">Showing {{facilities.length}} of {{user.facilityCount}} facilities</p>
        </div>
        
        <div class="navRightAlign">
          <div>
            <!-- <img class="img-logo" src="https://augustmack.com/wp-content/uploads/2019/11/logo.png"> -->
            <img class="img-logo" src="https://ecapsolution.com/logos/ecaplogo.png">
          </div>
          <div>
            <img v-if="user.logoFileName" class="img-logo-customer" :src="'https://ecapsolution.com/logos/' + user.logoFileName">
          </div>
          <div class="userDropDown">
            <o-dropdown aria-role="list">
                <button class="button" slot="trigger">
                    <span>{{user.firstName}} {{user.lastName}}</span>
                    <o-icon icon="menu-down"></o-icon>
                </button>
                
                <o-dropdown-item has-link aria-role="listitem">
                  <nuxt-link class="main-nav" to="/user">User Info</nuxt-link>
                </o-dropdown-item>
                <o-dropdown-item @click="logout()" aria-role="listitem">Log out</o-dropdown-item>
            </o-dropdown>
          </div>
        </div>
      </div>
    </div>
     <div class="main is-flex">
      <div class="side-menu" :class="{'side-menu-open':showMenu}">
        <navigation-bar @queryFacility="activeFacilityFilter"/>
        <p class="filterTitleMobile">Filters</p>
        <div class="headerFiltersMobile">
          <o-field class="regionSearchMobile" label="">
            <o-select v-if="user.regions" v-model="regionFilter" placeholder="Region">
                <option v-for="(region) in user.regions" :value="region" :key="region.name">{{region.name}}</option>
            </o-select>
          </o-field>
          <o-field class="stateSearchMobile" label="">
            <o-select v-model="stateFilter" placeholder="State" >
                <option v-for="(state) in states" :value="state" :key="state">{{state}} </option>
            </o-select>
          </o-field>
          <button v-if="regionFilter || stateFilter" class="buttonMobile" @click="regionFilter = '', stateFilter = ''">
              <o-icon icon="close"></o-icon>
          </button>
        </div>
        <p class="filterTitleMobile">Showing {{facilities.length}} of {{user.facilityCount}} facilities</p>
      </div>
      <div class="body">
         <Transition name="fade" mode="out-in">
          <slot />
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>

.filterTitle{
  padding: 6px;
}

.regionSearch{
  flex: 0 0 25%;
  padding-right: 5px;
}

.stateSearch{
  flex: 1;
}

.buttonMobile{

  background-color:  #002747;
  border: none;
  color: white;
} 

.regionSearchMobile{
  flex: 0 0 0%;
  padding-right: 5px;
}

.stateSearchMobile{
  flex: 1;
}

.masterSearch{
  min-width: 350px;
  height: 100%;
}

.searchSubtitle{
  font-size: x-small;
}

.button, .input, .taginput .taginput-container.is-focusable, .textarea, .select select, .file-cta, .file-name, .pagination-previous, .pagination-next, .pagination-link, .pagination-ellipsis {
  border: 1px solid transparent;
}

.button:focus:not(:active), .button.is-focused:not(:active) {
    -webkit-box-shadow: 0 0 0 0.125em transparent;
    box-shadow: 0 0 0 0.125em transparent; 
}

.userDropDown{
  padding-top: 18px;
  /* position: absolute;
  right: 150px; */
  float: right;

}

span.icon.is-left {
    margin-top: 17px;
}

.mainLogo{
  height: 100%;
  padding: 14px;
}

.detailBox{
  width: 100%;
  padding: 3%;
}

.logo{
  height: 100%;
}

.bodyBox{
  padding-left: 250px;
  width: 100%;
}

.nav{
  width: 100%;
  position: fixed;
  top: 0;
  display: flex;
  z-index: 10;
}

.nav-left{
    min-width: 250px;
    background-color: #0C2B5E;
    height: 70px;
    color: white;
    width: 100%;
    padding-left: 20px;
    vertical-align: middle;
    padding-top: 25px;
    font-family: Source Sans Pro, sans-serif;
    font-style: normal;
    font-size: 15px;
    font-weight: 700;
    flex: 0;
}

.navRightAlign{
  flex: 1;
}


.nav-right{
    box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2), 0 6px 20px 0 rgba(0, 0, 0, 0.19);
    background-color: white;
    /* justify-content: space-between; */
    flex: 1;
    display: flex;
    z-index: 100;
    height: 70px;
}

.main{
  padding-top: 70px;
  min-height: 100dvh; 
  display: flex;
}

.side-menu{
  width: 250px;
  background:  #002747;
  z-index: 100;
  position: fixed;
  height: 100%;
}

.body {
    flex: 1;
    background-color: rgba(240,240,247,1);
    padding-left: 250px;
}

.img-logo{
  height: 70px;
  padding: 10px;
    float: right;
}

.img-logo-customer{
  height: 70px;
  padding: 10px;
    float: right;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity .5s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}

@media (max-width: 800px) {
.body {
    padding-left: 0;
}

.button {
  display: none;
}
}


</style>


<script>
import Navigation from '@/components/Navigation'
import loader from '@/components/Loader.vue'
import { useApi } from '~/composables/useApi'


import { useAppStore } from '@/store/appStore'
import { storeToRefs } from 'pinia'

export default {
  name: 'Default',
  components: {
    'navigation-bar': Navigation,
    loader,
  },

  // expose api + Pinia store to Options API code
  setup () {
    const api = useApi()

    const appStore = useAppStore()
    const { user, facilities, ui } = storeToRefs(appStore)
    const { SET_USER, SET_UI, SET_FACILITIES } = appStore

    // anything we return here becomes this.user, this.ui, this.SET_UI, etc.
    return {
      api,
      user,
      facilities,
      ui,
      SET_USER,
      SET_UI,
      SET_FACILITIES,
    }
  },

  data () {
    return {
      searchBar: null,
      searchResults: [],
      showMenu: false,
      stateFilter: null,
      regionFilter: null,
      regionPlaceHolder: null,
      states: [],
      facilityFilter: null,
    }
  },

  head () {
    return { title: 'eCAP® Portal' }
  },

  filters: {
    capitalize (value) {
      if (!value) return ''
      value = value.toString()
      return value.charAt(0).toUpperCase() + value.slice(1)
    },
  },

  watch: {
    searchBar () { this.searchAll() },

    regionFilter () {
      const currentUI = { ...(this.ui || {}) }
      currentUI.regionFilter = this.regionFilter ? this.regionFilter.name : ''
      this.states = this.regionFilter ? this.regionFilter.states : this.user.allStates
      this.stateFilter = null
      this.SET_UI(currentUI)
      this.loadFacilities()
    },

    stateFilter () {
      const currentUI = { ...(this.ui || {}) }
      currentUI.stateFilter = this.stateFilter ? this.stateFilter : ''
      this.SET_UI(currentUI)
      this.loadFacilities()
    },
  },

  computed: {
    height () {
      return process.client ? window.innerHeight + 'px' : '600px'
    },

    searchCriteria () {
      if (this.user.userType !== 'User') {
        return {
          query: [{
            _kftCorporationID: this.user.corporationID,
            addrState: this.stateFilter || '',
            isActive: 1,
            name: this.facilityFilter || '',
            addrRegion: this.regionFilter ? this.regionFilter.name : '',
          }],
        }
      } else {
        const searchCriteria = { query: [] }
        ;(this.user.availableFacilities || []).forEach((facilityID) => {
          searchCriteria.query.push({
            addrState: this.stateFilter || '',
            name: this.facilityFilter || '',
            isActive: 1,
            addrRegion: this.regionFilter ? this.regionFilter.name : '',
            _kftCorporationID: this.user.corporationID,
            __kptID: facilityID,
          })
        })
        return searchCriteria
      }
    },
  },

  mounted () {
    this.loadPage()
    this.states = { ...(this.user.allStates || []) }
  },

  methods: {
    async logout () {
      try {
        await this.api('/api/logout', { method: 'GET', server: false })
        this.SET_USER('{}')
        this.$router.push({ name: 'login' })
      } catch (e) {
        console.log(e)
      }
    },

    toggleMenu () { this.showMenu = !this.showMenu },

    async searchAll () {
      try {
        const res = await this.api('/api/searchAll', {
          method: 'POST',
          body: { search: this.searchBar, corporationID: this.user.corporationID },
          server: false,
        })
        this.searchResults = res?.results || res?.data?.results || []
      } catch (e) {
        console.log(e)
        this.$buefy?.snackbar?.open({
          message: e?.data?.message || e?.message || String(e),
          type: 'is-danger',
        })
      }
    },

    async loadFacilities () {
      try {
        const res = await this.api('/api/facilities', {
          method: 'POST',
          body: this.searchCriteria,
          server: false,
        })
        const facilities = res?.data || []
        this.SET_FACILITIES(facilities)
      } catch (e) {
        console.log(e)
        this.$buefy?.snackbar?.open({
          message: e?.data?.message || e?.message || String(e),
          type: 'is-danger',
        })
      }
    },

    loadPage () {
      const currentUI = { ...(this.ui || {}) }
      currentUI.regionFilter = ''
      currentUI.stateFilter = ''
      this.regionPlaceHolder = this.user.regionType
      this.SET_UI(currentUI)
    },

    activeFacilityFilter (query) {
      this.facilityFilter = query
      this.loadFacilities()
    },
  },
}
</script>
