<template>
  <div>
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
      :checkbox-config="{ checkField: 'checked' }"
    >
      <vxe-column type="seq" width="70" fixed="left" title="序号"></vxe-column>
      <vxe-column field="mobile" title="电话" width="130"></vxe-column>
      <vxe-column field="username" title="用户名" width="130"></vxe-column>
      <vxe-column field="nickname" title="昵称" width="130"></vxe-column>
      <vxe-column title="在线情况" width="100">
        <template #default="{ row }">
          <div>
            <el-tag v-if="row.onLine">在线</el-tag>
            <el-tag v-else class="ml-2" type="info">离线</el-tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="techGroup" title="分组">
        <template #default="{ row }">
          <div v-if="row.techGroup" class="techGroup">
            <el-tag
              v-for="(item, index) in row.techGroup.split(',').filter(i => i)"
              style="margin: 5px"
              :key="index"
            >
              <span>{{ item }}</span>
            </el-tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="角色" width="80">
        <template #default="{ row }">
          <div>
            <el-tag
              v-if="workFlow.roleList.find(item => item.value === row.role)"
              >{{
                workFlow.roleList.find(item => item.value === row.role)?.label
              }}</el-tag
            >
          </div>
        </template>
      </vxe-column>
      <vxe-column field="createTime" title="创建时间"></vxe-column>

      <vxe-column title="最后登录信息" width="189">
        <template #default="{ row }">
          <div v-if="row.lastLoginLog">
            <div><b>IP:</b> {{ row.lastLoginLog.loginIp }}</div>
            <div><b>时间:</b> {{ row.lastLoginLog.loginTime }}</div>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="管理" minWidth="80">
        <template #default="{ row }">
          <div>
            <el-button type="primary" @click="editUser(row)">修改</el-button>

            <el-popconfirm
              width="220"
              confirm-button-text="确认"
              cancel-button-text="取消"
              icon-color="#f56c6c"
              :title="`确定${row.status ? '禁用' : '启用'}${row.nickname}?`"
              @confirm="setUserStatus(row)"
            >
              <template #reference>
                <el-button :type="row.status ? 'danger' : 'success'">
                  {{ row.status ? '禁用' : '启用' }}
                </el-button>
              </template>
            </el-popconfirm>

            <el-popconfirm
              width="220"
              confirm-button-text="确认"
              cancel-button-text="取消"
              icon-color="#e6a23c"
              :title="`确定注销${row.nickname}?`"
              @confirm="userCancel(row)"
            >
              <template #reference>
                <el-button type="warning">注销</el-button>
              </template>
            </el-popconfirm>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <div class="page">
      <el-pagination
        v-model:current-page="current"
        v-model:page-size="data.size"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="data.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { VxeTableInstance } from 'vxe-table';
import { useUserList } from '../hooks/index';
import EvenBus from '@/utils/eventbus';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { changeUserStatus, userLogout } from '@/api/user/index';
import { ElMessage } from 'element-plus';

const xTable = ref<VxeTableInstance>();

const workFlow = useWorkFlowStore();
const { data, tableLoading, getData } = useUserList();

const queryData = ref();
// 初始化
EvenBus.$on('changeUserList', (query: any) => {
  queryData.value = query;
  getData(query);
});

// 监听返回值
watch([() => data.data], () => {
  const $table = xTable.value;
  // 使用函数式加载
  if ($table) {
    $table.reloadData(data.data);
  }
});

const editUser = (data: any) => {
  EvenBus.$emit('editUser', data);
};

const current = ref(0);
const size = ref(10);
const handleSizeChange = (pageSize: number) => {
  size.value = pageSize;
  queryData.value.size = size;
  localStorage.setItem('userListSize', `${pageSize}`);
  getData(queryData.value);
};
const handleCurrentChange = (pageCurrent: number) => {
  current.value = pageCurrent;
  queryData.value.current = current;
  getData(queryData.value);
};

// 修改用户状态
const setUserStatus = async (row: any) => {
  const res = await changeUserStatus({
    status: row.status ? 0 : 1,
    userId: row.id
  });

  if (res.success) {
    ElMessage({
      message: '修改成功',
      type: 'success'
    });
    getData(queryData.value);
  } else {
    ElMessage({
      message: '修改失败',
      type: 'warning'
    });
  }
};

// 注销用户
const userCancel = async (row: any) => {
  const res = await userLogout({
    userId: row.id
  });

  if (res.success) {
    ElMessage({
      message: '注销成功',
      type: 'success'
    });
    getData(queryData.value);
  } else {
    ElMessage({
      message: '注销失败',
      type: 'warning'
    });
  }
};

onMounted(() => {
  getHeight();
  window.onresize = () => {
    getHeight();
  };
});

const tableHeight = ref(0);
const getHeight = () => {
  const appMain = document.querySelector('.app-main')?.clientHeight || 0;
  const tabBarHeight =
    document.querySelector('.user-search')?.clientHeight || 0 + 40;
  tableHeight.value = appMain - tabBarHeight - 80;
};

// 注销事件
onUnmounted(() => {
  EvenBus.$off('changeUserList');
});
</script>

<style lang="scss" scoped>
.page {
  margin-top: 10px;
  .el-pagination {
    justify-content: center;
  }
}

::v-deep(.techGroup) {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  height: 60px;
  overflow-y: auto;
}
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
.el-tag--default {
  color: rgba($color: #000000, $alpha: 0.38);
  background-color: #fff;
  border-color: rgba($color: #000000, $alpha: 0.38);
}
.el-tag--info {
  color: #0c419a;
  background-color: #fff;
  border-color: #0c419a;
}
</style>
