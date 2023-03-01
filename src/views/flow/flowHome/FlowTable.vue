<template>
  <el-table
    :data="tableData"
    stripe
    style="width: 100%"
    v-loading="tableLoading"
  >
    <el-table-column
      type="index"
      label="序号"
      min-width="60"
      header-align="center"
      align="center"
    />
    <el-table-column
      prop="style"
      label="型号"
      min-width="90"
      header-align="center"
      align="center"
    />
    <el-table-column
      prop="techGroup"
      label="专业组"
      width="120"
      header-align="center"
      align="center"
    />
    <el-table-column
      prop="name"
      label="流程名称"
      min-width="200"
      header-align="center"
      align="center"
    />
    <el-table-column
      prop="startTime"
      label="计划开始时间"
      min-width="120"
      header-align="center"
      align="center"
    />
    <el-table-column
      prop="endTime"
      label="计划结束时间"
      min-width="120"
      header-align="center"
      align="center"
    />
    <el-table-column
      label="状态"
      min-width="90"
      header-align="center"
      align="center"
    >
      <template #default="{ row }">
        {{ getStatus(row.status) }}
      </template>
    </el-table-column>
    <el-table-column
      label="创建流程人"
      min-width="120"
      header-align="center"
      align="center"
    >
      <template #default="{ row }">
        {{ getCreateUser(row.createUserId) }}
      </template>
    </el-table-column>
    <el-table-column
      label="默认审核人"
      min-width="120"
      header-align="center"
      align="center"
    >
      <template #default="{ row }">
        {{ getDefApplyUser(row.defApplyUserId) }}
      </template>
    </el-table-column>
    <el-table-column
      label="操作"
      min-width="160"
      header-align="center"
      align="center"
    >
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
          v-if="user.isSYS_MANAGE"
          title="确认删除？"
          @confirm="handleDelete(row)"
        >
          <template #reference>
            <el-button
              link
              style="color: #a60202"
              plain
              :loading="row.delLoading"
              >删除
            </el-button>
          </template>
        </el-popconfirm>
      </template>
    </el-table-column>
  </el-table>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import EvenBus from '@/utils/eventbus';
import { QueryParams } from '@/api/process/types';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { getListPageApi, removeProcessApi } from '@/api/process';
import { SaveOrUpdateResult } from '@/api/process/types';
import { useOptions } from '../hooks/useOptionsList';
import { User } from '@/api/auth/types';
import { ElMessage } from 'element-plus';
import { getNodeListApi } from '@/api/node';
import { useUserStore } from '@/store/modules/user';
import { StatusEnum } from '../types';
import { useMaps } from '../hooks/index';
import { cloneDeep } from 'lodash-es';
const workFlowStore = useWorkFlowStore();
const user = useUserStore();

/**
 * 所有用户信息
 */
const { getAllUser } = useOptions();
const userIdInfoMaps = ref({});

onMounted(async () => {
  EvenBus.$on('queryTable', async (params: QueryParams | null) => {
    if (!Object.keys(userIdInfoMaps.value).length) {
      const users = await getAllUser();
      users?.forEach((user: User) => {
        userIdInfoMaps.value[user.id] = user;
      });
      workFlowStore.setUserIdInfoMaps(userIdInfoMaps.value);
    }
    await updateTable(params || queryParams.value);
  });
  if (!Object.keys(userIdInfoMaps.value).length) {
    const users = await getAllUser();
    users?.forEach((user: User) => {
      userIdInfoMaps.value[user.id] = user;
    });
    workFlowStore.setUserIdInfoMaps(userIdInfoMaps.value);
  }
  await updateTable(queryParams.value);
});
onUnmounted(() => {
  EvenBus.$off('queryTable');
});

/**
 * 获取创建者名字
 */
const getCreateUser = computed(() => (createUserId: string) => {
  return userIdInfoMaps.value[createUserId]?.nickname;
});

/**
 * 获取状态描述
 */
const { statusLabelMaps } = useMaps();
const getStatus = computed(() => (status: StatusEnum) => {
  return statusLabelMaps[status];
});

/**
 * 获取默认审核人
 */
const getDefApplyUser = computed(() => (defApplyUserId: string) => {
  return userIdInfoMaps.value[defApplyUserId]?.nickname;
});

/**
 * 更新表格数据
 */
const tableLoading = ref(false);
const queryParams = ref<QueryParams>({
  style: null,
  techGroup: null,
  name: null,
  status: null
});
const tableData = ref<SaveOrUpdateResult[]>([]);
const updateTable = async (params: QueryParams | null) => {
  tableLoading.value = true;
  params && (queryParams.value = { ...params });
  const { success, info } = await getListPageApi(params || queryParams.value);
  if (success) {
    tableData.value = info.records;
  }
  tableLoading.value = false;
};
/**
 * 复制流程
 */
const copyFlow = (row: SaveOrUpdateResult) => {
  EvenBus.$emit('openCreateFlowDialog', { row: cloneDeep(row), mode: 'copy' });
};
/**
 * 查看流程
 */
const handleFlow = async (row: SaveOrUpdateResult) => {
  row.handleLoading = true;
  try {
    const { success, info } = await getNodeListApi(row.id as string);
    if (success) {
      workFlowStore.setInitState();
      workFlowStore.setFlowMainData(info);
      EvenBus.$emit('goWorkFlow', row);
    }
  } finally {
    row.handleLoading = false;
  }
};

/**
 * 编辑流程
 */
const handleEdit = (row: SaveOrUpdateResult) => {
  EvenBus.$emit('openCreateFlowDialog', { row, mode: 'modify' });
};

const handleDelete = async (row: SaveOrUpdateResult) => {
  row.delLoading = true;
  const { success } = await removeProcessApi(row.id as string);
  row.delLoading = false;
  if (success) {
    ElMessage.success('删除成功');
    updateTable(queryParams.value);
  }
};
</script>
<style lang="scss" scoped>
.el-table {
  height: calc(100vh - 170px);
}
</style>
