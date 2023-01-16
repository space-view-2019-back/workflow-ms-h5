<template>
  <div class="search-bar-container">
    <el-form ref="ruleFormRef" :model="queryParams" :inline="true">
      <el-form-item label="型号">
        <el-select
          v-model="queryParams.model"
          placeholder="请选择型号"
          clearable
        >
          <el-option
            v-for="item in modelOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="专业组">
        <el-select
          v-model="queryParams.proGroup"
          placeholder="请选择型号"
          clearable
        >
          <el-option
            v-for="item in proGroupOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="流程名称">
        <el-input
          v-model="queryParams.processName"
          placeholder="菜单名称"
          clearable
        />
      </el-form-item>
    </el-form>
    <el-button type="primary" @click="createFlow()">创建流程</el-button>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, toRaw, watch } from 'vue';
import { QueryParams } from '../types';
import type { FormInstance, FormRules } from 'element-plus';
import EvenBus from '@/utils/eventbus';
import { createProGroupOptions, createModelOptions } from '../hooks';

const emit = defineEmits(['openCreateFlowDialog', 'queryTable']);

const proGroupOptions = createProGroupOptions()

const ruleFormRef = ref<FormInstance>();
const queryParams = reactive<QueryParams>({
  model: '',
  proGroup: '',
  processName: ''
});

const modelOptions = createModelOptions()

/**
 * 创建流程
 */
const createFlow = async () => {
  EvenBus.$emit('openCreateFlowDialog');
};

watch(queryParams, newValue => {
  EvenBus.$emit('queryTable', toRaw(newValue));
});
</script>

<style lang="scss" scoped>
.search-bar-container {
  display: flex;
  justify-content: space-between;
  padding: 1% 2% 0 1%;
  margin-bottom: 10px;
  border-radius: 5px;
  border: 1px solid #ddd;
  box-shadow: 2px 2px 4px #ccc;
}
</style>
