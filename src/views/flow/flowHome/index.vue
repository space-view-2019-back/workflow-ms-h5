<template>
  <!-- 搜索框 -->
  <SearchBar />
  <!-- 已配置流程 -->
  <FlowTable />
  <!-- 创建流程对话框 -->
  <CreateFlowDialog />
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, toRefs } from 'vue';
import CreateFlowDialog from './CreateFlowDialog.vue';
import FlowTable from './FlowTable.vue';
import SearchBar from './SearchBar.vue';

const dialogRef = ref<any>(null);
</script>
