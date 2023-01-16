<template>
  <el-dialog
    v-model="dialogFormVisible"
    width="540"
    title="流程创建"
    class="create-flow-dialog"
  >
    <el-form
      :model="form"
      ref="ruleFormRef"
      :rules="rules"
      :label-width="115"
      label-position="left"
    >
      <el-form-item label="型号：" prop="model">
        <el-select v-model="form.model" placeholder="请选择型号">
          <el-option
            v-for="item in modelOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="专业组：" prop="proGroup">
        <el-select v-model="form.proGroup" placeholder="请选择专业组">
          <el-option
            v-for="item in proGroupOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="流程名称：" prop="processName">
        <el-input v-model="form.processName" autocomplete="off" />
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
        <el-input v-model="form.starDesc" autocomplete="off" />
      </el-form-item>
      <el-form-item label="■ 说明：" prop="squareDesc">
        <el-input v-model="form.squareDesc" autocomplete="off" />
      </el-form-item>
      <el-form-item label="▲ 说明：" prop="triangleDesc">
        <el-input v-model="form.triangleDesc" autocomplete="off" />
      </el-form-item>
      <el-form-item label="默认审核人：" prop="defaultPerson">
        <el-select v-model="form.defaultPerson" placeholder="请选择默认审核人">
          <el-option label="姚荣臻" value="yrz" />
          <el-option label="庄春阳" value="zcy" />
          <el-option label="赖嘉诚" value="ljc" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm(ruleFormRef)">
          确认
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, reactive, ref, toRaw } from 'vue';
import { QueryParams } from '../types';
import type { FormInstance, FormRules } from 'element-plus';
import EvenBus from '@/utils/eventbus';

const dialogFormVisible = ref(false);
const ruleFormRef = ref<FormInstance>();
const rules = reactive<FormRules>({
  model: [
    {
      required: true,
      message: '请选择型号',
      trigger: 'change'
    }
  ],
  proGroup: [
    {
      required: true,
      message: '请选择专业组',
      trigger: 'change'
    }
  ],
  processName: [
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
    { min: 1, max: 20, message: '1-20字之内', trigger: 'blur' }
  ],
  squareDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 20, message: '1-20字之内', trigger: 'blur' }
  ],
  triangleDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 20, message: '1-20字之内', trigger: 'blur' }
  ],
  defaultPerson: [
    {
      required: true,
      message: '请选择默认审核人',
      trigger: 'change'
    }
  ]
});
const modelOptions = [
  {
    value: 'xh1',
    label: '型号1'
  },
  {
    value: 'xh2',
    label: '型号2'
  }
];
const proGroupOptions = [
  {
    value: 'dianqi',
    label: '电气组'
  },
  {
    value: 'dongli',
    label: '动力组'
  }
];
const form = reactive({
  model: 'xh1',
  proGroup: 'dianqi',
  processName: '机械组分系统产品研制技术流程图',
  startTime: '2023-01-15 10:35:35',
  starDesc: '星号代表xxx',
  squareDesc: '方形代表yyy',
  triangleDesc: '三角代表zzz',
  defaultPerson: 'ljc'
});

const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.validate((valid, fields) => {
    if (valid) {
      EvenBus.$emit('goWorkFlow', toRaw(form));
    } else {
      console.log('error submit!', fields);
    }
  });
};

onMounted(() => {
  EvenBus.$on('openCreateFlowDialog', () => {
    dialogFormVisible.value = true;
  });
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
