<template>
  <div class="svg-container">
    <svg-icon class="" :icon-class="'back' || icon" />
  </div>
</template>

<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon/index.vue'

defineProps({
  icon: {
    type: String,
    default: '',
  },
})
</script>

<style rel="stylesheet/scss" lang="scss">
.svg-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  cursor: pointer;
  background-color: #4169e1;
  border-radius: 50%;
  transition: all 0.2s ease;

  &:hover {
    transition: all 0.2s ease;
    transform: scale(1.2);
    transform-origin: center;
  }

  svg {
    font-size: 24px;
    color: #fff;
  }
}
</style>
