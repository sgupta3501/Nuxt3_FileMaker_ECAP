<template>
    <ul>
        <a><li @click="emit(facility)" v-for="(facility) in facilitiesList" :key="facility.__kptID">{{facility.name}} <o-icon icon="close" size="is-small"/></li></a>
    </ul>
</template>

<style scoped>

ul{
    padding: 0 0 0 3px;
    margin: 0;
}

li {
    display: inline-block;
    background-color: #0e3069;
    color: white;
    padding: 2px 5px;
    font-family: sans-serif;
    font-size: 12px;
    border: 1px solid #aaa;
    border-radius: 4px;
    margin-top:3px;
    margin-right: 5px;
    margin-bottom: 5px;
}
</style>

<script>
export default {
  props: {
    facilitiesList: {
      type: Array,
      required: true
    },
  },

  methods: {
    emit(facility){
        this.$emit('remove-tag', facility)
    }
  }
}
</script>





