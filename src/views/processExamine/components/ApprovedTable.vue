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
      :scroll-x="{ enabled: true, gt: 0 }"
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
            <span style="color: blue">{{
              convertHoursToDaysHours(row.workDuration)
            }}</span>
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
              {{ row.scheduledLastStartTime }} (开始)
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
              <span style="color: blue">{{
                convertHoursToDaysHours(row.actualWorkDuration)
              }}</span>
            </div>
            <div v-if="row.actualEndTime">{{ row.actualEndTime }} (结束)</div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="description" title="状态" width="80">
        <template #default="{ row }">
          <span class="node-status" :class="getClass(row.nodeStatus)">{{
            row.nodeStatus == 4 ? '已审批' : statusLabelMaps[row.nodeStatus]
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
  </div>
</template>

<script lang="ts" setup>
import { geCompleteNode } from '@/api/processExamine/index'
import { Record } from '@/api/processExamine/types'
import { useAppStore } from '@/store/modules/app'
import Bus from '@/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { computed, onBeforeMount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { getClass, statusLabelMaps } from '../config/index'

const appStore = useAppStore()
const router = useRouter()

const Table = ref()
const { height } = useElementSize(Table)

const tableHeight = computed(() => {
  return height.value - 110
})

const total = ref(0)
const loading = ref(true)
const debounceGetList = debounce(async () => {
  try {
    const res = await geCompleteNode()

    console.log(res, 'res----')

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

const getList = () => {
  loading.value = true
  debounceGetList()
}

const queryParams = ref({
  current: 1,
  size: 10,
})

onBeforeMount(() => {
  Bus.$off('changeParams')
  Bus.$on('changeParams', (data: any) => {
    queryParams.value = {
      ...queryParams.value,
      ...data,
      current: 1,
    }
    getList()
  })
})

const handleSizeChange = (val: number) => {
  queryParams.value.size = val
  getList()
}
const handleCurrentChange = (val: number) => {
  queryParams.value.current = val
  getList()
}

onMounted(() => {
  console.log('onMounted')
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

const tableData = ref<Record[]>([])

/**
 * 跳转
 */
const goto = (row: Record) => {
  console.log(row)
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
:deep(.vxe-table--body-inner-wrapper) {
  overflow-x: auto;
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
    background-color: #1c1e23;
  }

  &::-webkit-scrollbar-thumb {
    background: #525252 !important;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
    // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
  }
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
