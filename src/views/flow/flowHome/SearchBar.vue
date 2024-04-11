<template>
  <div class="search-bar-container">
    <el-form ref="ruleFormRef" :model="queryParams" :inline="true">
      <el-form-item class="title">
        <span class="left-title">查询条件：</span>
      </el-form-item>
      <el-form-item class="def-el-form-item">
        <cascader-with-floating-label
          v-model="queryParams.style"
          label="型号"
          :options="modelOptions"
          :show-all-levels="false"
        />
      </el-form-item>
      <el-form-item class="def-el-form-item">
        <select-with-floating-label
          v-model="queryParams.techGroup"
          label="专业组"
          :options="proGroupOptions"
        />
      </el-form-item>
      <el-form-item class="def-el-form-item">
        <select-with-floating-label
          v-model="queryParams.status"
          label="状态"
          :options="statusOptions"
        />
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
        type="primary"
        plain
        :loading="loading"
        @click="createFlow()"
        >创建</el-button
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import CascaderWithFloatingLabel from '@/components/Form/CascaderWithFloatingLabel.vue'
import SelectWithFloatingLabel from '@/components/Form/SelectWithFloatingLabel.vue'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EvenBus from '@/utils/eventbus'
import { Plus, Search } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'
import { computed, nextTick, reactive, ref, watch } from 'vue'

import { useOptions } from '../hooks/useOptionsList'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()

const proGroupOptions = computed(() => workFlowStore.userGroupList)

const ruleFormRef = ref<FormInstance>()
const queryParams = reactive({
  style: [],
  techGroup: '',
  name: '',
  status: '',
})

const modelOptions = computed(() => workFlowStore.styleList)

const statusOptions = computed(() => [
  { label: '未启动', value: 1 },
  { label: '已启动', value: 2 },
  { label: '已完成', value: 4 },
])

/**
 * 创建流程
 */
const loading = ref(false)
const createFlow = async () => {
  loading.value = true
  const { getOptions } = useOptions()
  await getOptions('USER_GROUP_LIST')
  await getOptions('ROLE_LIST')
  await getOptions('NODE_DELAY_LIST')
  await getOptions('SYSTEM_LIST')
  loading.value = false
  EvenBus.$emit('openCreateFlowDialog', { mode: 'create' })
}

function formatStyle(style: string[] | null) {
  if (style && style.length > 0) {
    return style[style.length - 1]
  }
  return null
}

watch(queryParams, (newValue) => {
  nextTick(() => {
    const params = {
      style: formatStyle(newValue.style as string[] | null),
      techGroup: newValue.techGroup || null,
      name: newValue.name || null,
      status: newValue.status || null,
    }
    EvenBus.$emit('queryTable', params)
  })
})
</script>

<style lang="scss" scoped>
.search-bar-container {
  display: flex;
  justify-content: space-between;
  margin: 16px 0 10px;
  border-bottom: 1px solid #dadada;

  .title {
    margin-right: 10px;
    margin-left: 16px;

    .left-title {
      font-size: 14px;
      font-weight: 600;
      color: #000;
    }
  }

  .def-el-input.el-input {
    :deep(.el-input__wrapper) {
      border-radius: 0;
      box-shadow: 0 -1px 0 0 var(
          --el-input-border-color,
          var(--el-border-color)
        ) inset;

      &:hover {
        box-shadow: 0 -1px 0 0 var(--el-input-hover-border-color) inset;
      }
    }

    :deep(.el-input__wrapper.is-focus) {
      border-radius: 0;
      box-shadow: 0 -1px 0 0 var(--el-input-focus-border-color) inset;
    }
  }

  :deep(.def-el-form-item) {
    position: relative;
    width: 158px;
  }

  .bar-right {
    display: flex;
    align-items: flex-start;
    justify-content: flex-end;

    .el-input {
      width: 240px;
    }

    .el-button {
      margin-left: 32px;
    }
  }
}
</style>
