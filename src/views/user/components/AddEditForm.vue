<template>
  <div class="user-add-edit-form">
    <el-form ref="ruleFormRef" :model="from" :rules="rules">
      <el-form-item label="手机号" class="def-el-form-item" prop="mobile">
        <el-input
          v-model="from.mobile"
          placeholder="输入手机号"
          size="large"
          :disabled="props.type === 'edit'"
        />
      </el-form-item>

      <el-form-item label="昵称" class="def-el-form-item" prop="nickname">
        <el-input v-model="from.nickname" placeholder="输入昵称" size="large" />
      </el-form-item>

      <el-form-item label="角色" class="def-el-form-item" prop="role">
        <el-select
          v-model="from.role"
          class="m-2"
          placeholder="选择角色"
          size="large"
        >
          <el-option
            v-for="item in workFlow.roleList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="分组" class="def-el-form-item" prop="techGroup">
        <el-select
          v-model="from.techGroup"
          class="m-2"
          multiple
          placeholder="选择分组"
          size="large"
        >
          <el-option
            v-for="item in workFlow.userGroupList"
            :key="item.label"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  reactive,
  defineExpose,
  defineEmits,
  defineProps,
  withDefaults,
  watch,
  onMounted
} from 'vue';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import type { FormInstance, FormRules } from 'element-plus';
import { saveOrUpdate } from '@/api/user/index';
import { ElMessage } from 'element-plus';

type PropsType = {
  type: string;
  visible: boolean;
  user: {
    role: string;
    techGroup: string[];
    mobile: string;
    username: string;
    nickname: string;
    isQueryDetail: boolean;
  };
};
const props = withDefaults(defineProps<PropsType>(), {
  type: 'add',
  visible: false,
  user: {
    role: '',
    techGroup: [],
    mobile: '',
    username: '',
    nickname: '',
    isQueryDetail: true
  }
});

const ruleFormRef = ref<FormInstance>();
const workFlow = useWorkFlowStore();
const Emits = defineEmits(['success']);

const from = ref({
  role: '',
  techGroup: [],
  mobile: '',
  username: '',
  nickname: '',
  isQueryDetail: true
});

const rules = reactive<FormRules>({
  nickname: [
    { required: true, message: '请输入用户昵称', trigger: 'blur' },
    { min: 2, max: 10, message: '用户昵称输入有误', trigger: 'change' }
  ],
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    {
      pattern: /^(0|86|17951)?(13[0-9]|15[012356789]|166|17[3678]|18[0-9]|14[57])[0-9]{8}$/,
      message: '手机号输入有误',
      trigger: 'change'
    }
  ],
  role: [{ required: true, message: '请选择用户分组', trigger: 'blur' }],
  techGroup: [{ required: true, message: '请选择用户角色', trigger: 'blur' }]
});

const addEditUser = () => {
  if (!ruleFormRef.value) {
    return;
  }
  ruleFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      from.value.username = from.value.mobile;
      from.value.techGroup = ',' + from.value.techGroup.join(',');
      const res = await saveOrUpdate(from.value);
      if (res.success) {
        ElMessage({
          message: `${props.type === 'add' ? '添加' : '修改'}成功!`,
          type: 'success'
        });
        ruleFormRef.value?.resetFields();
        Emits('success');
      }
    } else {
      console.log('error submit!', fields);
    }
  });
};

// 修改时 初始化用户对象
const setUser = (user: any) => {
  from.value = user;
  from.value.username = user.mobile;
  if (user.techGroup) {
    if (user.techGroup.indexOf(',') > -1) {
      from.value.techGroup = user.techGroup.split(',').filter(i => i);
    } else {
      from.value.techGroup = [user.techGroup].filter(i => i);
    }
  }
};

watch([() => props.visible], () => {
  init();
});

onMounted(() => {
  init();
});

const init = () => {
  if (props.visible && props.type === 'edit') {
    setUser(props.user);
  }
  if (props.type === 'add') {
    ruleFormRef.value?.resetFields();
    from.value.techGroup = [];
  }
};

defineExpose({
  addEditUser
});
</script>

<style lang="scss" scoped>
.user-add-edit-form {
  .el-form {
    width: 100%;
    ::v-deep(.el-form-item__label) {
      width: 70px;
      height: 52px;
      line-height: 52px;
    }
    ::v-deep(.el-form-item__content) {
      width: 60%;
      flex: none;
    }
    ::v-deep(.el-select) {
      margin-left: 0;
    }
  }
}
</style>
