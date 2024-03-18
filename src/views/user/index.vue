<template>
  <div class="user-manage">
    <Search />
    <Table />
  </div>
</template>

<script setup lang="ts">
import Search from './components/Search.vue'
import Table from './components/Table.vue'
</script>

<style lang="scss" scoped>
.user-manage {
  height: 100%;
  padding: 4px;
  padding-bottom: 0;
}
</style>
