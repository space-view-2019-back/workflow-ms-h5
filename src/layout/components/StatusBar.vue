<template>
  <div class="status-bar">{{ statusInfo }}</div>
</template>

<script lang="ts" setup>
defineProps({
  statusInfo: {
    type: String,
    required: true,
    default: '',
  },
})
</script>

<style lang="scss" scoped>
.status-bar {
  display: flex;
  align-items: center;
  width: 100%;
  height: 48px;
  padding: 0 32px;
  font-size: 14px;
  color: #fff;
  background-color: #0c419a;
}
</style>
