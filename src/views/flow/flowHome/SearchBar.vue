<template>
  <div class="search-bar-container">
    <el-form ref="ruleFormRef" :model="queryParams" :inline="true">
      <el-form-item class="title">
        <span>查询条件：</span>
      </el-form-item>
      <el-form-item label="型号" class="def-el-form-item">
        <el-select
          v-model="queryParams.style"
          placeholder="请选择型号"
          filterable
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
      <el-form-item label="专业组" class="def-el-form-item">
        <el-select
          v-model="queryParams.techGroup"
          placeholder="请选择专业组"
          filterable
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
      <el-form-item label="状态" class="def-el-form-item">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
        >
          <el-option :key="1" label="未启动" :value="1" />
          <el-option :key="2" label="已启动" :value="2" />
          <el-option :key="4" label="已完成" :value="4" />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="bar-right">
      <el-input
        v-model.lazy="queryParams.name"
        :suffix-icon="Search"
        placeholder="搜索流程名称"
        clearable
        class="def-el-input"
      />
      <el-button
        v-if="user.isSYS_MANAGE"
        :icon="Plus"
        plain
        color="#0C419A"
        @click="createFlow()"
        >创建流程</el-button
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch, computed, nextTick } from 'vue';
import type { FormInstance } from 'element-plus';
import { Search, Plus } from '@element-plus/icons-vue';
import EvenBus from '@/utils/eventbus';
import { useUserStore } from '@/store/modules/user';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { StatusEnum } from '../types';

const workFlowStore = useWorkFlowStore();
const user = useUserStore();

const proGroupOptions = computed(() => workFlowStore.userGroupList);

const ruleFormRef = ref<FormInstance>();
const queryParams = reactive({
  style: '',
  techGroup: '',
  name: '',
  status: ''
});

const modelOptions = computed(() => workFlowStore.styleList);

/**
 * 创建流程
 */
const createFlow = async () => {
  EvenBus.$emit('openCreateFlowDialog', { mode: 'create' });
};

watch(queryParams, newValue => {
  nextTick(() => {
    const params = {
      style: newValue.style || null,
      techGroup: newValue.techGroup || null,
      name: newValue.name || null,
      status: newValue.status || null
    };
    EvenBus.$emit('queryTable', params);
  });
});
</script>

<style lang="scss" scoped>
.search-bar-container {
  display: flex;
  justify-content: space-between;
  padding: 16px 32px 0 16px;
  margin-bottom: 10px;
  border-radius: 5px;
  border: 1px solid #ddd;
  box-shadow: 2px 2px 4px #ccc;
  .title {
    margin-right: 10px;
    font-weight: 700;
  }
  .def-el-input.el-input {
    :deep(.el-input__wrapper) {
      box-shadow: 0 -1px 0px 0px var(
          --el-input-border-color,
          var(--el-border-color)
        ) inset;
      border-radius: 0;
      &:hover {
        box-shadow: 0 -1px 0px 0px var(--el-input-hover-border-color) inset;
      }
    }
    :deep(.el-input__wrapper.is-focus) {
      box-shadow: 0 -1px 0px 0px var(--el-input-focus-border-color) inset;
      border-radius: 0;
    }
  }
  :deep(.def-el-form-item) {
    position: relative;
    .el-form-item__label {
      position: absolute;
      z-index: 1;
      left: 20px;
      top: -2px;
      height: 5px;
      line-height: 5px;
      background-color: #fff;
      padding: 0 10px;
    }
  }
  .bar-right {
    display: flex;
    align-items: center;
    .el-input {
      width: 240px;
      margin-right: 32px;
    }
  }
}
</style>
