<template>
  <div class="svg-container">
    <svg-icon :icon-class="'back' || icon" />
  </div>
</template>

<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon/index.vue';

defineProps({
  icon: {
    type: String,
    default: ''
  }
});
</script>

<style rel="stylesheet/scss" lang="scss">
.svg-container {
  width: 38px;
  height: 38px;
  line-height: 38px;
  text-align: center;
  background-color: #4169e1;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover {
    transform: scale(1.2);
    transform-origin: center;
    transition: all 0.2s ease;
  }
  svg {
    color: #fff;
    font-size: 24px;
  }
}
</style>
