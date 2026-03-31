<template>
    <div class="menu-list">
        <div class="facility-search-bar-show">
          <o-field class="search-field" label="">
            <o-input v-model="facilitySearchBar" 
            placeholder="Search..."/>
          </o-field>
            <button class="button filter-clear" @click="facilitySearchBar = ''">
              <o-icon icon="close"></o-icon>
            </button>
        </div>
        <ul class="facility-sub showFacility" v-if="facilitiesList.length">
            <li class="facility-list sub-nav" :style="{'background-color': changeColor(facility.__kptID)}" v-for="facility in facilitiesList" :key="facility.__kptID" @click="emitFacility(facility)">
                <!-- <nuxt-link class="sub-nav" :to="{ name: 'facilities-id', params: { id: facility.recordId }}"> -->
                <div class="facility-title" :style="{ 'font-weight': bolden(facility.__kptID)}">
                  {{facility.name}}
                </div>
                <div class="facility-address">
                  {{facility.addrLine1}}, {{facility.addrCity}}, {{facility.addrState}}
                </div>
                <!-- </nuxt-link> -->
            </li>
        </ul>
        <p v-else class="errorDialog">
          Nothing Found
        </p>
    </div>
</template>

<script>
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/store/appStore'

export default {
  name: 'FacilityMasterDetail',

  props: {
    facilitiesList: {
      type: Array,
      required: true
    },
    currentFacilityKey: {
      type: String,
      required: false
    }
  },

  setup () {
    const appStore = useAppStore()
    const { user, facilities } = storeToRefs(appStore)

    // user & facilities become this.user / this.facilities in template + methods
    return { user, facilities }
  },

  data () {
    return {
      facilitySearchBar: null,
      timeoutID: null
    }
  },

  watch: {
    facilitySearchBar () {
      clearTimeout(this.timeoutID)
      this.timeoutID = setTimeout(() => {
        this.emitQuery(this.facilitySearchBar)
      }, 700)
    }
  },

  computed: {
    isLimitedView () {
      return this.user && this.user.userType === 'Limited View'
    }
  },

  methods: {
    emitQuery (query) {
      this.$emit('queryFacility', query)
    },

    emitFacility (facility) {
      this.$emit('selectedFacility', facility)
    },

    bolden (key) {
      return this.currentFacilityKey === key ? 'bold' : 'normal'
    },

    changeColor (key) {
      return this.currentFacilityKey === key ? '#0000004a' : ' #002747'
    }
  }
}
</script>


<style scoped>

.facility-title{
  /* font-size: small; */
  color: white;
}

.facility-address{
     font-size: x-small;
}

.search-field{
  flex: 1;
  margin: 0;
}

.search-field :deep(.o-field) {
  margin-bottom: 0;
}

/* Make the Oruga input fill the height and remove rounded edges */
.search-field :deep(.o-input) {
  height: 40px;
}

/* Inner <input> element */
.search-field :deep(input) {
  height: 40px;
  border-radius: 0;
  border: none;
  box-shadow: none;
}

.filter-clear {
  width: 40px;
  flex: 0 0 40px;
  margin: 0;
  border-radius: 0;
  border: none;
  border-left: 1px solid #d3d3d3;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.facility-search-bar-show {
  background-color: #ffffff;
  width: 100%;
  display: flex;
  align-items: stretch;
  height: 40px;
  border-bottom: 1px solid #d3d3d3;   /* line under search like Nuxt2 */
}

.menu-list a{
  border-left: 4px solid  #002747;
  color: #ffffffbd;
  border-radius: 0;
  padding: 0.8em 0.75em
}

.sub-nav{
  padding-left: 10px !important;
  padding-top: 5px !important;
  padding-bottom: 5px !important;
    color: #ffffffbd;
}

.sub-nav.nuxt-link-active {
  font-weight: bold;
  color: white;
}

.menu-list a:hover{
  background-color: rgb(10, 34, 77);
}

.facility-sub{
  max-height: 0;
  overflow: hidden;
  transition: all 0.5s ease;
}

.showFacility{
  max-height: 600px;
  overflow-y: auto;
}

.facility-list{
  border-bottom: 1px solid #5d5d80; 
  padding-left: 5px;
  
}

.errorDialog{
  padding: 10px;
  color: white;
}

@media (max-width: 800px) {
  /* .showFacility{
    max-height: 75px;
    overflow-y: auto;
  } */

}

</style>




