<template>
  <div class="search-bar-container">
    <el-form ref="ruleFormRef" :model="queryParams" :inline="true">
      <el-form-item class="title">
        <span class="left-title">查询条件：</span>
      </el-form-item>
      <el-form-item class="def-el-form-item">
        <cascader-with-floating-label
          v-model="queryParams.styleId"
          label="型号"
          :options="modelOptions"
          :show-all-levels="false"
        />
      </el-form-item>

      <el-form-item class="def-el-form-item">
        <DatePickerWithFloatingLabel
          v-model="queryParams.time"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
        />
      </el-form-item>
    </el-form>

    <div class="bar-right">
      <el-input
        v-model.lazy="queryParams.name"
        :suffix-icon="Search"
        placeholder="搜索节点名称"
        clearable
        class="def-el-input"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { modeListApi } from '@/api/work'
import CascaderWithFloatingLabel from '@/components/Form/CascaderWithFloatingLabel.vue'
import DatePickerWithFloatingLabel from '@/components/Form/DatePickerWithFloatingLabel.vue'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import Bus from '@/utils/eventbus'
import { Search } from '@element-plus/icons-vue'
import { computed, nextTick, onMounted, reactive, watch } from 'vue'

const props = defineProps({
  currentMenu: {
    type: String,
    default: '',
  },
})

const workFlowStore = useWorkFlowStore()
const modelOptions = computed(() => workFlowStore.styleList)
const queryParams = reactive({
  styleId: [],
  name: '',
  time: [],
})

watch([() => props.currentMenu], () => {
  nextTick(() => {
    queryParams.styleId = []
    queryParams.name = ''
    queryParams.time = []
  })
})

/**
 * 获取型号级联
 */
async function getModelCascader() {
  const { success, info } = await modeListApi()
  if (success) {
    workFlowStore.setStyleList(info)
  }
}

watch(
  [() => queryParams],
  () => {
    const query = {
      ...queryParams,
      styleId: '',
      startTime: '',
      endTime: '',
      time: '',
    }

    if (queryParams.styleId) {
      query.styleId = queryParams.styleId[queryParams.styleId.length - 1]
    }
    if (queryParams.time && queryParams.time.length) {
      query.startTime = queryParams.time[0]
      query.endTime = queryParams.time[1]
      query.time = ''
    }
    Bus.$emit('changeParams', query)
  },
  {
    deep: true,
  }
)

onMounted(async () => {
  await getModelCascader()
})
</script>

<style scoped lang="scss">
.search-bar-container {
  display: flex;
  justify-content: space-between;
  padding: 16px 10px 0;
  border-bottom: 1px solid #dadada;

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
