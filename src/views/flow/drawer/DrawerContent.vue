<template>
  <div class="drawer-content">
    <el-form :model="form" label-width="110px" label-position="left">
      <el-form-item label="类型：">
        <el-select v-model="form.subType" @change="changeSubType">
          <el-option label="技术工作节点" value="tech" />
          <el-option label="质量工作节点" value="quality" />
          <el-option label="里程碑" value="milepost" />
        </el-select>
      </el-form-item>
      <el-form-item
        label="流程专业组："
        v-if="nodeDetails.subType !== NodeTypeEnum.MILEPOST"
      >
        <span>{{ proGroupName }}</span>
      </el-form-item>
      <el-form-item label="名称：">
        <el-input v-model="form.processName" @change="changeProcessName">
          <template
            #append
            v-if="nodeDetails.subType !== NodeTypeEnum.MILEPOST"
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
        v-if="nodeDetails.subType !== NodeTypeEnum.MILEPOST"
      >
        <div class="node-attribute-content">
          <div>
            <div>预计最早开始时间</div>
            <div>
              {{ times.estimatedEarliestStartTime || '-' }}
            </div>
          </div>
          <div class="duty-User">
            <div>责任人</div>
            <el-select
              :model-value="currentDutyUser.id"
              placeholder="请选择责任人"
              size="small"
              @change="changeDutyPerson"
            >
              <el-option
                v-for="item in allUsers"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
            <div>
              <div>责任人专业组</div>
              <div>{{ currentDutyUser.proGroupName || '-' }}</div>
            </div>
            <div class="approver">
              <div>审核人</div>
              <el-select
                :model-value="approver.id"
                placeholder="请选审核人"
                size="small"
                @change="changeApprover"
              >
                <el-option
                  v-for="item in allUsers"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </div>
          </div>
          <div>
            <div>预计最早结束时间</div>
            <div>
              {{ times.estimatedEarliestEndTime || '-' }}
            </div>
          </div>
          <div>
            <div>预计最晚开始时间</div>
            <div>
              {{ times.estimatedLatestStartTime || '-' }}
            </div>
          </div>
          <div class="estimated-duration">
            <div>预计工期</div>
            <div class="estimated-duration-days">
              <el-input-number
                :model-value="estimatedDuration.days"
                :min="0"
                :max="9999"
                size="small"
                controls-position="right"
                @change="changeDays"
              />
              <span>天</span>
            </div>
            <div class="estimated-duration-hours">
              <el-input-number
                :model-value="estimatedDuration.hours"
                :min="0"
                :max="23"
                size="small"
                controls-position="right"
                @change="changeHours"
              />
              <span>小时</span>
            </div>
            <!-- <el-input :model-value.number="estimatedDuration.days" size="small">
              <template #append>day</template>
            </el-input>
            <el-input :model-value="estimatedDuration.hours" size="small">
              <template #append>hours</template>
            </el-input> -->
          </div>
          <div>
            <div>预计最晚结束时间</div>
            <div>
              {{ times.estimatedLatestEndTime || '-' }}
            </div>
          </div>
          <div>
            <div>实际开始时间</div>
            <div>
              {{ nodeDetails.times.actualStartTime || '-' }}
            </div>
          </div>
          <div>
            <div>实际工期</div>
            <div>{{ actualDuration || '-' }}</div>
          </div>
          <div>
            <div>实际结束时间</div>
            <div>{{ nodeDetails.times.actualEndTime || '-' }}</div>
          </div>
        </div>
      </el-form-item>
      <el-form-item
        label="节点状态："
        v-if="nodeDetails.subType !== NodeTypeEnum.MILEPOST"
      >
        <span class="node-status" :class="nodeDetails.status">{{
          getNodeText
        }}</span>
      </el-form-item>
      <el-form-item
        label="关联子流程："
        v-if="nodeDetails.subType !== NodeTypeEnum.MILEPOST"
      >
        <span class="associated-subprocess">关联子流程</span>
      </el-form-item>
      <el-form-item
        label="关联其他流程："
        v-if="nodeDetails.subType !== NodeTypeEnum.MILEPOST"
      >
        <span class="other-node">关联其他节点</span>
      </el-form-item>
    </el-form>
    <div
      style="text-align: right"
      v-if="nodeDetails.subType !== NodeTypeEnum.MILEPOST"
    >
      <el-button
        type="warning"
        @click="handleWarningStatus"
        v-if="getWarningButtonText"
        >{{ getWarningButtonText }}</el-button
      >
      <el-button
        type="primary"
        @click="handleNodeStatus"
        v-if="getButtonText"
        >{{ getButtonText }}</el-button
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue';
import { StarFilled } from '@element-plus/icons-vue';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { createProGroupOptions, persons } from '../hooks';
import dateUtil from '@/utils/dateUtil';
import { cloneDeep } from 'lodash-es';
import { NodeTypeEnum } from '../types';

const workFlowStore = useWorkFlowStore();

const props = defineProps({
  nodeDetails: { required: true, type: Object }
});

const backupFakeId = ref('');

const statusLabelMaps = {
  'not-started': '未启动',
  started: '已启动',
  'in-review': '审核中',
  completed: '已完成',
  delayed: '已延迟',
  rejected: '已驳回'
};
const statusButtonMaps = {
  'not-started': '启动节点',
  started: '完成节点',
  'in-review': '确认节点',
  completed: '',
  delayed: '完成节点',
  rejected: '完成节点'
};
const statusWarningButtonMaps = {
  'not-started': '',
  started: '延迟节点',
  'in-review': '驳回节点',
  completed: ''
};
const getNodeText = computed(() => {
  let status = props.nodeDetails.status;
  return statusLabelMaps[status];
});
const getWarningButtonText = computed(() => {
  let status = props.nodeDetails.status;
  return statusWarningButtonMaps[status];
});
const getButtonText = computed(() => {
  let status = props.nodeDetails.status;
  return statusButtonMaps[status];
});
const handleNodeStatus = () => {
  let status = props.nodeDetails.status;
  if (status === 'not-started') {
    props.nodeDetails.status = 'started';
    props.nodeDetails.times.actualStartTime = dateUtil.getCurrentTime();
    // times.value.actualStartTime = dateUtil.getCurrentTime();
  } else if (
    status === 'started' ||
    status === 'delayed' ||
    status === 'rejected'
  ) {
    props.nodeDetails.status = 'in-review';
  } else if (status === 'in-review') {
    props.nodeDetails.status = 'completed';
    props.nodeDetails.times.actualEndTime = dateUtil.getCurrentTime();
    // times.value.actualEndTime = dateUtil.getCurrentTime();
  }
};

const handleWarningStatus = () => {
  if (getWarningButtonText.value === '延迟节点') {
    props.nodeDetails.status = 'delayed';
  } else if (getWarningButtonText.value === '驳回节点') {
    props.nodeDetails.status = 'rejected';
  }
};

const proGroupOptions = createProGroupOptions();
const allUsers = persons();

const form = ref({
  subType: '',
  proGroup: '',
  processName: ''
});

const processNameType = ref('square');

const proGroupName = ref('');

const currentDutyUser = ref({
  id: '',
  proGroupName: ''
});

const initForm = (newValue: any) => {
  console.log(cloneDeep(newValue));

  let defaultConfig = workFlowStore.defaultConfig;
  times.value = { ...props.nodeDetails.times };
  console.log(cloneDeep(times.value));
  estimatedDuration.value = { ...props.nodeDetails.estimatedDuration };

  if (!props.nodeDetails.approver.id) {
    let currentApprover = allUsers.find(e => {
      return e.id === defaultConfig.defaultPerson;
    });
    currentApprover && (approver.value = { ...currentApprover });
  } else if (props.nodeDetails.approver) {
    approver.value = { ...props.nodeDetails.approver };
  }

  form.value.subType = newValue.subType;
  form.value.proGroup = defaultConfig.proGroup;
  proGroupName.value = proGroupOptions.find(e => {
    return e.value === defaultConfig.proGroup;
  })!.label;
  const dutyUser = allUsers.find(e => {
    return e.id === props.nodeDetails.dutyUser.id;
  });
  if (dutyUser) {
    currentDutyUser.value.id = dutyUser.id;
    currentDutyUser.value.proGroupName = proGroupOptions.find(e => {
      return e.value === dutyUser.proGroup;
    })!.label;
  } else {
    currentDutyUser.value.id = '';
    currentDutyUser.value.proGroupName = '';
  }
  form.value.processName = props.nodeDetails.processName;
};

const changeProcessName = (value: string) => {
  props.nodeDetails.processName = value;
};

const changeSubType = (value: string) => {
  props.nodeDetails.subType = value;
  judgeProGroup();
};

const changeDutyPerson = (value: string) => {
  const dutyUser = allUsers.find(e => {
    return e.id === value;
  });
  if (dutyUser) {
    currentDutyUser.value.id = value;
    currentDutyUser.value.proGroupName = proGroupOptions.find(e => {
      return e.value === dutyUser.proGroup;
    })!.label;
  }
  props.nodeDetails.dutyUser = { ...dutyUser };
  judgeProGroup();
  // 判断模板责任专业组
};

// 审核人
const approver = ref({
  id: '',
  name: '',
  proGroup: ''
});
const changeApprover = (id: string) => {
  const currentApprover = allUsers.find(e => {
    return e.id === id;
  });
  currentApprover && (approver.value = { ...currentApprover });
  props.nodeDetails.approver = { ...currentApprover };
};

// 判断模板责任专业组
function judgeProGroup() {
  if (form.value.subType === 'quality') {
    processNameType.value = 'triangle';
  } else if (
    form.value.proGroup &&
    props.nodeDetails.dutyUser.proGroup === form.value.proGroup
  ) {
    processNameType.value = 'star';
  } else {
    processNameType.value = 'square';
  }
}

// 预计工期
const times = ref({
  estimatedEarliestStartTime: '',
  estimatedEarliestEndTime: '',
  estimatedLatestStartTime: '',
  estimatedLatestEndTime: '',
  actualStartTime: '',
  actualEndTime: ''
});
const actualDuration = computed(() => {
  let duration = dateUtil.duration(
    props.nodeDetails.times.actualStartTime,
    props.nodeDetails.times.actualEndTime,
    'hours'
  );
  const days = Math.floor(duration / 24) || 0;
  const hours = duration % 24 || 0;
  return `${days}天${hours}小时`;
});

const estimatedDuration = ref({
  days: 0,
  hours: 0
});
const changeDays = (days: number | undefined) => {
  estimatedDuration.value.days = days || 0;
  props.nodeDetails.estimatedDuration.days = days;
  workFlowStore.computedTime();
  computedTime(estimatedDuration.value);
};
const changeHours = (hours: number | undefined) => {
  estimatedDuration.value.hours = hours || 0;
  props.nodeDetails.estimatedDuration.hours = hours;
  workFlowStore.computedTime();
  computedTime(estimatedDuration.value);
};

function computedTime(duration: { days: number; hours: number }) {
  const date = times.value.estimatedEarliestStartTime;
  const seconds = duration.days * 3600 * 24 + duration.hours * 3600;
  times.value.estimatedEarliestEndTime = dateUtil.plusSecond(
    date,
    seconds,
    'string'
  );
  times.value.estimatedLatestEndTime = dateUtil.plusSecond(
    date,
    seconds,
    'string'
  );
}

watch(
  () => props.nodeDetails,
  newValue => {
    if (
      !backupFakeId.value ||
      backupFakeId.value !== (props.nodeDetails.fakeId || props.nodeDetails.id)
    ) {
      initForm(newValue);
      backupFakeId.value = props.nodeDetails.fakeId || props.nodeDetails.id;
    }
  },
  { deep: true, immediate: true }
);

onMounted(() => {
  // computedAllTimeNode();
});
</script>
<style lang="scss" scoped>
.drawer-content {
  position: relative;
  height: 100%;
  overflow: auto;
  .el-form {
    padding: 0 60px 0 40px;
    .el-select {
      width: 100%;
    }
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
        width: 450px;
        min-width: 450px;
        min-height: 450px;
        margin: 0 auto;
        & > div {
          font-size: 13px;
          float: left;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 4px;
          width: 149px;
          height: 149px;
          line-height: 24px;
          background: #fff;
          text-align: center;
          border: 1px solid #ccc;
          margin: -1px 0 0 -1px;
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
      }
    }
    .node-status {
      font-size: 16px;
    }
    .not-started {
      color: #808080;
    }
    .started {
      color: #2a82e4;
    }
    .in-review {
      color: #6b823b;
    }
    .completed {
      color: #63ba86;
    }
    .delayed {
      color: #ff8d1a;
    }
    .rejected {
      color: #d43030;
    }

    .associated-subprocess,
    .other-node {
      color: #fff;
      font-size: 16px;
      display: block;
      width: 240px;
      text-align: center;
      background-color: #43cf7c;
    }
  }
}
</style>
