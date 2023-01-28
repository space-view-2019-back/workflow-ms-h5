<template>
  <el-table :data="tableData" style="width: 100%">
    <el-table-column type="index" label="序号" min-width="60" header-align="center" align="center"/>
    <el-table-column prop="model" label="型号" min-width="90" header-align="center" align="center"/>
    <el-table-column prop="proGroup" label="专业组" width="120" header-align="center" align="center"/>
    <el-table-column prop="processName" label="流程名称" width="400" header-align="center" align="center"/>
    <el-table-column prop="startTime" label="计划开始时间" min-width="120" header-align="center" align="center"/>
    <el-table-column prop="endTime" label="计划结束时间" min-width="120" header-align="center" align="center"/>
    <el-table-column prop="person" label="创建流程人" min-width="80" header-align="center" align="center"/>
    <el-table-column prop="defaultPerson" label="默认审核人" min-width="80" header-align="center" align="center"/>
    <el-table-column label="操作" min-width="120" header-align="center" align="center">
      <template #default="scope">
        <el-button
          type="primary"
          size="small"
          @click="handleEdit(scope.$index, scope.row)"
        >编辑
        </el-button>
        <el-button
          size="small"
          type="danger"
          @click="handleDelete(scope.$index, scope.row)"
        >删除
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script lang="ts" setup>
import {onMounted, onUnmounted} from 'vue';
import EvenBus from '@/utils/eventbus';
import {QueryParams} from '../types';
import {useWorkFlowStore} from '@/store/modules/workFlow';
import {createDefaultConfig, createFlowMainData} from '../hooks/mockData';

interface WorkFlow {
  id: number;
  model: string;
  proGroup: string;
  processName: string;
  startTime: string;
  endTime: string;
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

const handleEdit = (index: number, row: WorkFlow) => {
  EvenBus.$emit('goWorkFlow', {});
  workFlowStore.setInitState();
  workFlowStore.setDefaultConfig(createDefaultConfig());
  workFlowStore.setFlowMainData(createFlowMainData());
};
const handleDelete = (index: number, row: WorkFlow) => {
  console.log(index, row);
};

const tableData: WorkFlow[] = Array.from({length: 10}).map((_, index) => {
  return {
    id: index,
    model: '天目',
    proGroup: '机械组',
    processName: '机械组分系统产品研制技术流程图',
    startTime: '2023-01-10 00:00:00',
    endTime: '2023-01-18 00:00:00',
    person: '王森',
    defaultPerson: '王欢'
  };
});
</script>
