<template>
  <el-table :data="tableData" style="width: 100%">
    <el-table-column type="index" label="序号" min-width="60" />
    <el-table-column prop="model" label="型号" min-width="120" />
    <el-table-column prop="proGroup" label="专业组" width="180" />
    <el-table-column prop="processName" label="流程名称" width="180" />
    <el-table-column label="计划开始时间" min-width="180">
      <template #default="scope">
        <div style="display: flex; align-items: center">
          <!-- <el-icon><timer /></el-icon> -->
          <span style="margin-left: 10px">{{ scope.row.date }}</span>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="计划结束时间" min-width="180">
      <template #default="scope">
        <div style="display: flex; align-items: center">
          <!-- <el-icon><timer /></el-icon> -->
          <span style="margin-left: 10px">{{ scope.row.date }}</span>
        </div>
      </template>
    </el-table-column>
    <el-table-column prop="person" label="创建流程人" min-width="120" />
    <el-table-column prop="defaultPerson" label="默认审核人" min-width="180" />
    <el-table-column label="操作" min-width="180">
      <template #default="scope">
        <el-button
          type="primary"
          size="small"
          @click="handleEdit(scope.$index, scope.row)"
          >编辑</el-button
        >
        <el-button
          size="small"
          type="danger"
          @click="handleDelete(scope.$index, scope.row)"
          >删除</el-button
        >
      </template>
    </el-table-column>
  </el-table>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted } from 'vue';
import EvenBus from '@/utils/eventbus';
import { QueryParams } from '../types';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { createDefaultConfig, createFlowMainData } from '../hooks/mockData';
interface User {
  id: number;
  model: string;
  proGroup: string;
  processName: string;
  date: string;
  person: string;
  defaultPerson: string;
}
const workFlowStore = useWorkFlowStore();

onMounted(() => {
  EvenBus.$on('queryTable', (queryParams: QueryParams) => {
    console.log(queryParams);
  });
});
onUnmounted(() => {
  EvenBus.$off('queryTable');
});

const handleEdit = (index: number, row: User) => {
  EvenBus.$emit('goWorkFlow', {});
  workFlowStore.setInitState();
  workFlowStore.setDefaultConfig(createDefaultConfig());
  workFlowStore.setFlowMainData(createFlowMainData());
};
const handleDelete = (index: number, row: User) => {
  console.log(index, row);
};

const tableData: User[] = Array.from({ length: 10 }).map((_, index) => {
  return {
    id: index,
    model: '型号' + index,
    proGroup: '组' + index,
    processName: '名称' + index,
    date: '2016-05-03',
    person: '姚荣臻',
    defaultPerson: '庄春阳'
  };
});
</script>
