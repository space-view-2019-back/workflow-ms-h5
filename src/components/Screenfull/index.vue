<template>
  <div class="h-[50px] w-[40px] cursor-pointer text-center leading-[50px]">
    <svg-icon
      :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'"
      @click="toggle"
    />
  </div>
</template>

<script setup lang="ts">
import { useFullscreen } from '@vueuse/core'
import SvgIcon from '@/components/SvgIcon/index.vue'

const { isFullscreen, toggle } = useFullscreen()
</script>
