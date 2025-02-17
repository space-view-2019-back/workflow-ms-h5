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
      :loading="loading"
    >
      <vxe-column type="seq" width="70" title="序号"></vxe-column>
      <vxe-column field="processName" title="流程"></vxe-column>
      <vxe-column field="name" title="节点"></vxe-column>
      <vxe-column field="handleUser" title="责任人"></vxe-column>
      <vxe-column field="applyUser" title="审核人"></vxe-column>
      <vxe-column field="scheduledStartTime" title="最早时间" width="180">
        <template #default="{ row }">
          <div>
            <div v-if="row.scheduledStartTime">
              {{ row.scheduledStartTime }} (起)
            </div>
            工时: <span style="color: blue">{{ row.workDuration }}</span>
            <div v-if="row.scheduledEndTime">
              {{ row.scheduledEndTime }} (始)
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="scheduledLastStartTime" title="最晚时间" width="180">
        <template #default="{ row }">
          <div>
            <div v-if="row.scheduledLastStartTime">
              {{ row.scheduledLastStartTime }} (起)
            </div>
            <div v-if="row.scheduledLastEndTime">
              {{ row.scheduledLastEndTime }} (始)
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="actualStartTime" title="开始时间" width="180">
        <template #default="{ row }">
          <div>
            <div v-if="row.actualStartTime">{{ row.actualStartTime }} (起)</div>
            <div v-if="row.actualWorkDuration">
              工时:
              <span style="color: blue">{{ row.actualWorkDuration }}</span>
            </div>
            <div v-if="row.actualEndTime">{{ row.actualEndTime }} (始)</div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="description" title="状态">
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
      <vxe-column field="operate" title="操作">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            v-if="row.nodeStatus == 3"
            @click="showDelayDialog(row)"
            >驳回</el-button
          >
          <el-button
            link
            type="primary"
            v-if="row.nodeStatus == 3"
            @click="done(row)"
            >确认</el-button
          >
        </template>
      </vxe-column>
    </vxe-table>
    <el-pagination
      layout="total, sizes, prev, pager, next"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <!-- 驳回弹窗 -->
    <el-dialog v-model="refuseDialogVisible" title="理由" width="380">
      <el-input
        v-model="refuseText"
        placeholder="请输入驳回理由"
        :autosize="{ minRows: 6 }"
        type="textarea"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="refuseDialogVisible = false">取消</el-button>
          <el-button @click="refuse" type="primary" :disabled="!refuseText"
            >确定</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { operationApi } from '@/api/node'
import { getProcessApplyList } from '@/api/processExamine/index'
import { Record } from '@/api/processExamine/types'
import Bus from '@/utils/eventbus'
import { StatusEnum } from '@/views/flow/types'
import { useElementSize } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { debounce } from 'lodash-es'
import { computed, onBeforeMount, onMounted, ref } from 'vue'

import { getClass, statusLabelMaps } from '../config/index'

const Table = ref()
const { height } = useElementSize(Table)

const tableHeight = computed(() => {
  return height.value - 110
})

const total = ref(0)
const loading = ref(true)
const debounceGetList = debounce(async () => {
  try {
    const res = await getProcessApplyList({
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
  getList()
})

const tableData = ref<Record[]>([])

/**
 * 驳回
 */
const refuseDialogVisible = ref(false)
const currentNode = ref<Record>()
const refuseText = ref('')
const showDelayDialog = (row: any) => {
  refuseDialogVisible.value = true
  currentNode.value = row
}
const refuse = async () => {
  if (!currentNode.value?.id) {
    return
  }
  try {
    refuseDialogVisible.value = false
    const { success } = await operationApi({
      nodeId: currentNode.value.id,
      nodeStatus: StatusEnum.REJECT,
      description: refuseText.value,
    })
    if (success) {
      getList()

      refuseText.value = ''
      refuseDialogVisible.value = false
      ElMessage.success('状态更新成功')
    }
  } catch (error) {
    console.log(error)
  }
}

/**
 * 完成
 */
const done = async (row: Record) => {
  if (!row?.id) {
    return
  }
  try {
    const { success } = await operationApi({
      nodeId: row.id,
      nodeStatus: StatusEnum.COMPLETE,
    })
    if (success) {
      getList()
      ElMessage.success('节点更新成功')
    }
  } catch (error) {
    console.log(error)
  }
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
