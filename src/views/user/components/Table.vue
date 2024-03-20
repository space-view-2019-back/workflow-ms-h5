<template>
  <div class="Table">
    <div class="structure-list" :style="{ height: tableHeight + 'px' }">
      <el-menu
        :default-active="deptActiveIndex"
        active-text-color="#0c419a"
        :class="{ showBgc: queryData && queryData.deptId }"
        @change="setQuery"
      >
        <div v-for="item in deptArray" :key="item.id">
          <div v-if="item.children && item.children.length">
            <el-sub-menu :index="item.id">
              <template #title>
                <el-dropdown
                  ref="dropdown1"
                  trigger="contextmenu"
                  placement="bottom-end"
                  popper-class="structure-popper"
                >
                  <div class="el-dropdown-link">
                    {{ item.deptName }}
                  </div>

                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="addDeptFun(item)"
                        >添加</el-dropdown-item
                      >
                      <el-dropdown-item @click="updateDept(item)"
                        >编辑</el-dropdown-item
                      >
                      <el-dropdown-item @click="delDept(item)"
                        >删除</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
              <el-menu-item
                :index="childrenItem.id"
                class="context-menu"
                v-for="childrenItem in item.children"
                :key="childrenItem.id"
              >
                <el-dropdown
                  ref="dropdown1"
                  trigger="contextmenu"
                  placement="bottom-end"
                  popper-class="structure-popper"
                >
                  <div class="el-dropdown-link" @click="setQuery(childrenItem)">
                    {{ childrenItem.deptName }}
                  </div>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="updateDept(childrenItem)"
                        >编辑</el-dropdown-item
                      >
                      <el-dropdown-item @click="delDept(childrenItem)"
                        >删除</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </el-menu-item>
            </el-sub-menu>
          </div>
          <div v-else>
            <el-dropdown
              ref="dropdown1"
              trigger="contextmenu"
              placement="bottom-end"
              popper-class="structure-popper"
            >
              <el-menu-item @click="setQuery(item)" :index="item.id">{{
                item.deptName
              }}</el-menu-item>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="addDeptFun(item)"
                    >添加</el-dropdown-item
                  >
                  <el-dropdown-item @click="updateDept(item)"
                    >编辑</el-dropdown-item
                  >
                  <el-dropdown-item @click="delDept(item)"
                    >删除</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-menu>
    </div>
    <div class="Table-main">
      <vxe-table
        stripe
        border="inner"
        show-overflow
        show-header-overflow
        ref="xTable"
        :height="tableHeight"
        :row-config="{
          isHover: true,
          useKey: true,
          height: 50,
        }"
        :scroll-y="{ enabled: true }"
        :export-config="{}"
        :loading="tableLoading"
        :sort-config="{ trigger: 'cell' }"
        align="center"
        :checkbox-config="{ checkField: 'checked' }"
      >
        <vxe-column
          type="seq"
          fixed="left"
          title="序号"
          width="100"
        ></vxe-column>
        <vxe-column field="mobile" title="手机号"></vxe-column>
        <vxe-column field="nickname" title="姓名"></vxe-column>
        <vxe-column title="角色">
          <template #default="{ row }">
            <div style="text-align: center">
              <span
                v-if="workFlow.roleList.find((item) => item.value === row.role)"
                >{{
                  workFlow.roleList.find((item) => item.value === row.role)
                    ?.label
                }}</span
              >
            </div>
          </template>
        </vxe-column>
        <vxe-column field="techGroup" title="专业组">
          <template #default="{ row }">
            <div v-if="row.techGroup" class="techGroup">
              <el-tag
                v-for="(item, index) in row.techGroup
                  .split(',')
                  .filter((i) => i)"
                style="margin: 5px"
                type="info"
                :key="index"
              >
                <span>{{ item }}</span>
              </el-tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="createTime" title="创建时间"></vxe-column>

        <vxe-column title="在线状态">
          <template #default="{ row }">
            <div>
              <el-tag v-if="row.onLine" type="info">在线</el-tag>
              <el-tag v-else class="ml-2">离线</el-tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="最后登录信息" width="189">
          <template #default="{ row }">
            <div v-if="row.lastLoginLog" class="login-info">
              <div>IP: {{ row.lastLoginLog.loginIp }}</div>
              <div>时间: {{ row.lastLoginLog.loginTime }}</div>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="状态" min-width="80">
          <template #default="{ row }">
            <div class="buns">
              <el-button type="primary" link @click="editUser(row)"
                >编辑</el-button
              >

              <el-popconfirm
                width="220"
                confirm-button-text="确认"
                cancel-button-text="取消"
                icon-color="#f56c6c"
                :title="`确定${row.status ? '禁用' : '启用'}${row.nickname}?`"
                @confirm="setUserStatus(row)"
              >
                <template #reference>
                  <el-button link :type="row.status ? 'danger' : 'success'">
                    {{ row.status ? '禁用' : '启用' }}
                  </el-button>
                </template>
              </el-popconfirm>

              <el-popconfirm
                width="220"
                confirm-button-text="确认"
                cancel-button-text="取消"
                icon-color="#e6a23c"
                :title="`确定下线${row.nickname}?`"
                @confirm="userCancel(row)"
              >
                <template #reference>
                  <el-button link type="primary">下线</el-button>
                </template>
              </el-popconfirm>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
      <!-- <div class="page">
        <el-pagination
          v-model:current-page="current"
          v-model:page-size="data.size"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="data.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div> -->
    </div>
  </div>

  <!-- 添加部门弹窗 -->
  <el-dialog
    v-model="addDeptVisible"
    :title="deptDialogTitle"
    width="480"
    class="add-dept-dialog"
  >
    <el-form
      :model="form"
      :rules="rules"
      ref="ruleFormRef"
      label-position="left"
      label-width="124px"
      style="max-width: 600px"
      v-if="userOperateType != 'del'"
    >
      <el-form-item :label="deptTypeLabel" prop="deptName">
        <el-input v-model="form.deptName" placeholder="请填写部门" />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cloneAddDept" text class="clone">取消</el-button>
        <el-button color="#0c419a" :loading="addDeptLoading" @click="addDept"
          >确认</el-button
        >
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { changeUserStatus, userLogout } from '@/api/user/index'
import { deptList, deptRemove, deptSave } from '@/api/workingHoursFilling/index'
import { DeptListRES } from '@/api/workingHoursFilling/types'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EvenBus from '@/utils/eventbus'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { VxeTableInstance } from 'vxe-table'

import { useUserList } from '../hooks/index'

const xTable = ref<VxeTableInstance>()
const ruleFormRef = ref<FormInstance>()

const workFlow = useWorkFlowStore()
const User = useUserStore()
const { data, tableLoading, getData } = useUserList()

const queryData = ref()
// 初始化
EvenBus.$on('changeUserList', (query: any) => {
  queryData.value = query
  getData(query)
})

// 监听返回值
watch([() => data.data], () => {
  const $table = xTable.value
  // 使用函数式加载
  if ($table) {
    $table.reloadData(data.data)
  }
})

const editUser = (data: any) => {
  EvenBus.$emit('editUser', data)
}

// const current = ref(0)
// const size = ref(10)
// const handleSizeChange = (pageSize: number) => {
//   size.value = pageSize
//   queryData.value.size = size
//   localStorage.setItem('userListSize', `${pageSize}`)
//   getData(queryData.value)
// }
// const handleCurrentChange = (pageCurrent: number) => {
//   current.value = pageCurrent
//   queryData.value.current = current
//   getData(queryData.value)
// }

// 修改用户状态
const setUserStatus = async (row: any) => {
  const res = await changeUserStatus({
    status: row.status ? 0 : 1,
    userId: row.id,
  })

  if (res.success) {
    ElMessage({
      message: '修改成功',
      type: 'success',
    })
    getData(queryData.value)
  } else {
    ElMessage({
      message: '修改失败',
      type: 'warning',
    })
  }
}

// 注销用户
const userCancel = async (row: any) => {
  const res = await userLogout({
    userId: row.id,
  })

  if (res.success) {
    ElMessage({
      message: '注销成功',
      type: 'success',
    })
    getData(queryData.value)
  } else {
    ElMessage({
      message: '注销失败',
      type: 'warning',
    })
  }
}

onMounted(() => {
  getHeight()
  getDeptList()
  window.onresize = () => {
    getHeight()
  }
  EvenBus.$on('changeDept', getDeptList)
})

const tableHeight = ref(0)
const getHeight = () => {
  const appMain = document.querySelector('.app-main')?.clientHeight || 0
  const tabBarHeight =
    document.querySelector('.user-search')?.clientHeight || 0 + 40
  tableHeight.value = appMain - tabBarHeight - 20
}

/**
 * 获取部门列表
 */
const deptArray = ref<DeptListRES[]>([])
const deptActiveIndex = ref<string>('')
const getDeptList = async () => {
  const res = await deptList()
  deptArray.value = res.info
  User.setDeptList(res.info)
}

// 添加科室弹窗
const addDeptVisible = ref<boolean>(false)
const addDeptLoading = ref<boolean>(false)
const rules = reactive<FormRules<{ deptName: string }>>({
  deptName: [{ required: true, message: ' ', trigger: 'blur' }],
})
const form = ref({
  deptName: '',
})
const addDept = async () => {
  if (!currentDept.value) return
  if (userOperateType.value == 'del') {
    addDeptLoading.value = true
    const res = await deptRemove(currentDept.value.id)
    if (res.success) {
      ElMessage.success('删除成功')
      getDeptList()
      addDeptVisible.value = false
    }
    addDeptLoading.value = false
    return
  }
  if (!ruleFormRef.value) return
  ruleFormRef.value?.validate(async (valid) => {
    if (valid) {
      console.log(valid, 'valid')
      addDeptLoading.value = true
      const data: any = {
        id: currentDept.value?.id,
        deptName: form.value.deptName,
        deptType: currentDept.value?.deptType,
      }
      if (userOperateType.value == 'add') {
        data['parentId'] = currentDept.value?.id
        data['deptType'] = '2'
        delete data.id
      }
      if (userOperateType.value == 'update') {
        data['parentId'] = currentDept.value?.parentId
      }
      const res = await deptSave(data)
      if (res.success) {
        ElMessage.success('添加成功')
        getDeptList()
        addDeptVisible.value = false
      }
      addDeptLoading.value = false
    }
  })
}
const setQuery = (e) => {
  if (queryData.value.deptId == e.id) {
    queryData.value.deptId = ''
    getData(queryData.value)
    return
  }
  queryData.value.deptId = e.id
  getData(queryData.value)
}

// 科室 | 部门编辑
const currentDept = ref<DeptListRES>()
const currentDeptType = ref<'1' | '2'>('1')
const userOperateType = ref<'add' | 'update' | 'del'>('add')
const deptTypeLabel = computed(() => {
  if (currentDeptType.value == '1') {
    if (userOperateType.value == 'add') {
      return '科室:'
    }
    return '部门:'
  }

  if (currentDeptType.value == '2') {
    return '科室:'
  }
  return '科室'
})

const deptDialogTitle = computed(() => {
  if (userOperateType.value == 'add') {
    return '添加'
  }
  if (userOperateType.value == 'update') {
    return '编辑'
  }
  return `是否确认删除${currentDept.value?.deptName}`
})

const cloneAddDept = () => {
  addDeptVisible.value = false
}
const addDeptFun = (row: DeptListRES) => {
  userOperateType.value = 'add'
  currentDept.value = row
  form.value.deptName = ''
  addDeptVisible.value = true
  currentDeptType.value = row.deptType
}

const updateDept = (row: DeptListRES | any) => {
  userOperateType.value = 'update'
  currentDept.value = row
  currentDeptType.value = row.deptType
  form.value.deptName = row.deptName
  addDeptVisible.value = true
}

const delDept = (row: DeptListRES | any) => {
  userOperateType.value = 'del'
  currentDept.value = row
  currentDeptType.value = row.deptType
  form.value.deptName = row.deptName
  addDeptVisible.value = true
}

// 注销事件
onUnmounted(() => {
  EvenBus.$off('changeUserList')
})
</script>

<style lang="scss" scoped>
.page {
  padding-top: 7px;
  border-top: 1px solid #e8eaec;

  .el-pagination {
    justify-content: center;
  }
}

.Table {
  display: flex;
  align-items: center;
  color: #000;

  .vxe-table {
    flex: 1;
  }

  .vxe-table--render-default {
    color: #000;
  }

  .Table-main {
    width: calc(100% - 240px);
  }

  :deep(.login-info) {
    font-size: 12px;
    line-height: 19px;
    color: #000;
  }
}

.buns {
  button {
    padding: 0 6px !important;
    margin: 0 !important;
  }

  .el-button--danger {
    color: #a60202;
  }
}

.structure-list {
  width: 240px;
  height: 100%;
  user-select: none;

  .el-menu {
    height: 100%;
  }

  .el-dropdown {
    width: 100%;

    li {
      width: 100%;
    }
  }

  .el-menu-item:hover {
    background-color: #f9fbff !important;
  }

  .is-active {
    background-color: none !important;
  }

  .el-sub-menu {
    .el-menu-item {
      font-size: 12px;
      color: #646466;
    }

    .el-dropdown,
    .el-dropdown-link {
      width: 100%;
      height: 100%;
    }

    .el-dropdown-link {
      padding-left: 20px;
      line-height: 56px;
    }

    li {
      padding: 0 !important;

      .el-dropdown {
        width: 100%;
        height: 100%;

        .el-dropdown-link {
          width: 100%;
          height: 100%;
          padding-left: 48px;
          line-height: 50px;
        }
      }
    }
  }

  .el-menu-item {
    color: #000;
  }
}

.showBgc {
  .is-active {
    background-color: #f9fbff !important;
  }
}

:deep(.techGroup) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  height: 50px;
  overflow-y: auto;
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

.el-tag--default {
  color: rgba($color: #000, $alpha: 38%);
  background-color: #fff;
  border-color: rgba($color: #000, $alpha: 38%);
}

.el-tag--info {
  color: #0c419a;
  background-color: #fff;
  border-color: #0c419a;
}

:deep(.el-sub-menu__title) {
  padding: 0 !important;
  font-size: 14px;
  color: #000;

  .el-dropdown-link {
    color: #000;
  }
}
</style>

<style lang="scss">
.structure-list {
  width: 240px;
  overflow-y: auto;

  .el-sub-menu__icon-arrow {
    font-size: 16px;
    font-weight: 600;
    color: #0c419a;
  }
}

.structure-popper {
  .el-dropdown-menu__item {
    min-width: 180px;
  }
}

.dialog-footer {
  .clone {
    border: 0;
  }
}
</style>
