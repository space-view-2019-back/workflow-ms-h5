<template>
  <div class="drawer-content" ref="drawRef" @mousewheel="scrollChange">
    <div class="node-info-title">节点信息</div>
    <el-form :model="form" label-width="110px" label-position="left">
      <el-form-item label="类型：">
        <el-select
          v-model="form.nodeType"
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
        <span>{{ proGroupName }}</span>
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
            <el-icon class="star" v-if="processNameType === 'star'"
              ><StarFilled
            /></el-icon>
            <div class="square" v-else-if="processNameType === 'square'"></div>
            <div class="circle" v-else></div> </template
        ></el-input>
      </el-form-item>
      <el-form-item
        label="节点属性："
        class="node-attribute"
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <div class="node-attribute-content">
          <div class="flex square-inner">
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
                <div>{{ currentDutyUser.proGroupName || '-' }}</div>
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
            <div class="estimated-duration item">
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
              <div>{{ actualDuration || '-' }}</div>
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
        >{{ getWarningButtonText }}</el-button
      >
      <el-button color="#0c419a" @click="handleNodeStatus" v-if="getAuth">{{
        getButtonText
      }}</el-button>
    </div>
    <NodeLogs
      :nodeLogs="nodeLogs"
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

  <!-- 回到顶部/底部 -->
  <div class="home-or-end" v-if="homeAndEndVisible">
    <el-button color="#c0c0c0" @click="scroll('home')" :icon="Top" />
    <el-button color="#c0c0c0" @click="scroll('end')" :icon="Bottom" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { StarFilled, Top, Bottom } from '@element-plus/icons-vue';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { useUserStore } from '@/store/modules/user';
import {
  useMaps,
  judgePreviousNodeCompletedOrNot,
  createEmptyUser
} from '../hooks';
import dateUtil from '@/utils/dateUtil';
import {
  NodeTypeEnum,
  statusKeys,
  statusWarningKeys,
  StatusEnum
} from '../types';
import { ElMessage } from 'element-plus';
import { User } from '@/api/auth/types';
import { getServerTimeApi } from '@/api/basic';
import { useNode, useNodeUtil } from '../hooks/useNode';
import { useProcess } from '../hooks/useProcess';
import { cloneDeep } from 'lodash-es';
import NodeLogs from './NodeLogs.vue';
import { getNodeLogsApi } from '@/api/node';
import { NodeLogsType } from '@/api/node/types';

const workFlowStore = useWorkFlowStore();
const user = useUserStore();
const { updateNodeList, operation } = useNode();
const { updateFlowTime } = useProcess();
const { computedBranchStatus, getCardAndBranchByCardId } = useNodeUtil();

const props = defineProps({
  nodeDetails: { required: true, type: Object }
});

const backupId = ref('');

const { statusLabelMaps, statusButtonMaps, statusWarningButtonMaps } =
  useMaps();

/**
 * 节点按钮
 */
const getNodeText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus;
  return statusLabelMaps[nodeStatus as statusKeys];
});
const getWarningButtonText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus;
  return statusWarningButtonMaps[nodeStatus as statusWarningKeys];
});

const getAuth = computed(() => {
  if (user.isSYS_MANAGE) {
    return true;
  }

  const nodeStatus = props.nodeDetails.nodeStatus;
  const dutyUserId = props.nodeDetails.dutyUser.id;
  const approveId = props.nodeDetails.approveUser.id;

  if (nodeStatus === StatusEnum.UN_START && dutyUserId === user.id) {
    return true;
  } else if (nodeStatus === StatusEnum.START && dutyUserId === user.id) {
    return true;
  } else if (nodeStatus === StatusEnum.APPLY && user.id === approveId) {
    return true;
  } else if (nodeStatus === StatusEnum.COMPLETE && user.isSYS_MANAGE) {
    return true;
  } else if (nodeStatus === StatusEnum.DELAY && dutyUserId === user.id) {
    return true;
  } else if (nodeStatus === StatusEnum.REJECT && dutyUserId === user.id) {
    return true;
  }
  return false;
});
const getButtonText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus;
  return statusButtonMaps[nodeStatus as statusKeys];
});

/**
 * 修改节点状态
 * 只影响分支状态
 */
const handleNodeStatus = async () => {
  if (!props.nodeDetails?.dutyUser?.id) {
    ElMessage.error('责任人未选择');
    return;
  }
  // const nodeStatus = props.nodeDetails.nodeStatus;
  // if (nodeStatus === StatusEnum.UN_START) {
  //   props.nodeDetails.description = '';
  // }

  // if (nodeStatus === StatusEnum.REJECT) {
  //   props.nodeDetails.description = '';
  // }

  if (props.nodeDetails.parentId) {
    // 如果点击分支内的节点
    const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData);
    const { branch, card } = getCardAndBranchByCardId(
      cloneFlowMainData,
      props.nodeDetails.id
    );
    // tempNode结果可能跟为card或branch
    const tempNode = await changeStatus(card, true, branch);
    if (!tempNode) return;
    const { success: statusSuccess } = await operation(card);
    if (statusSuccess) {
      const { success: listSuccess } = await updateNodeList(tempNode);
      if (!listSuccess) return;
      const { branch } = getCardAndBranchByCardId(
        workFlowStore.flowMainData,
        props.nodeDetails.id
      );
      await changeStatus(props.nodeDetails, true, branch);
      ElMessage.success('状态更新成功');
      getNodeLogs(props.nodeDetails.id);
    } else if (
      props.nodeDetails.nodeStatus === StatusEnum.UN_START ||
      props.nodeDetails.nodeStatus === StatusEnum.START ||
      props.nodeDetails.nodeStatus === StatusEnum.REJECT
    ) {
      // 点击启动时，如果发生延迟时
      delayDialogVisible.value = true;
    }
  } else {
    // 如果点击的不是分支内部节点
    const tempNode = await changeStatus(
      cloneDeep(props.nodeDetails),
      false,
      null
    );
    if (!tempNode) return;
    const { success: statusSuccess } = await operation(tempNode);
    if (statusSuccess) {
      const { success: listSuccess } = await updateNodeList(tempNode);
      if (!listSuccess) return;
      await changeStatus(props.nodeDetails, false, []);
      ElMessage.success('状态更新成功');
      getNodeLogs(props.nodeDetails.id);
    } else if (
      props.nodeDetails.nodeStatus === StatusEnum.UN_START ||
      props.nodeDetails.nodeStatus === StatusEnum.START ||
      props.nodeDetails.nodeStatus === StatusEnum.REJECT
    ) {
      // 点击启动时，如果发生延迟时
      delayDialogVisible.value = true;
    }
  }
};
/**
 * 修改节点内容，并更新最新状态
 */
async function changeStatus(nodeDetails: any, inBranch: boolean, branch: any) {
  let nodeStatus = nodeDetails.nodeStatus;
  if (nodeStatus === StatusEnum.UN_START) {
    // 未开始 =》 启动, 分支状态不更新
    let preNodeStatus = judgePreviousNodeCompletedOrNot(
      workFlowStore.flowMainData,
      nodeDetails
    );
    if (preNodeStatus !== StatusEnum.COMPLETE) {
      ElMessage.error('前一个节点未完成');
      return;
    }
    nodeDetails.nodeStatus = StatusEnum.START;
    const { success, info } = await getServerTimeApi();
    if (!success) return;
    nodeDetails.actualStartTime = info;
    return nodeDetails;
  } else if (
    nodeStatus === StatusEnum.START ||
    nodeStatus === StatusEnum.REJECT
  ) {
    const { success, info } = await getServerTimeApi();
    if (!success) return;
    nodeDetails.actualEndTime = info;
    nodeDetails.nodeStatus = StatusEnum.APPLY;
    return nodeDetails;
  } else if (nodeStatus === StatusEnum.APPLY) {
    nodeDetails.nodeStatus = StatusEnum.COMPLETE;
    if (inBranch) {
      // 需要更新branch状态
      computedBranchStatus(branch);
      return branch;
    } else {
      // 分支外部的card，不需要更新分支
      return nodeDetails;
    }
  } else if (nodeStatus === StatusEnum.COMPLETE) {
    nodeDetails.nodeStatus = StatusEnum.UN_START;
    nodeDetails.actualStartTime = null;
    nodeDetails.actualEndTime = null;
    if (inBranch) {
      // 需要更新branch状态
      computedBranchStatus(branch);
      return branch;
    } else {
      // 分支外部的card，不需要更新分支
      return nodeDetails;
    }
  }
}

const handleWarningStatus = async () => {
  if (getWarningButtonText.value === '延迟节点') {
    delayDialogVisible.value = true;
  } else if (getWarningButtonText.value === '驳回节点') {
    refuseDialogVisible.value = true;
  }
};

const proGroupOptions = computed(() => workFlowStore.userGroupList);
const approverList = computed(() => workFlowStore.approverList);
const dutyUserList = computed(() => workFlowStore.dutyUserList);
const defaultConfig = computed(() => workFlowStore.defaultConfig);

const form = ref({
  nodeType: '',
  techGroup: '',
  name: ''
});

const processNameType = ref('square');

const proGroupName = ref('');

const currentDutyUser = ref({
  id: '',
  proGroupName: ''
});

/**
 * 如果点击新的节点，重新初始化抽屉内容
 */
const initForm = (newValue: any) => {
  // 获取日志
  getNodeLogs(newValue.id);
  // approver和dutyUser为空时，创建空对象
  if (!props.nodeDetails.approveUser) {
    props.nodeDetails.approveUser = createEmptyUser();
  }
  if (!props.nodeDetails.dutyUser) {
    props.nodeDetails.dutyUser = createEmptyUser();
  }

  // 回显工期
  let workDuration = props.nodeDetails.workDuration || 0;
  estimatedDuration.value.days = Math.floor(workDuration / 24);
  estimatedDuration.value.hours = workDuration % 24;

  // 设置默认审核人
  if (!props.nodeDetails.approveUser.id) {
    let currentApprover = approverList.value.find(e => {
      return e.id === defaultConfig.value!.defApplyUserId;
    });
    currentApprover && (approveUser.value = { ...currentApprover });
    props.nodeDetails.approveUser = { ...currentApprover };
  } else if (props.nodeDetails.approveUser) {
    approveUser.value = { ...props.nodeDetails.approveUser };
  }

  form.value.nodeType = newValue.nodeType;
  form.value.techGroup = defaultConfig.value!.techGroup;
  judgeProGroup();

  proGroupName.value = proGroupOptions.value.find(e => {
    return e.value === defaultConfig.value!.techGroup;
  })!.label;
  const dutyUser = dutyUserList.value.find(e => {
    return e.id === props.nodeDetails.dutyUser.id;
  });
  if (dutyUser) {
    currentDutyUser.value.id = dutyUser.id;
    const proGroupName = proGroupOptions.value.find(e => {
      return e.value === dutyUser.techGroup;
    })?.label;
    currentDutyUser.value.proGroupName = proGroupName || '';
  } else {
    currentDutyUser.value.id = '';
    currentDutyUser.value.proGroupName = '';
  }
  form.value.name = props.nodeDetails.name;
};

/**
 * 修改流程名称
 */
const changeProcessName = async (value: string) => {
  let cloneNode = cloneDeep(props.nodeDetails);
  cloneNode.name = value;
  const { success } = await updateNodeList(cloneNode);
  if (success) {
    props.nodeDetails.name = value;
    ElMessage.success('名称更新成功');
  }
};

const changeSubType = async (value: NodeTypeEnum) => {
  const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData);
  const { branch, card } = getCardAndBranchByCardId(
    cloneFlowMainData,
    props.nodeDetails.id
  );
  const { branch: branchRaw } = getCardAndBranchByCardId(
    workFlowStore.flowMainData,
    props.nodeDetails.id
  );
  card.nodeType = value;
  // 分支内修改类型时，需重新计算分支状态
  branch && computedBranchStatus(branch);
  if (value === NodeTypeEnum.MILEPOST) {
    card.workDuration = 0;
    const tempFlowMainDate = updateFlowTime(cloneFlowMainData);
    const { success } = await updateNodeList(tempFlowMainDate);
    if (success) {
      ElMessage.success('类型更新成功');
      estimatedDuration.value.days = 0;
      estimatedDuration.value.hours = 0;
      props.nodeDetails.nodeType = value;
      props.nodeDetails.workDuration = 0;
      judgeProGroup();
      updateFlowTime(workFlowStore.flowMainData);
      branch && computedBranchStatus(branchRaw);
    }
  } else {
    if (branch) {
      const { success } = await updateNodeList(branch);
      if (success) {
        const { branch } = getCardAndBranchByCardId(
          workFlowStore.flowMainData,
          props.nodeDetails.id
        );
        computedBranchStatus(branch);
        props.nodeDetails.nodeType = value;
        ElMessage.success('类型更新成功');
        judgeProGroup();
      }
    } else {
      const { success } = await updateNodeList(card);
      if (success) {
        props.nodeDetails.nodeType = value;
        ElMessage.success('类型更新成功');
        judgeProGroup();
      }
    }
  }

  // props.nodeDetails.nodeType = value;
  // judgeProGroup();
  // // 如果类型是里程碑，预计工期调整为0
  // if (value === NodeTypeEnum.MILEPOST) {
  //   estimatedDuration.value.days = 0;
  //   estimatedDuration.value.hours = 0;
  //   props.nodeDetails.workDuration = 0;
  //   workFlowStore.computedTime();
  // }
};

/**
 * 修改责任人
 * @param value 责任人id
 */
const changeDutyPerson = async (value: string) => {
  let cloneNodeDetails = cloneDeep(props.nodeDetails);
  const dutyUser = dutyUserList.value.find(e => {
    return e.id === value;
  });
  if (!dutyUser) return;
  cloneNodeDetails.dutyUser = { ...dutyUser };
  const { success } = await updateNodeList(cloneNodeDetails);
  if (success) {
    props.nodeDetails.dutyUser = { ...dutyUser };
    currentDutyUser.value.id = value;
    const proGroupName = proGroupOptions.value.find(e => {
      return e.value === dutyUser.techGroup;
    })?.label;
    currentDutyUser.value.proGroupName = proGroupName || '';
    judgeProGroup();
    ElMessage.success('责任人更新成功');
    getNodeLogs(props.nodeDetails.id);
  }
};

/**
 * 审核人
 */
const approveUser = ref<User>();
const changeApprover = async (id: string) => {
  const currentApprover = approverList.value.find(e => {
    return e.id === id;
  });

  let cloneNodeDetails = cloneDeep(props.nodeDetails);
  cloneNodeDetails.approveUser = currentApprover;
  const { success } = await updateNodeList(cloneNodeDetails);
  if (success) {
    currentApprover && (approveUser.value = { ...currentApprover });
    props.nodeDetails.approveUser = { ...currentApprover };
    ElMessage.success('审核人更新成功');
    getNodeLogs(props.nodeDetails.id);
  }
};

/**
 * 节点状态
 */
const getClass = computed(() => (nodeStatus: StatusEnum) => {
  switch (nodeStatus) {
    case 1:
      return 'un_start';
    case 2:
      return 'start';
    case 3:
      return 'apply';
    case 4:
      return 'complete';
    case 5:
      return 'delay';
    case 6:
      return 'reject';
    default:
      break;
  }
});

/**
 * 判断专业组符号
 */
function judgeProGroup() {
  if (form.value.nodeType === 'quality') {
    processNameType.value = 'triangle';
  } else if (
    form.value.techGroup &&
    props.nodeDetails.dutyUser.techGroup === form.value.techGroup
  ) {
    processNameType.value = 'star';
  } else {
    processNameType.value = 'square';
  }
}

/**
 * 实际工期
 */
const actualDuration = computed(() => {
  let actualStartTime = props.nodeDetails.actualStartTime;
  let actualEndTime = props.nodeDetails.actualEndTime;
  if (!actualStartTime || !actualEndTime) return;
  let duration = dateUtil.duration(actualStartTime, actualEndTime, 'hours');
  const days = Math.floor(duration / 24) || 0;
  const hours = duration % 24 || 0;
  return `${days}天${hours}小时`;
});

/**
 * 预计工期
 */
const estimatedDuration = ref({
  days: 0,
  hours: 0
});
const changeWorkDuration = async (
  value: number | undefined,
  type: 'day' | 'hour'
) => {
  const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData);
  const { card } = getCardAndBranchByCardId(
    cloneFlowMainData,
    props.nodeDetails.id
  );
  let workDuration = 0;
  if (type === 'day') {
    workDuration = (value || 0) * 24 + estimatedDuration.value.hours;
  } else {
    workDuration = estimatedDuration.value.days * 24 + (value || 0);
  }
  card.workDuration = workDuration;
  const tempFlowMainDate = updateFlowTime(cloneFlowMainData);
  const { success } = await updateNodeList(tempFlowMainDate);
  if (success) {
    props.nodeDetails.workDuration = workDuration;
    if (type === 'day') {
      estimatedDuration.value.days = value || 0;
    } else {
      estimatedDuration.value.hours = value || 0;
    }
    updateFlowTime(workFlowStore.flowMainData);
    ElMessage.success('工期更新成功');
  }
};

// 驳回
const refuseDialogVisible = ref(false);
const refuseText = ref('');
const refuse = async () => {
  const cloneNodeDetails = cloneDeep(props.nodeDetails);
  cloneNodeDetails.nodeStatus = StatusEnum.REJECT;
  const { success: statusSuccess } = await operation(
    cloneNodeDetails,
    refuseText.value
  );
  if (!statusSuccess) return;
  const { success } = await updateNodeList(cloneNodeDetails);
  if (!success) return;
  props.nodeDetails.nodeStatus = StatusEnum.REJECT;
  refuseText.value = '';
  refuseDialogVisible.value = false;
  ElMessage.success('状态更新成功');
  getNodeLogs(props.nodeDetails.id);
};

// 延迟
const delayDialogVisible = ref(false);
const delayText = ref('');
const delay = async () => {
  const cloneNodeDetails = cloneDeep(props.nodeDetails);
  const { success, info } = await getServerTimeApi();
  if (!success) return;
  if (props.nodeDetails.nodeStatus === StatusEnum.UN_START) {
    // 启动节点时发生延迟
    cloneNodeDetails.nodeStatus = StatusEnum.START;
    cloneNodeDetails.actualStartTime = info;
    const { success: operationSuccess } = await operation(
      cloneNodeDetails,
      delayText.value
    );
    if (operationSuccess) {
      const { success: updateSuccess } = await updateNodeList(cloneNodeDetails);
      if (updateSuccess) {
        props.nodeDetails.actualStartTime = info;
        props.nodeDetails.nodeStatus = StatusEnum.START;
        ElMessage.success('状态更新成功');
        getNodeLogs(props.nodeDetails.id);
      }
    }
  } else if (
    props.nodeDetails.nodeStatus === StatusEnum.START ||
    props.nodeDetails.nodeStatus === StatusEnum.REJECT
  ) {
    cloneNodeDetails.nodeStatus = StatusEnum.APPLY;
    cloneNodeDetails.actualStartTime = info;
    const { success: operationSuccess } = await operation(
      cloneNodeDetails,
      delayText.value
    );
    if (operationSuccess) {
      const { success: updateSuccess } = await updateNodeList(cloneNodeDetails);
      if (updateSuccess) {
        props.nodeDetails.actualEndTime = info;
        props.nodeDetails.nodeStatus = StatusEnum.APPLY;
        ElMessage.success('状态更新成功');
        getNodeLogs(props.nodeDetails.id);
      }
    }
  }
  delayText.value = '';
  delayDialogVisible.value = false;
};

/**
 * 日志
 */
const nodeLogs = ref<NodeLogsType[]>([]);
const getNodeLogs = async (id: string) => {
  if (!id) return;
  const { success, info } = await getNodeLogsApi(id);
  if (success) {
    nodeLogs.value = info;
  }
};

/**
 * 滚动
 */
const homeAndEndVisible = ref(false);
const drawRef = ref<any>(null);
const scroll = (type: 'home' | 'end') => {
  if (type === 'home') {
    drawRef.value.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
    homeAndEndVisible.value = false;
  } else {
    let arr: any[] = Array.from(drawRef.value.childNodes);
    let height = 0;
    for (let i = 0; i < arr.length; i++) {
      height += arr[i].clientHeight;
    }
    drawRef.value.scrollTo({
      top: height,
      left: 0,
      behavior: 'smooth'
    });
  }
};
const scrollChange = () => {
  let height = drawRef.value.scrollTop;
  if (height > 300) {
    homeAndEndVisible.value = true;
  } else {
    homeAndEndVisible.value = false;
  }
};

watch(
  () => props.nodeDetails,
  newValue => {
    if (!backupId.value || backupId.value !== props.nodeDetails.id) {
      initForm(newValue);
      backupId.value = props.nodeDetails.id;
    }
  },
  { deep: true, immediate: true }
);
</script>
<style lang="scss" scoped>
.drawer-content {
  position: relative;
  height: 100%;
  overflow: auto;
  .node-info-title {
    font-size: 24px;
    font-weight: 600;
    margin-left: 20px;
  }
  .el-form {
    .el-form-item {
      margin-bottom: 5px;
    }
    padding: 0 60px 0 40px;
    .star {
      color: #000;
      font-size: 18px;
    }
    .square {
      width: 16px;
      height: 16px;
      background-color: #000;
    }
    .circle {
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
        width: 510px;
        height: 510px;
        border: 1px dashed #7b61ff;
        border-radius: 10px;
        min-width: 510px;
        min-height: 510px;
        margin: 0 auto;
        .square-inner {
          position: absolute;
          top: 10px;
          left: 10px;
          width: calc(100% - 20px);
          height: calc(100% - 20px);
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
            justify-content: center;
            align-items: center;
            flex-grow: 1;
            /* 子元素按1/n的比例进行拉伸 */
            background-color: #ffffff;
            text-align: center;
            color: #17396f;
            line-height: 2;
            border-radius: 8px;
            box-shadow: 5px 5px 20px rgba(0, 0, 0, 0.3);
            &:nth-of-type(3n) {
              margin-right: 0;
            }
            &:nth-of-type(n + 7) {
              margin-bottom: 0;
            }
            .estimated-duration-days,
            .estimated-duration-hours {
              margin-left: 6px;
              margin-bottom: 4px;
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
            padding: 0 10px;
            span {
              position: absolute;
              top: -2px;
              left: 30px;
              z-index: 1;
              background-color: #fff;
              font-size: 12px;
              height: 6px;
              line-height: 6px;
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
      color: #fff;
      font-size: 16px;
      display: block;
      width: 240px;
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
  display: flex;
  flex-direction: column;
  bottom: 100px;
  right: 15px;
  .el-button + .el-button {
    margin-left: 0px;
    margin-top: 4px;
  }
  .el-button {
    width: 32px !important;
    height: 32px !important;
    border-radius: 4px;
    font-size: 20px;
    color: #fff;
  }
}
</style>
