<template>
    <div></div>
</template>

<script>


export default {
    // created(){
    //     this.loadFacility()
    // },

    methods: {
        // loadFacility(){
        //     this.$router.push({
        //     name: "facilities-id",
        //     params: {id: this.facilities[0].recordId}
        //   })
        // }
    },

    computed: {
    ...mapState(['facilities'])
  },
}
</script>
