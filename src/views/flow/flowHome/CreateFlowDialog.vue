<template>
  <el-dialog
    v-model="dialogFormVisible"
    width="550"
    :title="getMode"
    class="create-flow-dialog"
  >
    <el-form
      :model="form"
      ref="ruleFormRef"
      :rules="rules"
      :label-width="115"
      label-position="left"
    >
      <BaseCascader
        v-model="form.style"
        label="型号："
        prop-name="style"
        :options="modelOptions"
        placeholder="请选择型号"
        :show-all-levels="false"
        :cascader-props="cascaderProps"
      />
      <BaseSelect
        v-model="form.techGroup"
        label="专业组："
        prop-name="techGroup"
        :options="proGroupOptions"
        placeholder="请选择专业组"
      />
      <el-form-item label="流程名称：" prop="name">
        <el-input
          class="el-input-Warning"
          :suffix-icon="WarningFilled"
          v-model="form.name"
          clearable
        />
      </el-form-item>
      <el-form-item label="是否包含假期" prop="">
        <el-checkbox-group
          v-model="form.holidayCfg"
          class="el-checkbox-group-vacation"
        >
          <el-checkbox :label="HolidayEnum.Holiday" border>节假日</el-checkbox>
          <el-checkbox :label="HolidayEnum.Weekend" border>周末</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <el-form-item label="开始时间：" prop="startTime">
        <div class="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            placeholder="请选择开始时间"
            format="YYYY/MM/DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
          <el-icon class="datetime-suffix-icon">
            <WarningFilled />
          </el-icon>
        </div>
      </el-form-item>
      <el-form-item label="★ 说明：" prop="starDesc">
        <el-input
          v-model="form.starDesc"
          clearable
          class="el-input-Warning"
          :suffix-icon="WarningFilled"
        />
      </el-form-item>
      <el-form-item label="■ 说明：" prop="squareDesc">
        <el-input
          v-model="form.squareDesc"
          clearable
          class="el-input-Warning"
          :suffix-icon="WarningFilled"
        />
      </el-form-item>
      <el-form-item label="▲ 说明：" prop="triangleDesc">
        <el-input
          v-model="form.triangleDesc"
          clearable
          class="el-input-Warning"
          :suffix-icon="WarningFilled"
        />
      </el-form-item>
      <BaseSelect
        v-model="form.defApplyUserId"
        label="默认审核人："
        prop-name="defApplyUserId"
        :options="getApproverList"
        placeholder="请选择默认审核人"
      />
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogFormVisible = false" type="primary" link
          >取消</el-button
        >
        <el-button
          type="primary"
          :loading="loading"
          @click="handleConfirm(ruleFormRef)"
        >
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { copyProcess, saveOrUpdate } from '@/api/process'
import {
  HolidayEnum,
  SaveOrUpdateResult,
  saveOrUpdate as saveOrUpdateType,
} from '@/api/process/types'
import BaseCascader from '@/components/Form/BaseCascader.vue'
import BaseSelect from '@/components/Form/BaseSelect.vue'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EvenBus from '@/utils/eventbus'
import { WarningFilled } from '@element-plus/icons-vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'

const workFlowStore = useWorkFlowStore()

const mode = ref<'create' | 'modify' | 'copy'>('create')

const cascaderProps = computed(() => ({
  multiple: mode.value === 'copy',
}))

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '流程创建'
  } else if (mode.value === 'modify') {
    return '编辑流程'
  } else {
    return '复制流程'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()
const rules = reactive<FormRules>({
  style: [
    {
      required: true,
      message: '请选择型号',
      trigger: 'change',
    },
  ],
  techGroup: [
    {
      required: true,
      message: '请选择专业组',
      trigger: 'change',
    },
  ],
  name: [
    { required: true, message: '请输入流程名称', trigger: 'blur' },
    { min: 1, max: 20, message: '1-20字之内', trigger: 'blur' },
  ],
  startTime: [
    {
      type: 'date',
      required: true,
      message: '请选择开始时间',
      trigger: 'change',
    },
  ],
  starDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' },
  ],
  squareDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' },
  ],
  triangleDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' },
  ],
  defApplyUserId: [
    {
      required: true,
      message: '请选择默认审核人',
      trigger: 'change',
    },
  ],
})

/**
 * 型号可选
 */
const modelOptions = computed(() => workFlowStore.styleList)
const baseForm = {
  style: [], // styleId 和 styleIdList 的暂存
  techGroup: '', //专业组
  name: '',
  holidayCfg: [],
  startTime: '',
  starDesc:
    '表示由本专业组设计师负责的工作项目，项目办产保助理参与并给予标准规范上的指导，对输出结果进行审查，形成产保审查记录。',
  squareDesc: '表示由项目办产保助理直接负责的产保工作项目。',
  triangleDesc:
    '表示跨专业组、跨部门的工作项目，原则上总体专业设计部内部的工作项目自行闭环，跨部门的工作项目由室 (中心) 专项调度，必要时由项目办计划助理协助。',
  defApplyUserId: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 专业组
 */
const proGroupOptions = computed(() => workFlowStore.userGroupList)

/**
 * 审核人
 */
const getApproverList = computed(() => {
  return workFlowStore.approverList.map((e) => {
    return {
      label: e.nickname,
      value: e.id,
    }
  })
})

/**
 * 创建或编辑流程
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create' || mode.value === 'modify') {
          const { success, info } = await saveOrUpdate(
            formatFormData(form.value)
          )
          if (!success) return
          workFlowStore.setInitState()
          if (mode.value === 'create') {
            ElMessage.success('创建成功')
            EvenBus.$emit('goWorkFlow', info)
          } else {
            ElMessage.success('修改成功')
          }
        } else if (mode.value === 'copy') {
          const { success } = await copyProcess(formatFormData(form.value))
          if (!success) return
          workFlowStore.setInitState()
          ElMessage.success('复制成功')
        }
        EvenBus.$emit('queryTable', null)
        dialogFormVisible.value = false
      } finally {
        loading.value = false
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}

function formatFormData(formData: any): saveOrUpdateType {
  const cloneForm = cloneDeep(formData)
  if (mode.value === 'create') {
    cloneForm.id && delete cloneForm.id
    cloneForm.styleId = cloneForm.style[cloneForm.style.length - 1]
  } else if (mode.value === 'modify') {
    cloneForm.styleId = cloneForm.style[cloneForm.style.length - 1]
  } else {
    // copy
    const sourceId = formData.id
    cloneForm.id && delete cloneForm.id
    cloneForm.sourceId = sourceId
    cloneForm.styleIdList = cloneForm.style.map(
      (item: string[]) => item[item.length - 1]
    )
  }
  delete cloneForm.style
  return cloneForm
}

interface Process {
  row?: SaveOrUpdateResult
  mode: 'create' | 'modify' | 'copy'
}

onMounted(() => {
  EvenBus.$on('openCreateFlowDialog', (process: Process) => {
    if (process.mode === 'create') {
      if (mode.value !== 'create') {
        // 如果上一次打开过复制或修改，则清空表单
        form.value = cloneDeep(baseForm)
        setTimeout(() => {
          nextTick(() => {
            ruleFormRef.value?.clearValidate()
          })
        }, 0)
      }
      mode.value = 'create'
    } else if (process.mode === 'modify') {
      mode.value = 'modify'
      form.value = { ...process.row, style: [] }
    } else if (process.mode === 'copy') {
      mode.value = 'copy'
      form.value = { ...process.row, style: [] }
    }
    dialogFormVisible.value = true
  })
})
onUnmounted(() => {
  EvenBus.$off('openCreateFlowDialog')
})
</script>
<style lang="scss">
.create-flow-dialog {
  .el-dialog__title {
    font-family: 'Microsoft YaHei', '微软雅黑', sans-serif !important;
    font-size: 14px;
    font-weight: 600 !important;
  }

  .el-dialog__body {
    padding: 30px !important;

    .el-form-item {
      .el-input-Warning {
        .el-input__wrapper {
          .el-input__suffix {
            .el-input__icon {
              display: none;
            }

            .el-input__clear {
              display: none;
            }
          }

          &:hover .el-input__suffix {
            // display: inline-flex;
            .el-input__clear {
              display: inline-flex;
            }
          }
        }
      }

      .startTime {
        position: relative;
        width: 100%;

        .el-input__wrapper {
          .el-input__suffix {
            .el-icon.clear-icon {
              display: none;
            }
          }

          &:hover .el-input__suffix {
            .el-icon.clear-icon {
              display: flex;
            }
          }
        }

        .datetime-suffix-icon {
          position: absolute;
          top: 50%;
          right: 10px;
          display: none;
          transform: translateY(-50%);
        }
      }

      &.is-error {
        .el-input-Warning {
          .el-input__suffix {
            .el-input__icon {
              display: inline-flex;
              color: #f56c6c;
            }
          }
        }

        .startTime {
          position: relative;
          width: 100%;

          .el-input__wrapper {
            .el-input__suffix {
              .el-icon.clear-icon {
                display: none;
              }
            }

            &:hover .el-input__suffix {
              .el-icon.clear-icon {
                display: flex;
                margin-right: 18px;
              }
            }
          }

          .datetime-suffix-icon {
            position: absolute;
            top: 50%;
            right: 10px;
            display: inline-block;
            color: #f56c6c;
            transform: translateY(-50%);
          }
        }
      }
    }
  }
}
</style>
<style lang="scss" scoped>
.el-checkbox-group-vacation {
  .el-checkbox {
    margin-right: 10px;

    &:last-of-type {
      padding: 0 16px;
      margin-right: 0;
    }
  }
}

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
