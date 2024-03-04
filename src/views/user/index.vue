<template>
  <div class="user-manage">
    <Search />
    <Table />
  </div>
</template>

<script setup lang="ts">
import Table from './components/Table.vue'
import Search from './components/Search.vue'
</script>

<style lang="scss" scoped>
.user-manage {
  height: 100%;
  padding: 4px;
}
</style>
