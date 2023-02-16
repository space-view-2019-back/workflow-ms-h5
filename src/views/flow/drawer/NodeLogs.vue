<template>
  <div class="node-logs-container">
    <div class="log-header">节点日志</div>
    <el-timeline>
      <el-timeline-item v-for="(log, index) in nodeLogs" :key="index">
        <template #dot>
          <div class="node-index">{{ index + 1 > 99 ? '99+' : index + 1 }}</div>
        </template>
        <div>
          <span class="change-type">{{ getType(log) }}</span>
          <span>{{ log.createTime }}</span>
        </div>
        <div class="change-status" v-if="log.logType === 3">
          <!-- 状态变更 -->
          <span>{{ getStatus(log, 'pre') }}</span>
          <el-icon><Right /></el-icon>
          <span>{{ getStatus(log, 'post') }}</span>
        </div>
        <div class="change-user" v-else>
          <!-- 人员变更 -->
          <div>类型：{{ log.logType === 1 ? '责任人' : '审核人' }}</div>
          <div class="change-user-detail">
            <span style="color: #888">人员：</span>
            <span>{{ getUser(log, 'pre') }}</span>
            <el-icon><Right /></el-icon>
            <span>{{ getUser(log, 'post') }}</span>
          </div>
        </div>
        <div>操作人：{{ getOperateUser(log) }}</div>
        <div v-if="log.description" class="description">
          说明：{{ log.description }}
        </div>
        <div v-if="log.betweenTime">耗时 {{ log.betweenTime }}</div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { NodeLogsType } from '@/api/node/types';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { Right } from '@element-plus/icons-vue';

const workFlowStore = useWorkFlowStore();
const userList = computed(() => workFlowStore.dutyUserList);

const StatusLableMaps = {
  1: '未启动',
  2: '已启动',
  3: '审核中',
  4: '完成',
  5: '延误',
  6: '拒绝'
};

defineProps({
  nodeLogs: {
    type: Array<NodeLogsType>,
    default: [] as Array<NodeLogsType>
  }
});

/**
 * 获取状态
 */
const getStatus = (log: NodeLogsType, type: 'pre' | 'post') => {
  if (type === 'pre') {
    return StatusLableMaps[log.beforeValue];
  } else {
    return StatusLableMaps[log.nowValue];
  }
};
/**
 * 获取操作人
 */
const getOperateUser = (log: NodeLogsType) => {
  return userList.value.find(user => {
    return user.id === log.createUserId;
  })?.nickname;
};

const getUser = (log: NodeLogsType, type: 'pre' | 'post') => {
  if (type === 'pre') {
    return userList.value.find(user => {
      return user.id === log.beforeValue;
    })?.nickname;
  } else {
    return userList.value.find(user => {
      return user.id === log.nowValue;
    })?.nickname;
  }
};
const getType = (log: NodeLogsType) => {
  if (log.logType === 3) {
    return '状态变更';
  } else {
    return '人员变更';
  }
};
const getDetails = (log: NodeLogsType) => {
  if (log.logType === 3) {
    return getStatusChange(log);
  } else {
    return getUserChange(log);
  }
};

const getUserChange = (log: NodeLogsType) => {
  let beforeUser = '';
  let nowUser = '';
  for (let i = 0; i < userList.value.length; i++) {
    const user = userList.value[i];
    if (log.beforeValue === user.id) {
      beforeUser = user.nickname;
    } else if (log.nowValue === user.id) {
      nowUser = user.nickname;
    }
    if (beforeUser && nowUser) break;
  }
  return `${beforeUser} → ${nowUser}`;
};

const getStatusChange = (log: NodeLogsType) => {
  return `${StatusLableMaps[log.beforeValue]} → ${
    StatusLableMaps[log.nowValue]
  }`;
};
const getTagType = (log: NodeLogsType) => {
  switch (log.logType) {
    case 1:
      return '';
    case 2:
      return 'info';
    case 3:
      return 'success';
    default:
      return '';
  }
};
</script>

<style lang="scss" scoped>
.node-logs-container {
  padding: 0 40px;
  :deep(.el-timeline-item__node--normal) {
    background-color: #0c419a;
    border-color: #0c419a;
  }
  :deep(.el-timeline-item__content) {
    margin-left: 4px;
    color: #888;
  }
  .log-header {
    font-size: 24px;
    font-weight: 600;
    margin: 10px;
  }
  .node-index {
    position: relative;
    left: -7px;
    width: 24px;
    height: 24px;
    text-align: center;
    line-height: 24px;
    color: #fff;
    font-size: 12px;
    background-color: #0c419a;
    border-radius: 50%;
  }
  .change-type {
    display: inline-block;
    width: 70px;
    height: 20px;
    line-height: 18px;
    text-align: center;
    border-radius: 10px;
    margin-right: 8px;
    border: 1px solid #0c419a;
    background-color: #ecf0f7;
    color: #0c419a;
  }
  .change-status {
    display: flex;
    align-items: center;
    color: #0c419a;
    .el-icon {
      margin: 0 4px;
    }
  }
  .change-user {
    .change-user-detail {
      color: #0c419a;
      display: flex;
      align-items: center;
    }
  }
  .description {
    color: #b33f2e;
  }
}
</style>
