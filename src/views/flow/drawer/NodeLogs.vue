<template>
  <div class="node-logs-container">
    <div class="log-header">节点日志</div>
    <el-timeline>
      <el-timeline-item v-for="(log, index) in nodeLogs" :key="index">
        <template #dot>
          <div class="node-index">{{ index + 1 > 99 ? '99+' : index + 1 }}</div>
        </template>
        <div class="timestamp">{{ log.createTime }}</div>
        <div class="change-info">
          <el-tag :type="getTagType(log)">{{ getType(log) }}</el-tag>
          <span>{{ getDetails(log) }}</span>
        </div>
        <div v-if="log.description">描述：{{ log.description }}</div>
        <div v-if="log.betweenTime">耗时 {{ log.betweenTime }}</div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { NodeLogsType } from '@/api/node/types';
import { useWorkFlowStore } from '@/store/modules/workFlow';

const workFlowStore = useWorkFlowStore();
const userList = computed(() => workFlowStore.dutyUserList);

const logTypeLabelMaps = {
  1: '节点责任人切换',
  2: '节点审核人切换',
  3: '状态更改'
};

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
const getType = (log: NodeLogsType) => {
  return logTypeLabelMaps[log.logType];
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
    margin-left: 10px;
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
  .timestamp {
    // color: #17396f;
  }
  .change-info {
    .el-tag {
      margin-right: 10px;
    }
  }
}
</style>
