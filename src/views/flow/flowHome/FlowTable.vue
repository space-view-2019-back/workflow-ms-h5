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
    <vxe-column field="style" title="型号" width="130"></vxe-column>
    <vxe-column field="techGroup" title="专业组" width="130"></vxe-column>
    <vxe-column field="name" title="流程名称" min-width="200"></vxe-column>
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
        {{ getCreateUser(row.createUserId) }}
      </template>
    </vxe-column>
    <vxe-column title="默认审核人" min-width="130">
      <template #default="{ row }">
        {{ getDefApplyUser(row.defApplyUserId) }}
      </template>
    </vxe-column>
    <vxe-column title="操作" min-width="200">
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
    </vxe-column>
  </vxe-table>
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
import { VxeTableInstance } from 'vxe-table';

const workFlowStore = useWorkFlowStore();
const user = useUserStore();

const xTable = ref<VxeTableInstance>();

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
const updateTable = async (params: QueryParams | null) => {
  tableLoading.value = true;
  params && (queryParams.value = { ...params });
  const { success, info } = await getListPageApi(params || queryParams.value);
  if (success && xTable.value) {
    xTable.value.reloadData(info.records);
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

/**
 * 表格高度
 */
const tableHeight = ref(0);
const getHeight = () => {
  const appMain = document.querySelector('.app-main')?.clientHeight || 0;
  const tabBarHeight =
    document.querySelector('.search-bar-container')?.clientHeight || 51;
  tableHeight.value = appMain - tabBarHeight - 30;
};
onMounted(() => {
  getHeight();
  window.onresize = () => {
    getHeight();
  };
});
</script>
<style lang="scss" scoped>
::v-deep .row--stripe {
  background-color: #f9fbff !important;
}
::v-deep .vxe-header--row {
  background-color: #fff;
  .vxe-cell--title {
    color: #646466 !important;
    font-weight: 400;
  }
}
</style>
