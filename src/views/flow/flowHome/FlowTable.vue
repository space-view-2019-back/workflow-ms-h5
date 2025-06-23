<template>
  <vxe-table
    stripe
    border="inner"
    show-overflow
    show-header-overflow
    ref="xTable"
    :height="tableHeight"
    :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 60 }"
    :column-config="{ resizable: true }"
    :export-config="{}"
    :loading="tableLoading"
    :sort-config="{ trigger: 'cell' }"
    align="center"
  >
    <vxe-column type="seq" width="70" fixed="left" title="序号"></vxe-column>
    <vxe-column field="styleName" title="型号" width="130"></vxe-column>
    <vxe-column field="techGroup" title="专业组" width="130"></vxe-column>
    <vxe-column field="name" title="流程名称" min-width="200">
      <template #default="{ row }">
        <div @click="handleFlow(row)">
          <el-button link type="primary"> {{ row.name }}</el-button>
        </div>
      </template>
    </vxe-column>
    <vxe-column
      field="startTime"
      title="计划开始时间"
      min-width="130"
    ></vxe-column>
    <vxe-column
      field="endTime"
      title="计划结束时间"
      min-width="130"
    ></vxe-column>
    <vxe-column title="状态" width="130">
      <template #default="{ row }">
        {{ getStatus(row.status) }}
      </template>
    </vxe-column>
    <vxe-column title="创建流程人" min-width="130">
      <template #default="{ row }">
        {{ getNickname(row.createUserId) }}
      </template>
    </vxe-column>
    <vxe-column title="默认审核人" min-width="130">
      <template #default="{ row }">
        {{ getNickname(row.defApplyUserId) }}
      </template>
    </vxe-column>
    <vxe-column title="操作" min-width="190">
      <template #default="{ row }">
        <el-button
          v-if="user.isSYS_MANAGE"
          link
          style="color: #0c419a"
          @click="copyFlow(row)"
          >复制
        </el-button>
        <el-button
          link
          style="color: #0c419a"
          @click="handleFlow(row)"
          :loading="row.handleLoading"
          >查看
        </el-button>
        <el-button
          v-if="user.isSYS_MANAGE"
          link
          style="color: #0c419a"
          @click="handleEdit(row)"
          >编辑
        </el-button>
        <el-popconfirm
          v-if="[2, 7].includes(row.status)"
          :title="`是否确认${row.status === 2 ? '终止' : '启动'}流程？`"
          @confirm="changeProcessStatus(row)"
        >
          <template #reference>
            <el-button
              link
              :style="{ color: row.status === 2 ? '#d43030' : '#63ba86' }"
              >{{ row.status === 2 ? '终止' : '启动' }}</el-button
            >
          </template>
        </el-popconfirm>
      </template>
    </vxe-column>
  </vxe-table>
</template>

<script lang="ts" setup>
import { getNodeListApi } from '@/api/node'
import {
  changeStatusApi,
  getListPageApi,
  getProcessById,
  getProcessTimeApi,
} from '@/api/process'
import { QueryParams, SaveOrUpdateResult } from '@/api/process/types'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EvenBus from '@/utils/eventbus'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { VxeTableInstance } from 'vxe-table'

import { useMaps } from '../hooks/index'
import { StatusEnum } from '../types'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const appStore = useAppStore()

const xTable = ref<VxeTableInstance>()

onMounted(async () => {
  EvenBus.$on('queryTable', async (params: QueryParams | null) => {
    await updateTable(params || queryParams.value)
  })
  await updateTable(queryParams.value)
})
onUnmounted(() => {
  EvenBus.$off('queryTable')
})

/**
 * 获取创建者名字
 */
const getNickname = (userId: string) => {
  return workFlowStore.userIdInfoMaps[userId]?.label
}

/**
 * 获取状态描述
 */
const { statusLabelMaps } = useMaps()
const getStatus = computed(() => (status: StatusEnum) => {
  return statusLabelMaps[status]
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const queryParams = ref<QueryParams>({
  style: null,
  techGroup: null,
  name: null,
  status: null,
})
const updateTable = async (params: QueryParams | null) => {
  tableLoading.value = true
  params && (queryParams.value = { ...params })
  const query = params || queryParams.value
  const { success, info } = await getListPageApi({
    ...query,
    // @ts-ignore
    styleId: query.styleId || query.style,
  })
  if (success && appStore.gotoFlowInfo?.processId) {
    const target = info.records.find(
      (item) => item.id === appStore.gotoFlowInfo?.processId
    )

    if (target) {
      handleFlow(target)
      tableLoading.value = false
      return
    } else if (appStore.gotoFlowInfo?.processId) {
      // 这是一个子流程
      const { success, info } = await getProcessById(
        appStore.gotoFlowInfo?.processId
      )
      if (success) {
        handleFlow(info)
      }
      return
    }
  }

  if (success && xTable.value) {
    xTable.value.reloadData(info.records)
  }

  tableLoading.value = false
}

/**
 * 复制流程
 */
const copyFlow = (row: SaveOrUpdateResult) => {
  EvenBus.$emit('openCreateFlowDialog', { row: cloneDeep(row), mode: 'copy' })
}
/**
 * 查看流程
 */
const handleFlow = async (row: SaveOrUpdateResult) => {
  row.handleLoading = true
  try {
    const { success, info } = await getNodeListApi(row.id as string)
    if (success) {
      workFlowStore.setCurrentFlow('flowMainData')
      workFlowStore.setInitState()
      workFlowStore.setFlowMainData(info)
      EvenBus.$emit('goWorkFlow', row)
      appStore.setStatusInfo(workFlowStore.getConfig.name)
      await setProcessInfo(row.id!)
    }
  } finally {
    row.handleLoading = false
  }
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { success, info } = await getProcessTimeApi(processId)
  if (success) {
    workFlowStore.setProcessInfo(info)
  }
}

/**
 * 编辑流程
 */
const handleEdit = (row: SaveOrUpdateResult) => {
  EvenBus.$emit('openCreateFlowDialog', { row, mode: 'modify' })
}

/**
 * 流程暂停和启动
 */
const changeProcessStatus = async (row: SaveOrUpdateResult) => {
  const status =
    row.status === StatusEnum.START ? StatusEnum.STOP : StatusEnum.START
  const { success } = await changeStatusApi(row.id!, status)
  if (success) {
    ElMessage.success('操作成功')
    await updateTable(queryParams.value)
  }
}

/**
 * 表格高度
 */
const tableHeight = ref(0)
const getHeight = () => {
  const appMain = document.querySelector('.app-main')?.clientHeight || 0
  // 51-height 27-margin
  const tabBarHeight =
    (document.querySelector('.search-bar-container')?.clientHeight || 51) + 27
  // 20-appMain padding
  tableHeight.value = appMain - tabBarHeight - 20
}
onMounted(() => {
  getHeight()
  window.addEventListener('resize', () => {
    getHeight()
  })
})
</script>
<style lang="scss" scoped>
:deep(.row--stripe) {
  background-color: #f9fbff !important;
}

:deep(.vxe-header--row) {
  background-color: #fff;

  .vxe-cell--title {
    font-weight: 400;
    color: #646466 !important;
  }
}
</style>
