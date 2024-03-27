<template>
  <div class="user-manage">
    <Search />
    <Table />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/store/modules/app'
import { onBeforeUnmount } from 'vue'

import Search from './components/Search.vue'
import Table from './components/Table.vue'

useAppStore().setStatusInfo('用户管理')
onBeforeUnmount(() => {
  useAppStore().setStatusInfo('')
})
</script>

<style lang="scss" scoped>
.user-manage {
  height: 100%;
  padding: 4px;
  padding-bottom: 0;
}
</style>
