<template>
  <div class="examine-table" ref="Table">
    <vxe-table
      :data="tableData"
      :height="tableHeight"
      align="center"
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      :scroll-y="{ enabled: true, gt: 0 }"
      :row-config="{
        height: 68,
      }"
      :loading="loading"
    >
      <vxe-column type="seq" width="70" title="序号"></vxe-column>
      <vxe-column field="processName" title="流程" min-width="140"></vxe-column>
      <vxe-column field="name" title="节点" width="140"></vxe-column>
      <vxe-column field="handleUser" title="责任人" width="80"></vxe-column>
      <vxe-column field="applyUser" title="审核人" width="80"></vxe-column>
      <vxe-column field="scheduledStartTime" title="最早时间" width="180">
        <template #default="{ row }">
          <div>
            <div v-if="row.scheduledStartTime">
              {{ row.scheduledStartTime }} (开始)
            </div>
            工时:
            <span style="color: blue"
              >{{ convertHoursToDaysHours(row.workDuration) }}
            </span>
            <div v-if="row.scheduledEndTime">
              {{ row.scheduledEndTime }} (结束)
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="scheduledLastStartTime" title="最晚时间" width="180">
        <template #default="{ row }">
          <div>
            <div v-if="row.scheduledLastStartTime">
              {{ row.scheduledLastStartTime }}  (开始)
            </div>
            <div v-if="row.scheduledLastEndTime">
              {{ row.scheduledLastEndTime }} (结束)
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="actualStartTime" title="实际时间" width="180">
        <template #default="{ row }">
          <div>
            <div v-if="row.actualStartTime">
              {{ row.actualStartTime }} (开始)
            </div>
            <div v-if="row.actualWorkDuration">
              工时:
              <span style="color: blue">
                {{ convertHoursToDaysHours(row.actualWorkDuration) }}
              </span>
            </div>
            <div v-if="row.actualEndTime">{{ row.actualEndTime }} (结束)</div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="description" title="状态" width="80">
        <template #default="{ row }">
          <span class="node-status" :class="getClass(row.nodeStatus)">{{
            statusLabelMaps[row.nodeStatus]
          }}</span>
        </template>
      </vxe-column>
      <vxe-column field="delayDescription" title="描述" width="250px">
        <template #default="{ row }">
          <div>
            <div class="description" v-if="row.delayDescription">
              延迟描述:
              <span style="color: blue" class="text-container">{{
                row.delayDescription
              }}</span>
            </div>
            <div class="description" v-if="row.description">
              审批描述:
              <span style="color: blue" class="text-container"
                >{{ row.description }}
              </span>
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="operate" title="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="start(row)"
            v-if="showStartNode(row)"
            >开始</el-button
          >
          <el-button
            link
            type="primary"
            @click="submit(row)"
            v-if="showDoneNode(row.nodeStatus)"
            >完成</el-button
          >
          <el-button
            link
            type="primary"
            @click="showDelayDialog(row)"
            v-if="showDelayedNode(row)"
            >延时</el-button
          >
          <el-button link type="primary" @click="goto(row)">跳转</el-button>
        </template>
      </vxe-column>
    </vxe-table>
    <el-pagination
      layout="total, sizes, prev, pager, next"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <!-- 延迟弹窗 -->
    <el-dialog v-model="delayDialogVisible" width="380">
      <template #header>
        <div style="font-size: 14px">延迟原因</div>
      </template>
      <el-select v-model="delayText" class="m-2" placeholder="请选择延迟原因">
        <el-option
          v-for="item in workFlowStore.nodeDelayList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="delayDialogVisible = false">取消</el-button>
          <el-button @click="delay" type="primary" :disabled="!delayText"
            >确定</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { operationApi } from '@/api/node'
import { getProcessAssignList } from '@/api/processExamine/index'
import { Record } from '@/api/processExamine/types'
import { useAppStore } from '@/store/modules/app'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import Bus from '@/utils/eventbus'
import { useOptions } from '@/views/flow/hooks/useOptionsList'
import { StatusEnum } from '@/views/flow/types'
import { useElementSize } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { debounce } from 'lodash-es'
import { computed, onBeforeMount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const appStore = useAppStore()
const router = useRouter()

const { getOptions } = useOptions()
const workFlowStore = useWorkFlowStore()
if (!workFlowStore.nodeDelayList.length) {
  getOptions('NODE_DELAY_LIST')
}

const Table = ref()
const { height } = useElementSize(Table)

const showDoneNode = (nodeStatus: StatusEnum) => {
  return (
    nodeStatus === StatusEnum.START ||
    nodeStatus === StatusEnum.DELAY ||
    nodeStatus === StatusEnum.REJECT
  )
}

const showDelayedNode = (node: Record) => {
  if (node.nodeStatus == StatusEnum.START) {
    if (node.delayDescription || node.description) {
      return false
    }
  }

  if (
    node.nodeStatus == StatusEnum.UN_START ||
    node.nodeStatus == StatusEnum.START ||
    node.nodeStatus == StatusEnum.REJECT
  ) {
    return true
  }
}

const showStartNode = (node: Record) => {
  return node.nodeStatus === StatusEnum.UN_START
}

const tableHeight = computed(() => {
  return height.value - 110
})

const tableData = ref<Record[]>([])
const total = ref(0)
const loading = ref(true)

const debounceGetList = debounce(async () => {
  try {
    const res = await getProcessAssignList({
      ...queryParams.value,
    })
    if (res.success) {
      tableData.value = res.info.records
      total.value = res.info.total
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}, 200)

const getList = async () => {
  loading.value = true
  debounceGetList()
}

const queryParams = ref({
  current: 1,
  size: 10,
})

onBeforeMount(() => {
  Bus.$off('changeParams')
})
onMounted(() => {
  Bus.$on('changeParams', (data: any) => {
    queryParams.value = {
      ...queryParams.value,
      ...data,
      current: 1,
    }
    getList()
  })
  getList()
})

/**
 * 将工时转换为天和小时的组合（每天按8小时计算）
 * @param hours 总工时（支持小数，如7.5）
 * @returns 格式化的字符串，例如 "1天1小时" 或 "7.5小时"
 */
const convertHoursToDaysHours = (hours: number): string => {
  // 计算完整的天数和剩余小时
  const days: number = Math.floor(hours / 24)
  const remainingHours: number = hours % 24

  // 截断到一位小数（直接丢弃第二位及之后的小数）
  const formattedHours = Math.floor(remainingHours * 10) / 10

  // 构建结果字符串
  let result: string[] = []
  if (days > 0) result.push(`${days}天`)
  if (formattedHours > 0) result.push(`${formattedHours}小时`)

  // 处理边界情况（如0小时）
  return result.join('') || '0小时'
}

// 输出：1天1.4小时

const handleSizeChange = (val: number) => {
  queryParams.value.size = val
  getList()
}
const handleCurrentChange = (val: number) => {
  queryParams.value.current = val
  getList()
}

/**
 * 节点按钮
 */
const statusLabelMaps: { [key: number]: string } = {
  1: '未启动',
  2: '已启动',
  3: '审核中',
  4: '已完成',
  5: '已延迟',
  6: '已驳回',
  7: '已终止',
}

/**
 * 节点状态
 */
const getClass = computed(() => (nodeStatus: number) => {
  switch (nodeStatus) {
    case 1:
      return 'un_start'
    case 2:
      return 'start'
    case 3:
      return 'apply'
    case 4:
      return 'complete'
    case 5:
      return 'delay'
    case 6:
      return 'reject'
    default:
      break
  }
})

// 延迟
const delayDialogVisible = ref(false)
const delayText = ref('')

const currentNode = ref<Record>()
const nodeType = ref('')
const showDelayDialog = (row: any, type?: string) => {
  delayDialogVisible.value = true
  currentNode.value = row
  nodeType.value = type || ''
}
const delay = async () => {
  if (!currentNode.value?.id) {
    return
  }
  try {
    delayDialogVisible.value = false
    const { success } = await operationApi({
      nodeId: currentNode.value.id,
      nodeStatus:
        nodeType.value == 'start' ? StatusEnum.START : StatusEnum.APPLY,
      description: delayText.value,
    })
    if (success) {
      getList()
      ElMessage.success('节点延时成功')
    }
  } catch (error) {
    console.log(error)
  }
}

const submit = async (row: Record) => {
  if (!row?.id) {
    return
  }
  try {
    const { success, msg } = await operationApi({
      nodeId: row.id,
      nodeStatus: StatusEnum.APPLY,
    })
    if (success) {
      getList()
      ElMessage.success('节点更新成功')
    } else {
      ElMessage.error(msg)
    }
  } catch (error) {
    console.log(error)
  }
}

const start = async (row: Record) => {
  if (!row?.id) {
    return
  }

  const currentTime = new Date().getTime()
  const latestStartTime = new Date(row.scheduledStartTime).getTime()
  if (currentTime > latestStartTime) {
    ElMessage.warning('请选择延迟原因')
    return showDelayDialog(row, 'start')
  }

  try {
    const { success } = await operationApi({
      nodeId: row.id,
      nodeStatus: StatusEnum.START,
    })
    if (success) {
      getList()
      ElMessage.success('节点已开始')
    }
  } catch (error) {
    console.log(error)
  }
}

/**
 * 跳转
 */
const goto = (row: Record) => {
  console.log(row, 'row')

  appStore.setGotoFlowInfo({
    ...row,
    reqId: row.id,
  })
  router.push('/system/flow')
}
</script>

<style lang="scss" scoped>
.examine-table {
  height: 100%;
}

:deep(.el-pagination) {
  display: flex;
  justify-content: center;
  height: 40px;
  text-align: center;
}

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

:deep(.vxe-body--row) {
  .vxe-cell {
    max-height: none !important;
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c3c7 !important;
    border-radius: 10px;
  }
}

.un_start {
  color: #808080;
}

.start {
  color: #2a82e4;
}

.apply {
  color: #6b823b;
}

.complete {
  color: #63ba86;
}

.delay {
  color: #ff8d1a;
}

.reject {
  color: #d43030;
}

.description {
  display: flex;
  align-items: center;

  .text-container {
    display: inline-block;
    width: 180px; /* 设置容器的宽度 */
    word-wrap: break-word; /* 允许长单词或 URL 换行 */
    overflow-wrap: break-word; /* 现代浏览器推荐使用 overflow-wrap */
    white-space: normal; /* 默认值，允许文本换行 */
  }
}
</style>
