<template>
  <div class="user-search">
    <el-form ref="ruleFormRef" :model="query" :inline="true">
      <el-form-item class="title">
        <div class="structure">
          <span class="font-bold">组织架构</span>
          <el-button size="small" @click="addDeptVisible = true">
            <img src="@/assets/icons/add.svg" alt="" />
            <span class="ml-1" style="color: #0c419a">添加</span>
          </el-button>
        </div>
      </el-form-item>

      <el-form-item class="title">
        <span class="font-bold">查询条件：</span>
      </el-form-item>

      <el-form-item label=" ">
        <InputWidthFloatingLabel label="手机号" v-model="query.mobile" />
      </el-form-item>

      <el-form-item label=" ">
        <InputWidthFloatingLabel label="姓名" v-model="query.nickname" />
      </el-form-item>

      <el-form-item label=" ">
        <div style="width: 158px">
          <SelectWithFloatingLabel
            v-model="query.role"
            label="角色"
            :options="workFlow.roleList"
          />
        </div>
      </el-form-item>

      <el-form-item label=" ">
        <div style="width: 158px">
          <SelectWithFloatingLabel
            v-model="query.likeTechGroup"
            label="专业组"
            :options="workFlow.userGroupList"
          />
        </div>
      </el-form-item>
    </el-form>
    <div class="total">
      <el-button class="btn" @click="showDictionaryDialog = true">
        <img src="@/assets/icons/add.svg" alt="" />
        <span>字典配置</span></el-button
      >
      <el-button class="btn" @click="showAddUserDialog">
        <img src="@/assets/icons/add.svg" alt="" />
        <span> 添加用户 </span>
      </el-button>
    </div>
  </div>

  <!-- 新增|编辑弹窗 -->
  <el-dialog
    v-model="addUserConfig.visible"
    :title="type === 'add' ? '添加用户' : '修改用户'"
    width="480"
    class="add-dept-dialog add-user"
  >
    <AddEditForm
      ref="AddEditUserRef"
      :user="user"
      :type="type"
      :visible="addUserConfig.visible"
      @success="userAddEditSuccess"
    />
    <template #footer>
      <span
        class="dialog-footer"
        :class="{ 'show-del': User.isSYS_MANAGE && false }"
      >
        <el-button
          v-if="User.isSYS_MANAGE && false"
          @click="addUserConfig.visible = false"
          color="#a60000"
          class="clone del"
          >删除</el-button
        >

        <span>
          <el-button @click="addUserConfig.visible = false" class="clone"
            >取消</el-button
          >
          <el-button
            @click="addOrUpdateUser"
            :loading="addUserLoading"
            type="primary"
            >{{ type === 'add' ? '确定' : '修改' }}</el-button
          >
        </span>
      </span>
    </template>
  </el-dialog>

  <!-- 字典弹窗 -->
  <el-dialog
    v-model="showDictionaryDialog"
    class="add-dept-dialog"
    title="字典配置"
    width="60%"
  >
    <DictionaryTable
      :enum-list="enumList"
      :update="update"
      :show-clear="showClear"
      :set-show-clear="setShowClear"
    />

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showDictionaryDialog = false" class="clear"
          >取消</el-button
        >
        <el-button @click="showDictionaryDialog = false" type="primary"
          >确定</el-button
        >
      </span>
    </template>
  </el-dialog>

  <!-- 添加部门弹窗 -->
  <el-dialog
    v-model="addDeptVisible"
    title="添加"
    width="480"
    class="add-dept-dialog"
  >
    <el-form
      ref="AddDeptRef"
      :model="form"
      :rules="rules"
      label-position="left"
      label-width="124px"
      style="max-width: 600px"
    >
      <el-form-item label="部门:" prop="deptName">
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
import { deptList, deptSave } from '@/api/workingHoursFilling/index'
import { DeptListRES } from '@/api/workingHoursFilling/types'
import InputWidthFloatingLabel from '@/components/Form/InputWidthFloatingLabel.vue'
import SelectWithFloatingLabel from '@/components/Form/SelectWithFloatingLabel.vue'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EvenBus from '@/utils/eventbus'
import { useOptions } from '@/views/flow/hooks/useOptionsList'
import { ElMessage, type FormRules } from 'element-plus'
import { FormInstance } from 'element-plus'
import { nextTick, onMounted, reactive, ref, watch } from 'vue'

import { OptionsEnum } from '../enum/index'
import { useAddUser } from '../hooks/index'
import { useEnumList } from '../hooks/useEnumList'
import AddEditForm from './AddEditForm.vue'
import DictionaryTable from './DictionaryTable.vue'

const query = reactive({
  role: '',
  status: '',
  mobile: '',
  username: '',
  nickname: '',
  isQueryDetail: true,
  likeTechGroup: '',
  size: 1000,
})

const workFlow = useWorkFlowStore()
// 字典
const { showDictionaryDialog, enumList, update, showClear, setShowClear } =
  useEnumList()

const AddEditUserRef = ref()

// 添加部门弹窗
const AddDeptRef = ref<FormInstance>()
const addDeptVisible = ref<boolean>(false)
const addDeptLoading = ref<boolean>(false)
const rules = reactive<FormRules<{ deptName: string }>>({
  deptName: [{ required: true, message: ' ', trigger: 'blur' }],
})
const form = ref({
  deptName: '',
})
const addDept = async () => {
  if (!AddDeptRef.value) return
  AddDeptRef.value?.validate(async (valid) => {
    if (valid) {
      addDeptLoading.value = true
      const res = await deptSave({
        deptName: form.value.deptName,
        deptType: '1',
      })
      if (res.success) {
        ElMessage.success('添加成功')
        nextTick(() => {
          EvenBus.$emit('changeDept')
        })
        addDeptVisible.value = false
      }
      addDeptLoading.value = false
    }
  })
}

watch([() => addDeptVisible.value], () => {
  if (!addDeptVisible.value) {
    form.value.deptName = ''
  }
})
const cloneAddDept = () => {
  addDeptVisible.value = false
}

let timer: any = null
watch(
  [() => query],
  () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      EvenBus.$emit('changeUserList', query)
    }, 300)
  },
  {
    // 首次渲染组件就触发一次
    immediate: true,
    deep: true,
  }
)

onMounted(() => {
  EvenBus.$emit('changeUserList', query)
})

// 获取角色下拉框
const { getOptions } = useOptions()
getOptions(OptionsEnum.ROLE_LIST)
getOptions(OptionsEnum.USER_GROUP_LIST)
// getOptions(OptionsEnum.POSITION_LIST)

// 添加用户弹窗
const { addUser, addUserConfig } = useAddUser()
const addUserLoading = ref<boolean>(false)
const addOrUpdateUser = () => {
  addUserLoading.value = true
  addUser(AddEditUserRef.value, () => {
    addUserLoading.value = false
    getOptions(OptionsEnum.POSITION_LIST)
  })
}

const showAddUserDialog = () => {
  type.value = 'add'
  addUserConfig.visible = true
}

watch([() => addUserConfig.visible], () => {
  if (addUserConfig.visible) {
    getDeptList()
  }
})

/**
 * 更新部门列表
 */
const deptArray = ref<DeptListRES[]>([])
const User = useUserStore()
const getDeptList = async () => {
  deptArray.value = []
  const res = await deptList()
  res.info.forEach((item) => {
    if (item.children && item.children.length) {
      deptArray.value.push(item)
    }
  })
  User.setDeptSelect(deptArray.value)
}

// 编辑用户
const type = ref('add')
const user = ref()
EvenBus.$on('editUser', (data: any) => {
  addUserConfig.visible = true
  type.value = 'edit'
  user.value = JSON.parse(JSON.stringify(data))
})

const userAddEditSuccess = () => {
  addUserConfig.visible = false
  EvenBus.$emit('changeUserList', query)
}
</script>

<style lang="scss" scoped>
.user-search {
  display: flex;
  flex-wrap: wrap;
  padding-right: 32px;
  margin: 16px 0 0;
  border-bottom: 1px solid #dadada;

  .el-form {
    .title {
      margin-right: 10px;
      font-size: 14px;
    }

    .structure {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 240px;
      padding: 0 16px;

      .el-button {
        padding: 5px;
        border-color: #0c419a;
      }
    }

    :deep(.el-form-item__label) {
      height: 52px;
      line-height: 52px;
    }
  }

  .total {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    justify-content: flex-end;

    .btn {
      padding: 14px;
      margin-right: 10px;
      font-weight: bold;
      color: #0c419a;
      text-align: center;
      border-color: #0c419a;
    }
  }
}
</style>

<style lang="scss">
.add-dept-dialog {
  padding: 24px;

  .el-dialog__title {
    font-size: 14px;
    font-weight: bold;
  }

  .el-dialog__header {
    padding-bottom: 24px;
  }

  .dialog-footer {
    button {
      &:nth-child(1) {
        font-weight: 600;
        color: #0c419a;
      }
    }

    .clear {
      border: 0;
    }
  }
}

.add-user {
  .el-form {
    .el-form-item {
      margin-bottom: 12px;

      .el-form-item__label {
        height: 32px;
        line-height: 32px;
      }

      .el-select {
        margin: 0 !important;
      }

      input,
      .el-select__wrapper {
        height: 32px;
        min-height: 0;
      }
    }
  }
}

.dialog-footer {
  &.show-del {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .clone {
    border: 0;
  }

  .del {
    span {
      color: #fff;
    }

    border: 0;
  }
}
</style>
