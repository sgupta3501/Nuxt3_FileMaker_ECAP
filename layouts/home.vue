<template>
    <div class="home-container">
      <div class="home-image">
      </div>
      <div class="home-content">
        <transition name="fade" mode="out-in">
          <slot />
        </transition>
      </div>
    </div>  
</template>

<style>
  html,body, #__nuxt, #__layout{
    height: 100%;
  }

  .fade-enter-active, .fade-leave-active {
    transition: opacity .4s;
  }
  .fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
    opacity: 0;
  }

  .home-container {
      height: 100%;
      background-color: white;
  }

  .home-image {
      background-image: url('https://augustmack.com/wp-content/uploads/2019/12/ecapheader.jpg');
      background-size: cover;
      height: 100%;
      width: 60%;
      float: left;
      background-position:50% 50%;
  }

  .home-content {
      height: 100%;
      width: 40%;
      float: left;
  }

@media only screen and (max-width: 600px) {
  .home-content {
    position: absolute;
    background-color: white;
    left: 10px;
    right: 10px;
    top: 10px;
    width: auto;
    height: auto;
  }

  .home-image {
    width: 100%;
  }
}
</style>

<script>

export default {
  data () {
    return {
      items: [
        {
          title: 'Home',
          icon: 'home',
          to: { name: 'forgotPassword' }
        },
        {
          title: 'Inspire',
          icon: 'lightbulb',
          to: { name: 'inspire' }
        },        
        {
          title: 'Test',
          icon: 'apps',
          to: { name: 'test' }
        }
      ]
    }
  },

    ead(){
    return{
      title: "eCAP® Portal"
    }
  },
}
</script>





