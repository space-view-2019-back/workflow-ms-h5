<template>
  <div class="user-add-edit-form">
    <el-form
      ref="ruleFormRef"
      :model="from"
      :rules="rules"
      label-width="150"
      label-position="left"
    >
      <el-form-item
        label="部门/科室："
        class="def-el-form-item cascader"
        prop="deptId"
      >
        <el-cascader
          placeholder="请选择部门/科室"
          v-model="from.deptId"
          :options="User.deptSelect"
          :show-all-levels="false"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item
        label="岗位信息："
        class="def-el-form-item cascader"
        prop="position"
      >
        <el-select
          collapse-tags
          :multiple-limit="1"
          allow-create
          filterable
          default-first-option
          style="width: 100%"
          v-model="from.position"
          :reserve-keyword="false"
          placeholder="请输入岗位信息"
          size="large"
        >
          <el-option
            v-for="item in User.positionList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="姓名：" class="def-el-form-item" prop="nickname">
        <el-input
          style="width: 100%"
          v-model="from.nickname"
          placeholder="请输入姓名"
          size="large"
        />
      </el-form-item>

      <el-form-item label="手机号：" class="def-el-form-item" prop="mobile">
        <el-input
          v-model="from.mobile"
          placeholder="请输入手机号"
          size="large"
          style="width: 100%"
          :disabled="props.type === 'edit'"
        />
      </el-form-item>

      <el-form-item label="专业组：" class="def-el-form-item" prop="techGroup">
        <el-select
          v-model="from.techGroup"
          class="multiple m-2"
          placeholder="请选择专业组"
          collapse-tags
          size="large"
          style="width: 100%"
        >
          <el-option
            v-for="item in workFlow.userGroupList"
            :key="item.label"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="角色：" class="def-el-form-item" prop="role">
        <el-select
          v-model="from.role"
          class="m-2"
          placeholder="请选择角色"
          size="large"
          style="width: 100%"
        >
          <el-option
            v-for="item in workFlow.roleList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { saveOrUpdate } from '@/api/user/index'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import {
  defineEmits,
  defineExpose,
  defineProps,
  onMounted,
  reactive,
  ref,
  watch,
  withDefaults,
} from 'vue'

type PropsType = {
  type: string
  visible: boolean
  user: {
    role: string
    techGroup: string
    mobile: string
    username: string
    nickname: string
    isQueryDetail: boolean
  }
}
const props = withDefaults(defineProps<PropsType>(), {
  type: 'add',
  visible: false,
  user: () => ({
    role: '',
    techGroup: '',
    mobile: '',
    username: '',
    nickname: '',
    isQueryDetail: true,
  }),
})

const ruleFormRef = ref<FormInstance>()
const workFlow = useWorkFlowStore()
const User = useUserStore()
const Emits = defineEmits(['success'])

const from = ref<any>({
  role: '',
  techGroup: '',
  mobile: '',
  username: '',
  nickname: '',
  deptId: [],
  isQueryDetail: true,
})

const rules = reactive<FormRules>({
  nickname: [
    { required: true, message: ' ', trigger: 'blur' },
    { min: 2, max: 10, message: ' ', trigger: 'change' },
  ],
  deptId: [{ required: true, message: ' ', trigger: 'blur' }],
  mobile: [
    { required: true, message: ' ', trigger: 'blur' },
    {
      pattern: /^1[3456789]\d{9}$/,
      message: ' ',
      trigger: 'blur',
    },
  ],
  role: [{ required: true, message: ' ', trigger: 'blur' }],
  position: [{ required: true, message: ' ', trigger: 'blur' }],
  techGroup: [{ required: true, message: ' ', trigger: 'blur' }],
})

const addEditUser = (callback: any) => {
  if (!ruleFormRef.value) {
    return
  }
  ruleFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      const query: any = {
        ...from.value,
      }
      if (query.deptId && Array.isArray(query.deptId)) {
        query.deptId = query.deptId[query.deptId.length - 1]
      }

      const res = await saveOrUpdate(query)
      if (res.success) {
        ElMessage({
          message: `${props.type === 'add' ? '添加' : '修改'}成功!`,
          type: 'success',
        })
        ruleFormRef.value?.resetFields()
        Emits('success')
      }
    } else {
      console.log('error submit!', fields)
    }
    if (callback) {
      callback()
    }
  })
}

// 修改时 初始化用户对象
const setUser = (user: any) => {
  from.value = user
  from.value.username = user.mobile
  from.value.position = user.position
  if (user.techGroup) {
    if (user.techGroup.indexOf(',') > -1) {
      from.value.techGroup = user.techGroup.split(',').filter((i) => i)[0]
    } else {
      from.value.techGroup = [user.techGroup].filter((i) => i)[0]
    }
  }
}

watch([() => props.visible], () => {
  init()
})

onMounted(() => {
  init()
})

const init = () => {
  if (props.visible && props.type === 'edit') {
    setUser(props.user)
  }
  if (props.type === 'add') {
    ruleFormRef.value?.resetFields()
    from.value.techGroup = ''
  }
}

defineExpose({
  addEditUser,
})
</script>

<style lang="scss" scoped>
.user-add-edit-form {
  .el-form {
    width: 100%;

    :deep(.el-form-item__label) {
      width: 70px;
      height: 52px;
      line-height: 52px;
    }

    :deep(.el-form-item__content) {
      flex: none;
      width: 280px;
    }

    :deep(.el-select) {
      margin-left: 0;
    }
  }
}

.cascader {
  :deep(.el-input__wrapper) {
    padding: 1px 15px;
  }
}
</style>
