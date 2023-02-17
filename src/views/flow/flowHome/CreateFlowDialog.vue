<template>
  <el-dialog
    v-model="dialogFormVisible"
    width="540"
    :title="mode === 'create' ? '流程创建' : '编辑'"
    class="create-flow-dialog"
  >
    <el-form
      :model="form"
      ref="ruleFormRef"
      :rules="rules"
      :label-width="115"
      label-position="left"
    >
      <el-form-item label="型号：" prop="style">
        <el-select v-model="form.style" placeholder="请选择型号">
          <el-option
            v-for="item in modelOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="专业组：" prop="techGroup">
        <el-select v-model="form.techGroup" placeholder="请选择专业组">
          <el-option
            v-for="item in proGroupOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="流程名称：" prop="name">
        <el-input v-model="form.name" clearable />
      </el-form-item>
      <el-form-item label="开始时间：" prop="startTime">
        <el-date-picker
          v-model="form.startTime"
          type="datetime"
          placeholder="请选择开始时间"
          format="YYYY/MM/DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="★ 说明：" prop="starDesc">
        <el-input v-model="form.starDesc" clearable />
      </el-form-item>
      <el-form-item label="■ 说明：" prop="squareDesc">
        <el-input v-model="form.squareDesc" clearable />
      </el-form-item>
      <el-form-item label="▲ 说明：" prop="triangleDesc">
        <el-input v-model="form.triangleDesc" clearable />
      </el-form-item>
      <el-form-item label="默认审核人：" prop="defApplyUserId">
        <el-select v-model="form.defApplyUserId" placeholder="请选择默认审核人">
          <el-option
            v-for="item in approverList"
            :key="item.id"
            :label="item.nickname"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="loading"
          @click="handleConfirm(ruleFormRef)"
        >
          {{ mode === 'create' ? '创建' : '确定' }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import EvenBus from '@/utils/eventbus';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { getUserListApi } from '@/api/auth';
import { saveOrUpdate } from '@/api/process';
import { User } from '@/api/auth/types';
import { RoleEnum } from '../types';
import { SaveOrUpdateResult } from '@/api/process/types';

const workFlowStore = useWorkFlowStore();

const mode = ref<'create' | 'modify'>('create');
const dialogFormVisible = ref(false);
const ruleFormRef = ref<FormInstance>();
const rules = reactive<FormRules>({
  style: [
    {
      required: true,
      message: '请选择型号',
      trigger: 'change'
    }
  ],
  techGroup: [
    {
      required: true,
      message: '请选择专业组',
      trigger: 'change'
    }
  ],
  name: [
    { required: true, message: '请输入流程名称', trigger: 'blur' },
    { min: 1, max: 20, message: '1-20字之内', trigger: 'blur' }
  ],
  startTime: [
    {
      type: 'date',
      required: true,
      message: '请选择开始时间',
      trigger: 'change'
    }
  ],
  starDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' }
  ],
  squareDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' }
  ],
  triangleDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' }
  ],
  defApplyUserId: [
    {
      required: true,
      message: '请选择默认审核人',
      trigger: 'change'
    }
  ]
});

/**
 * 型号可选
 */
const modelOptions = computed(() => workFlowStore.styleList);
const form = ref<Partial<SaveOrUpdateResult>>({
  style: '',
  techGroup: '', //专业组
  name: '',
  startTime: '',
  starDesc:
    '表示由本专业组设计师负责的工作项目，项目办产保助理参与并给予标准规范上的指导，对输出结果进行审查，形成产保审查记录。',
  squareDesc: '表示由项目办产保助理直接负责的产保工作项目。',
  triangleDesc:
    '表示跨专业组、跨部门的工作项目，原则上总体专业设计部内部的工作项目自行闭环，跨部门的工作项目由室 (中心) 专项调度，必要时由项目办计划助理协助。',
  defApplyUserId: ''
});

/**
 * 专业组
 */
const proGroupOptions = computed(() => workFlowStore.userGroupList);
// const changeProGroup = async () => {
//   const params = {
//     size: 1000,
//     current: 1
//   };
//   // 责任人列表
//   let { success, info } = await getUserListApi({
//     ...params,
//     roleIds: [RoleEnum.NODE_DUTY]
//   });
//   if (success) {
//     workFlowStore.setDutyUserList(info.records);
//   }
// };

/**
 * 审核人
 */
const approverList = computed(() => workFlowStore.approverList);
// const approverList = ref<User[]>([]);
// (async function getApproverList() {
//   let { success, info } = await getUserListApi({
//     size: 1000,
//     current: 1,
//     roleIds: [RoleEnum.SYS_MANAGE, RoleEnum.NODE_APPROVE]
//   });
//   if (success) {
//     approverList.value = info.records;
//     workFlowStore.setApproverList(info.records);
//   }
// })();

/**
 * 创建或编辑流程
 */
const loading = ref(false);
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.validate(async (valid, fields) => {
    if (valid) {
      if (mode.value === 'create') {
        form.value.id && delete form.value['id'];
      }
      loading.value = true;
      try {
        const { success, info } = await saveOrUpdate(form.value);
        if (!success) return;
        workFlowStore.setInitState();
        if (mode.value === 'create') {
          ElMessage.success('创建成功');
          EvenBus.$emit('goWorkFlow', info);
        } else {
          ElMessage.success('修改成功');
        }
        EvenBus.$emit('queryTable', null);
        dialogFormVisible.value = false;
      } finally {
        loading.value = false;
      }
    } else {
      console.log('error submit!', fields);
    }
  });
};

onMounted(() => {
  EvenBus.$on(
    'openCreateFlowDialog',
    (value: 'create' | SaveOrUpdateResult) => {
      if (value === 'create') {
        mode.value = value;
      } else {
        mode.value = 'modify';
        form.value = { ...value };
      }
      dialogFormVisible.value = true;
    }
  );
});
onUnmounted(() => {
  EvenBus.$off('openCreateFlowDialog');
});
</script>
<style lang="scss">
.create-flow-dialog {
  .el-dialog__body {
    padding: 30px 60px !important;
  }
}
</style>
<style lang="scss" scoped>
.el-button--text {
  margin-right: 15px;
}
.el-select {
  width: 100%;
}
:deep(.el-input) {
  width: 100% !important;
}
</style>
