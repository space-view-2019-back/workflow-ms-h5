<template>
  <div class="drawer-content" ref="drawRef" @mousewheel="scrollChange">
    <div class="node-info-title">节点信息</div>
    <el-form :model="form" label-width="110px" label-position="left">
      <el-form-item label="类型：">
        <el-select
          :model-value="form.nodeType"
          @change="changeSubType"
          :disabled="!user.isSYS_MANAGE"
        >
          <el-option label="技术工作节点" :value="NodeTypeEnum.TECHNOLOGY" />
          <el-option label="质量工作节点" :value="NodeTypeEnum.QUALITY" />
          <el-option label="里程碑" :value="NodeTypeEnum.MILEPOST" />
        </el-select>
      </el-form-item>
      <el-form-item
        label="流程专业组："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span>{{ defaultConfig?.techGroup }}</span>
      </el-form-item>
      <el-form-item label="名称：">
        <el-input
          v-model="form.name"
          @change="changeProcessName"
          :disabled="!user.isSYS_MANAGE"
        >
          <template
            #append
            v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
          >
            <el-icon class="star" v-if="nodeDetails.techGroupType === 'star'"
              ><StarFilled
            /></el-icon>
            <div
              class="triangle"
              v-else-if="nodeDetails.techGroupType === 'triangle'"
            ></div>
            <div class="square" v-else></div> </template
        ></el-input>
      </el-form-item>
      <el-form-item
        label="节点属性："
        class="node-attribute"
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <div class="node-attribute-content">
          <div class="square-inner flex">
            <div class="item">
              <div>预计最早开始时间</div>
              <div
                v-for="item in nodeDetails.scheduledStartTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div class="duty-user">
                <span>责任人</span>
                <el-select
                  :model-value="currentDutyUser.id"
                  placeholder="请选择责任人"
                  @change="changeDutyPerson"
                  :disabled="!user.isSYS_MANAGE"
                  filterable
                >
                  <el-option
                    v-for="item in dutyUserList"
                    :key="item.id"
                    :label="item.nickname"
                    :value="item.id"
                  />
                </el-select>
              </div>
              <div class="approveUser">
                <span>审核人</span>
                <el-select
                  :model-value="approveUser?.id"
                  placeholder="请选审核人"
                  @change="changeApprover"
                  :disabled="!user.isSYS_MANAGE"
                  filterable
                >
                  <el-option
                    v-for="item in approverList"
                    :key="item.id"
                    :label="item.nickname"
                    :value="item.id"
                  />
                </el-select>
              </div>
              <div>
                <div>责任人专业组</div>
                <div class="progroup">
                  <el-tooltip
                    effect="dark"
                    :content="currentDutyUser.proGroupName"
                    placement="top-start"
                  >
                    <span>{{ getAbbrName(currentDutyUser.proGroupName) }}</span>
                  </el-tooltip>
                </div>
              </div>
            </div>
            <div class="item">
              <div>预计最早结束时间</div>
              <div
                v-for="item in nodeDetails.scheduledEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>预计最晚开始时间</div>
              <div
                v-for="item in nodeDetails.scheduledLastStartTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="estimated-duration item" v-loading="durationLoading">
              <div>预计工期</div>
              <div class="estimated-duration-days">
                <el-input-number
                  :model-value="estimatedDuration.days"
                  :min="0"
                  :max="9999"
                  controls-position="right"
                  @change="changeWorkDuration($event, 'day')"
                  :disabled="!user.isSYS_MANAGE"
                />
                <span>天</span>
              </div>
              <div class="estimated-duration-hours">
                <el-input-number
                  :model-value="estimatedDuration.hours"
                  :min="0"
                  :max="23"
                  controls-position="right"
                  @change="changeWorkDuration($event, 'hour')"
                  :disabled="!user.isSYS_MANAGE"
                />
                <span>时</span>
              </div>
            </div>
            <div class="item">
              <div>预计最晚结束时间</div>
              <div
                v-for="item in nodeDetails.scheduledLastEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>实际开始时间</div>
              <div
                v-for="item in nodeDetails.actualStartTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>实际工期</div>
              <div>{{ actualDuration }}</div>
            </div>
            <div class="item">
              <div>实际结束时间</div>
              <div
                v-for="item in nodeDetails.actualEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
          </div>
        </div>
      </el-form-item>
      <el-form-item
        label="节点状态："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span class="node-status" :class="getClass(nodeDetails.nodeStatus)">{{
          getNodeText
        }}</span>
      </el-form-item>
      <el-form-item
        label="是否接入："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <el-switch
          :model-value="form.accessStatus"
          :active-value="AccessStatusEnum.ACCESS"
          :inactive-value="AccessStatusEnum.NO_ACCESS"
          @change="changeAccessStatus"
          v-loading="accessStatusLoading"
        ></el-switch>
      </el-form-item>
      <el-form-item
        label="关联子流程："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span class="associated-subprocess">关联子流程</span>
      </el-form-item>
      <el-form-item
        label="关联其他流程："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span class="other-node">关联其他节点</span>
      </el-form-item>
    </el-form>
    <div
      style="text-align: right"
      v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      class="status-btns"
    >
      <el-button
        type="warning"
        @click="handleWarningStatus"
        v-if="getWarningButtonText && getAuth"
        :disabled="statusLoading"
        >{{ getWarningButtonText }}</el-button
      >
      <el-button
        color="#0c419a"
        type="primary"
        @click="handleNodeStatus"
        :loading="statusLoading"
        v-if="getAuth"
        >{{ getButtonText }}</el-button
      >
    </div>
    <NodeLogs
      :node-logs="nodeLogs"
      v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
    />
  </div>

  <!-- 驳回弹窗 -->
  <el-dialog v-model="refuseDialogVisible" title="理由" width="30%">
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

  <!-- 延迟弹窗 -->
  <el-dialog v-model="delayDialogVisible" title="延迟原因" width="30%">
    <el-select
      v-model="delayText"
      class="m-2"
      placeholder="请选择延迟原因"
      size="large"
    >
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

  <el-dialog
    v-model="updateDialogVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    title="提示"
    width="30%"
  >
    <span style="font-size: 16px">当前节点信息不是最新，请立即刷新后操作</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="updateProcess" type="primary">确定</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 回到顶部/底部 -->
  <div class="home-or-end" v-if="homeAndEndVisible">
    <el-button color="#c0c0c0" @click="scroll('home')" :icon="Top" />
    <el-button color="#c0c0c0" @click="scroll('end')" :icon="Bottom" />
  </div>
</template>

<script setup lang="ts">
import { User } from '@/api/auth/types'
import { getServerTimeApi } from '@/api/basic'
import { getNodeListApi, getNodeLogsApi } from '@/api/node'
import { NodeLogsType } from '@/api/node/types'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import dateUtil from '@/utils/dateUtil'
import { Bottom, StarFilled, Top } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { PropType, computed, ref, watch } from 'vue'

import { Card, createEmptyUser, useMaps } from '../hooks'
import { useNode, useNodeUtil } from '../hooks/useNode'
import { useProcess } from '../hooks/useProcess'
import {
  AccessStatusEnum,
  GroupTypeEnum,
  NodeTypeEnum,
  StatusEnum,
  TechGroupTypeEnum,
  statusKeys,
  statusWarningKeys,
} from '../types'
import NodeLogs from './NodeLogs.vue'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const { updateNodeList, operation, isNodeLatest } = useNode()
const { updateFlowTime, updateBranchUpdateTime, updateAllNodeUpdateTime } =
  useProcess()
const { getCardAndBranchByCardId } = useNodeUtil()

const props = defineProps({
  nodeDetails: { required: true, type: Object as PropType<Card> },
})

const { statusLabelMaps, statusButtonMaps, statusWarningButtonMaps } = useMaps()

/**
 * 节点按钮
 */
const getNodeText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus
  return statusLabelMaps[nodeStatus as statusKeys]
})
const getWarningButtonText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus
  return statusWarningButtonMaps[nodeStatus as statusWarningKeys]
})

const getAuth = computed(() => {
  if (user.isSYS_MANAGE) {
    return true
  }

  const nodeStatus = props.nodeDetails.nodeStatus
  const dutyUserId = props.nodeDetails.dutyUser.id
  const approveId = props.nodeDetails.approveUser.id

  if (nodeStatus === StatusEnum.UN_START && dutyUserId === user.id) {
    return true
  } else if (nodeStatus === StatusEnum.START && dutyUserId === user.id) {
    return true
  } else if (nodeStatus === StatusEnum.APPLY && user.id === approveId) {
    return true
  } else if (nodeStatus === StatusEnum.COMPLETE && user.isSYS_MANAGE) {
    return true
  } else if (nodeStatus === StatusEnum.DELAY && dutyUserId === user.id) {
    return true
  } else if (nodeStatus === StatusEnum.REJECT && dutyUserId === user.id) {
    return true
  }
  return false
})
const getButtonText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus
  return statusButtonMaps[nodeStatus as statusKeys]
})

/**
 * 修改节点状态
 * 只影响分支状态
 */
const statusLoading = ref(false)
const handleNodeStatus = async () => {
  if (!props.nodeDetails?.dutyUser?.id) {
    ElMessage.error('责任人未选择')
    return
  }
  statusLoading.value = true
  try {
    const { card: cardRef } = getCardAndBranchByCardId(
      workFlowStore.flowMainData,
      props.nodeDetails.id!
    )
    if (!cardRef) {
      statusLoading.value = false
      return
    }
    if (props.nodeDetails.parentId) {
      // 如果点击分支内的节点
      const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData)
      const { branch, card } = getCardAndBranchByCardId(
        cloneFlowMainData,
        props.nodeDetails.id!
      )
      // tempNode结果可能跟为card或branch
      const tempNode = await changeStatus(card, true, branch)
      if (!tempNode) return

      const { success: statusSuccess, info } = await operation(card)
      if (statusSuccess) {
        // 状态更新成功之后，刷新实际开始时间和实际结束时间

        cardRef.actualStartTime = info.actualStartTime
        cardRef.actualEndTime = info.actualEndTime
        cardRef.updateTime = info.updateTime

        const { branch } = getCardAndBranchByCardId(
          workFlowStore.flowMainData,
          props.nodeDetails.id!
        )
        const node = await changeStatus(props.nodeDetails, true, branch)
        const isNotStatusAccessChanged = true
        const { success: listSuccess, info: updateInfo } = await updateNodeList(
          node,
          isNotStatusAccessChanged
        )
        if (!listSuccess) return
        if (node.groupType === GroupTypeEnum.BRANCH) {
          updateBranchUpdateTime(branch, updateInfo)
        } else {
          cardRef.updateTime = updateInfo[card!.fakeId].updateTime
        }
        ElMessage.success('状态更新成功')
        getNodeLogs(props.nodeDetails.id!)
      } else if (
        props.nodeDetails.nodeStatus === StatusEnum.UN_START ||
        props.nodeDetails.nodeStatus === StatusEnum.START ||
        props.nodeDetails.nodeStatus === StatusEnum.REJECT
      ) {
        // 点击启动时，如果发生延迟时
        delayDialogVisible.value = true
      }
    } else {
      // 如果点击的不是分支内部节点, 不影响分支tempNode为card
      const tempNode = await changeStatus(
        cloneDeep(props.nodeDetails),
        false,
        null
      )
      if (!tempNode) return
      const { success: statusSuccess, info } = await operation(tempNode)
      if (statusSuccess) {
        // 状态更新完成之后，刷新状态和时间
        cardRef.nodeStatus = info.nodeStatus
        cardRef.actualStartTime = info.actualStartTime
        cardRef.actualEndTime = info.actualEndTime
        cardRef.updateTime = info.updateTime
        ElMessage.success('状态更新成功')
        getNodeLogs(props.nodeDetails.id)
      } else if (
        props.nodeDetails.nodeStatus === StatusEnum.UN_START ||
        props.nodeDetails.nodeStatus === StatusEnum.START ||
        props.nodeDetails.nodeStatus === StatusEnum.REJECT
      ) {
        // 点击启动时，如果发生延迟时
        delayDialogVisible.value = true
      }
    }
  } finally {
    statusLoading.value = false
  }
}
/**
 * 修改节点内容，并更新最新状态
 * @param nodeDetails 节点信息
 * @param inBranch 是否在分之内
 * @param branch 所在分支
 */
async function changeStatus(nodeDetails: any, inBranch: boolean, branch: any) {
  const promise = await isNodeLatest(nodeDetails)
  // 如果不是最新数据，需要刷新
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  let nodeStatus = nodeDetails.nodeStatus
  if (nodeStatus === StatusEnum.UN_START) {
    // 未开始 =》 启动, 分支状态不更新
    // 不再需要判断前一个节点是否完成
    // let preNodeStatus = judgePreviousNodeCompletedOrNot(
    //   workFlowStore.flowMainData,
    //   nodeDetails
    // )
    // if (preNodeStatus !== StatusEnum.COMPLETE) {
    //   ElMessage.error('前一个节点未完成')
    //   return
    // }
    nodeDetails.nodeStatus = StatusEnum.START
    return nodeDetails
  } else if (
    nodeStatus === StatusEnum.START ||
    nodeStatus === StatusEnum.REJECT
  ) {
    nodeDetails.nodeStatus = StatusEnum.APPLY
    return nodeDetails
  } else if (nodeStatus === StatusEnum.APPLY) {
    nodeDetails.nodeStatus = StatusEnum.COMPLETE
    if (inBranch) {
      // 需要更新branch状态，不考虑前置节点状态时，这里取消更新分支状态
      // computedBranchStatus(branch)
      return branch
    } else {
      // 分支外部的card，不需要更新分支
      return nodeDetails
    }
  } else if (nodeStatus === StatusEnum.COMPLETE) {
    nodeDetails.nodeStatus = StatusEnum.UN_START
    // nodeDetails.actualStartTime = null;
    // nodeDetails.actualEndTime = null;
    if (inBranch) {
      // 需要更新branch状态，不考虑前置节点状态时，这里取消更新分支状态
      // computedBranchStatus(branch)
      return branch
    } else {
      // 分支外部的card，不需要更新分支
      return nodeDetails
    }
  }
}

/**
 * 处理延迟和驳回
 */
const handleWarningStatus = async () => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  if (getWarningButtonText.value === '延迟节点') {
    delayDialogVisible.value = true
  } else if (getWarningButtonText.value === '驳回节点') {
    refuseDialogVisible.value = true
  }
}

const approverList = computed(() => workFlowStore.approverList)
const dutyUserList = computed(() => workFlowStore.dutyUserList)
const defaultConfig = computed(() => workFlowStore.defaultConfig)
const userIdInfoMaps = computed(() => workFlowStore.userIdInfoMaps)

interface FormType {
  nodeType: NodeTypeEnum
  techGroup: TechGroupTypeEnum
  name: string
  accessStatus: AccessStatusEnum
}
const form = ref<FormType>({
  nodeType: NodeTypeEnum.DEFAULT, // 类型
  techGroup: TechGroupTypeEnum.SQUARE, // 流程的专业组
  name: '', // 名称
  accessStatus: AccessStatusEnum.ACCESS, // 接入状态 1-接入 0-不接入
})

const currentDutyUser = ref({
  id: '',
  proGroupName: '', // 当前责任人的专业组
})

/**
 * 获取缩写名称
 */
const getAbbrName = computed(() => (name: string) => {
  if (!name) return
  if (name.startsWith(',')) {
    name = name.slice(1)
  }
  if (name.length > 10) {
    return name.slice(0, 10) + '...'
  } else {
    return name
  }
})

/**
 * 如果点击新的节点，重新初始化抽屉内容
 */
const initForm = (newValue: any) => {
  // 获取日志
  getNodeLogs(newValue.id)
  const { card } = getCardAndBranchByCardId(
    workFlowStore.flowMainData,
    props.nodeDetails.id!
  )
  if (!card) return
  // approver和dutyUser为空时，创建空对象
  if (!props.nodeDetails.approveUser) {
    card.approveUser = createEmptyUser()
  }
  if (!props.nodeDetails.dutyUser) {
    card.dutyUser = createEmptyUser()
  }

  // 回显工期
  let workDuration = Number(props.nodeDetails.workDuration || 0)
  estimatedDuration.value.days = Math.floor(workDuration / 24)
  estimatedDuration.value.hours = workDuration % 24

  // 设置默认审核人
  if (!props.nodeDetails.approveUser.id) {
    let currentApprover =
      userIdInfoMaps.value[defaultConfig.value!.defApplyUserId]
    currentApprover && (approveUser.value = { ...currentApprover })
    card.approveUser = { ...currentApprover }
  } else if (props.nodeDetails.approveUser) {
    approveUser.value = { ...props.nodeDetails.approveUser }
  }

  // 表单回显
  form.value.nodeType = newValue.nodeType
  form.value.techGroup = defaultConfig.value!.techGroup
  form.value.name = props.nodeDetails.name
  form.value.accessStatus = props.nodeDetails.accessStatus

  // 当前责任人备份
  const dutyUser = userIdInfoMaps.value[props.nodeDetails.dutyUser.id]
  currentDutyUser.value.id = dutyUser?.id
  currentDutyUser.value.proGroupName = dutyUser?.techGroup
}

/**
 * 修改流程名称
 */
const changeProcessName = async (value: string) => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  let cloneNode = cloneDeep(props.nodeDetails)
  cloneNode.name = value
  const isNotStatusAccessChanged = true
  const { success, info } = await updateNodeList(
    cloneNode,
    isNotStatusAccessChanged
  )
  if (success) {
    const { card } = getCardAndBranchByCardId(
      workFlowStore.flowMainData,
      props.nodeDetails.id!
    )
    card!.name = value
    card!.updateTime = info[props.nodeDetails.fakeId].updateTime
    ElMessage.success('名称更新成功')
  }
}

/**
 * 修改接入状态
 */
const accessStatusLoading = ref(false)
const changeAccessStatus = async (val: string | number | boolean) => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  const accessStatus: AccessStatusEnum = Number(val) as AccessStatusEnum
  accessStatusLoading.value = true
  const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData)
  const { card } = getCardAndBranchByCardId(
    cloneFlowMainData,
    props.nodeDetails.id!
  )
  card!.accessStatus = accessStatus
  const tempFlowMainDate = updateFlowTime(cloneFlowMainData)
  const isNotStatusAccessChanged = false
  const { success, info } = await updateNodeList(
    tempFlowMainDate,
    isNotStatusAccessChanged
  )
  if (success) {
    const { card: cardRef } = getCardAndBranchByCardId(
      workFlowStore.flowMainData,
      props.nodeDetails.id!
    )
    form.value.accessStatus = accessStatus
    cardRef!.accessStatus = accessStatus
    updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
    updateFlowTime(workFlowStore.flowMainData)
    ElMessage.success('接入状态更新成功')
    getNodeLogs(props.nodeDetails.id)
  }
  accessStatusLoading.value = false
  // const nodeId = props.nodeDetails.id!
  // const { success } = await setNodeAccessApi(accessStatus, nodeId)
  // if (success) {
  //   const { card } = getCardAndBranchByCardId(
  //     workFlowStore.flowMainData,
  //     props.nodeDetails.id!
  //   )
  //   form.value.accessStatus = accessStatus
  //   card!.accessStatus = accessStatus
  //   ElMessage.success('接入状态更新成功')
  // }
  // accessStatusLoading.value = false
}

const changeSubType = async (value: NodeTypeEnum) => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData)
  const { branch, card } = getCardAndBranchByCardId(
    cloneFlowMainData,
    props.nodeDetails.id!
  )
  const { card: cardRef } = getCardAndBranchByCardId(
    workFlowStore.flowMainData,
    props.nodeDetails.id!
  )

  card!.nodeType = value
  setTechGroupType(card)
  const isNotStatusAccessChanged = true
  // 分支内修改类型时，需重新计算分支状态（不考虑前置节点状态时，这里不再更新分支状态）
  // branch && computedBranchStatus(branch)
  if (value === NodeTypeEnum.MILEPOST) {
    card!.workDuration = 0
    const tempFlowMainDate = updateFlowTime(cloneFlowMainData)
    const { success, info } = await updateNodeList(
      tempFlowMainDate,
      isNotStatusAccessChanged
    )
    if (success) {
      ElMessage.success('类型更新成功')
      estimatedDuration.value.days = 0
      estimatedDuration.value.hours = 0
      cardRef!.nodeType = value
      cardRef!.workDuration = 0
      form.value.nodeType = value
      setTechGroupType(cardRef)
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
      updateFlowTime(workFlowStore.flowMainData)
      // branch && computedBranchStatus(branchRaw)
      console.log(workFlowStore.flowMainData)
    }
  } else {
    if (branch) {
      const { success, info } = await updateNodeList(
        branch,
        isNotStatusAccessChanged
      )
      if (success) {
        const { branch } = getCardAndBranchByCardId(
          workFlowStore.flowMainData,
          props.nodeDetails.id!
        )
        updateBranchUpdateTime(branch, info)
        // computedBranchStatus(branch)
        cardRef!.nodeType = value
        form.value.nodeType = value
        ElMessage.success('类型更新成功')
        setTechGroupType(cardRef)
      }
    } else {
      const { success, info } = await updateNodeList(
        card,
        isNotStatusAccessChanged
      )
      if (success) {
        if (info[props.nodeDetails.fakeId]) {
          cardRef!.updateTime = info[props.nodeDetails.fakeId].updateTime
        }
        cardRef!.nodeType = value
        form.value.nodeType = value
        ElMessage.success('类型更新成功')
        setTechGroupType(cardRef)
      }
    }
  }
}

/**
 * 修改责任人
 * @param value 责任人id
 */
const changeDutyPerson = async (value: string) => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  let cloneNodeDetails = cloneDeep(props.nodeDetails)
  const dutyUser = userIdInfoMaps.value[value]
  if (!dutyUser) return
  cloneNodeDetails.dutyUser = { ...dutyUser }
  setTechGroupType(cloneNodeDetails)
  const isNotStatusAccessChanged = true
  const { success, info } = await updateNodeList(
    cloneNodeDetails,
    isNotStatusAccessChanged
  )
  if (success) {
    const { card } = getCardAndBranchByCardId(
      workFlowStore.flowMainData,
      props.nodeDetails.id!
    )
    if (!card) return
    card.dutyUser = { ...dutyUser }
    currentDutyUser.value.id = value
    currentDutyUser.value.proGroupName = dutyUser.techGroup
    card.updateTime = info[props.nodeDetails.fakeId].updateTime
    setTechGroupType(card)
    ElMessage.success('责任人更新成功')
    getNodeLogs(props.nodeDetails.id)
  }
}

/**
 * 审核人
 */
const approveUser = ref<User>()
const changeApprover = async (id: string) => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  const currentApprover = approverList.value.find((e) => {
    return e.id === id
  })

  let cloneNodeDetails = cloneDeep(props.nodeDetails)
  cloneNodeDetails.approveUser = currentApprover
  const isNotStatusAccessChanged = true
  const { success, info } = await updateNodeList(
    cloneNodeDetails,
    isNotStatusAccessChanged
  )
  if (success) {
    const { card } = getCardAndBranchByCardId(
      workFlowStore.flowMainData,
      props.nodeDetails.id!
    )
    currentApprover && (approveUser.value = { ...currentApprover })
    card!.approveUser = { ...currentApprover }
    card!.updateTime = info[props.nodeDetails.fakeId].updateTime
    ElMessage.success('审核人更新成功')
    getNodeLogs(props.nodeDetails.id)
  }
}

/**
 * 节点状态
 */
const getClass = computed(() => (nodeStatus: StatusEnum) => {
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

/**
 * 根据card自动设置专业组类型
 */
function setTechGroupType(card: any) {
  if (form.value.nodeType === NodeTypeEnum.QUALITY) {
    card.techGroupType = TechGroupTypeEnum.TRIANGLE
  } else if (
    form.value.techGroup &&
    card.dutyUser.techGroup?.includes(form.value.techGroup)
  ) {
    card.techGroupType = TechGroupTypeEnum.STAR
  } else {
    card.techGroupType = TechGroupTypeEnum.SQUARE
  }
}

/**
 * 实际工期
 */
const actualDuration = computed(() => {
  let actualStartTime = props.nodeDetails.actualStartTime
  let actualEndTime = props.nodeDetails.actualEndTime
  if (!actualStartTime || !actualEndTime) return
  let duration = dateUtil.duration(actualStartTime, actualEndTime, 'hours')
  const days = Math.floor(duration / 24) || 0
  const hours = duration % 24 || 0
  return `${days}天${hours}小时`
})

/**
 * 预计工期
 */
const estimatedDuration = ref({
  days: 0,
  hours: 0,
})
const durationLoading = ref(false)
const changeWorkDuration = async (
  value: number | undefined,
  type: 'day' | 'hour'
) => {
  durationLoading.value = true
  try {
    const promise = await isNodeLatest(props.nodeDetails)
    if (promise && !promise.isLatest) {
      updateDialogVisible.value = true
      return
    }
    const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData)
    const { card } = getCardAndBranchByCardId(
      cloneFlowMainData,
      props.nodeDetails.id!
    )
    let workDuration = 0
    if (type === 'day') {
      workDuration = (value || 0) * 24 + estimatedDuration.value.hours
    } else {
      workDuration = estimatedDuration.value.days * 24 + (value || 0)
    }
    card!.workDuration = workDuration
    const tempFlowMainDate = updateFlowTime(cloneFlowMainData)
    const isNotStatusAccessChanged = true
    const { success, info } = await updateNodeList(
      tempFlowMainDate,
      isNotStatusAccessChanged
    )
    if (success) {
      const { card: cardRef } = getCardAndBranchByCardId(
        workFlowStore.flowMainData,
        props.nodeDetails.id!
      )
      cardRef!.workDuration = workDuration
      if (type === 'day') {
        estimatedDuration.value.days = value || 0
      } else {
        estimatedDuration.value.hours = value || 0
      }
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
      updateFlowTime(workFlowStore.flowMainData)
      ElMessage.success('工期更新成功')
    }
  } finally {
    durationLoading.value = false
  }
}

/**
 * 驳回
 */
const refuseDialogVisible = ref(false)
const refuseText = ref('')
const refuse = async () => {
  const cloneNodeDetails = cloneDeep(props.nodeDetails)
  cloneNodeDetails.nodeStatus = StatusEnum.REJECT
  const { success: statusSuccess, info } = await operation(
    cloneNodeDetails,
    refuseText.value
  )
  const { card } = getCardAndBranchByCardId(
    workFlowStore.flowMainData,
    props.nodeDetails.id!
  )
  card!.nodeStatus = info.nodeStatus
  card!.updateTime = info.updateTime
  if (!statusSuccess) return
  refuseText.value = ''
  refuseDialogVisible.value = false
  ElMessage.success('状态更新成功')
  getNodeLogs(props.nodeDetails.id)
}

// 延迟
const delayDialogVisible = ref(false)
const delayText = ref('')
const delay = async () => {
  const cloneNodeDetails = cloneDeep(props.nodeDetails)
  const { success, info } = await getServerTimeApi()
  if (!success) return
  const { card } = getCardAndBranchByCardId(
    workFlowStore.flowMainData,
    props.nodeDetails.id!
  )
  if (!card) return
  if (props.nodeDetails.nodeStatus === StatusEnum.UN_START) {
    // 启动节点时发生延迟
    cloneNodeDetails.nodeStatus = StatusEnum.START
    cloneNodeDetails.actualStartTime = info
    const { success: operationSuccess, info: operateInfo } = await operation(
      cloneNodeDetails,
      delayText.value
    )
    if (operationSuccess) {
      card.actualStartTime = operateInfo.actualStartTime
      card.nodeStatus = operateInfo.nodeStatus
      card.updateTime = operateInfo.updateTime
      ElMessage.success('状态更新成功')
      getNodeLogs(props.nodeDetails.id)
    }
  } else if (
    card.nodeStatus === StatusEnum.START ||
    card.nodeStatus === StatusEnum.REJECT
  ) {
    cloneNodeDetails.nodeStatus = StatusEnum.APPLY
    cloneNodeDetails.actualStartTime = info
    const { success: operationSuccess, info: operateInfo } = await operation(
      cloneNodeDetails,
      delayText.value
    )
    if (operationSuccess) {
      card.nodeStatus = operateInfo.nodeStatus
      card.updateTime = operateInfo.updateTime
      card.actualEndTime = operateInfo.actualEndTime
      ElMessage.success('状态更新成功')
      getNodeLogs(props.nodeDetails.id)
    }
  }
  delayText.value = ''
  delayDialogVisible.value = false
}

/**
 * 日志
 */
const nodeLogs = ref<NodeLogsType[]>([])
const getNodeLogs = async (id: string | undefined) => {
  if (!id) return
  const { success, info } = await getNodeLogsApi(id)
  if (success) {
    nodeLogs.value = info
  }
}

/**
 * 滚动到顶部和底部
 */
const homeAndEndVisible = ref(false)
const drawRef = ref<any>(null)
const scroll = (type: 'home' | 'end') => {
  if (type === 'home') {
    drawRef.value.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    })
    homeAndEndVisible.value = false
  } else {
    let arr: any[] = Array.from(drawRef.value.childNodes)
    let height = 0
    for (let i = 0; i < arr.length; i++) {
      height += arr[i].clientHeight
    }
    drawRef.value.scrollTo({
      top: height,
      left: 0,
      behavior: 'smooth',
    })
  }
}
const scrollChange = () => {
  let height = drawRef.value.scrollTop
  homeAndEndVisible.value = height > 300
}

/**
 * 弹出刷新对话框
 */
const emit = defineEmits(['closeDrawer'])
const updateDialogVisible = ref(false)
const updateProcess = async () => {
  const processId = workFlowStore.defaultConfig!.id
  const { success, info } = await getNodeListApi(processId as string)
  if (success) {
    ElMessage.success('节点已更新到最新')
    updateDialogVisible.value = false
    emit('closeDrawer')
    workFlowStore.setFlowMainData(info)
    backupId.value = ''
  }
}

const backupId = ref('')
watch(
  () => props.nodeDetails,
  (newValue) => {
    if (!backupId.value || backupId.value !== props.nodeDetails.id) {
      initForm(newValue)
      backupId.value = props.nodeDetails.id!
    }
  },
  { deep: true, immediate: true }
)
</script>
<style lang="scss" scoped>
.drawer-content {
  position: relative;
  height: 100%;
  overflow: auto;

  .node-info-title {
    margin-left: 20px;
    font-size: 24px;
    font-weight: 600;
  }

  .el-form {
    :deep(.el-form-item__label) {
      color: #000;
    }

    .el-select {
      width: 100%;
    }

    .el-form-item {
      margin-bottom: 5px;
    }

    padding: 0 60px 0 40px;

    .star {
      font-size: 18px;
      color: #000;
    }

    .square {
      width: 16px;
      height: 16px;
      background-color: #000;
    }

    .triangle {
      position: relative;
      bottom: 4px;
      width: 0;
      height: 0;
      border: 10px solid transparent;
      border-bottom: 17px solid #000;
    }

    .node-attribute {
      display: block;

      .node-attribute-content {
        position: relative;
        left: -20px;
        width: 516px;
        min-width: 516px;
        height: 516px;
        min-height: 516px;
        margin: 0 auto;
        border: 1px dashed #7b61ff66;
        border-radius: 10px;

        .square-inner {
          position: absolute;
          top: 10px;
          left: 10px;
          width: calc(100% - 20px);
          height: calc(100% - 20px);
          padding: 6px;

          .item {
            width: calc(98% / 3);
            height: calc(98% / 3);
            margin-right: 1%;
            margin-bottom: 1%;
            overflow: hidden;
          }
        }

        .flex {
          display: flex;
          flex-wrap: wrap;

          .item {
            display: flex;
            flex-direction: column;
            flex-grow: 1;
            align-items: center;
            justify-content: center;
            line-height: 2;
            color: #17396f;
            text-align: center;

            /* 子元素按1/n的比例进行拉伸 */
            background-color: #fff;
            border-radius: 8px;
            box-shadow: 5px 5px 20px rgb(0 0 0 / 30%);

            &:nth-of-type(3n) {
              margin-right: 0;
            }

            &:nth-of-type(n + 7) {
              margin-bottom: 0;
            }

            .estimated-duration-days,
            .estimated-duration-hours {
              margin-bottom: 4px;
              margin-left: 6px;

              .el-input-number {
                width: 98px;
              }

              span {
                margin-left: 6px;
              }
            }
          }

          .duty-user,
          .approveUser {
            position: relative;
            width: calc(100% - 20px);
            padding: 0 10px;

            span {
              position: absolute;
              top: -2px;
              left: 30px;
              z-index: 1;
              height: 6px;
              font-size: 12px;
              line-height: 6px;
              background-color: #fff;
            }
          }

          .approveUser {
            margin-top: 10px;
          }
        }
      }
    }

    .node-status {
      font-size: 16px;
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

    .associated-subprocess,
    .other-node {
      display: block;
      width: 240px;
      font-size: 16px;
      color: #fff;
      text-align: center;
      background-color: #0c419a;
    }
  }

  .status-btns {
    margin: 10px 0;
  }
}

.home-or-end {
  position: fixed;
  right: 15px;
  bottom: 100px;
  display: flex;
  flex-direction: column;

  .el-button + .el-button {
    margin-top: 4px;
    margin-left: 0;
  }

  .el-button {
    width: 32px !important;
    height: 32px !important;
    font-size: 20px;
    color: #fff;
    border-radius: 4px;
  }
}
</style>
