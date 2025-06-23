<template>
  <el-dialog
    v-model="dialogFormVisible"
    width="550"
    :title="getMode"
    class="create-flow-dialog"
    :close-on-click-modal="false"
  >
    <el-form
      :model="form"
      ref="ruleFormRef"
      :rules="rules"
      :label-width="138"
      label-position="left"
    >
      <BaseCascader
        v-model="form.style"
        label="型号："
        prop-name="style"
        :options="modelOptions"
        placeholder="请选择型号"
        :show-all-levels="false"
      />
      <BaseSelect
        v-model="form.techGroup"
        label="专业组："
        prop-name="techGroup"
        :options="proGroupOptions"
        placeholder="请选择专业组"
      />
      <BaseSelect
        v-model="form.systemGroup"
        label="分系统工作名称："
        prop-name="systemGroup"
        :options="systemGroupOptions"
        placeholder="请选择分系统工作名称"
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
          :disabled="
            Boolean(form.nodeId) || mode === 'modify' || mode === 'copy'
          "
        >
          <el-checkbox :value="HolidayEnum.Holiday" border>节假日</el-checkbox>
          <el-checkbox :value="HolidayEnum.Weekend" border>周末</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <el-form-item label="开始时间：" prop="startTime">
        <div class="startTime">
          <el-date-picker
            :disabled="Boolean(form.nodeId)"
            v-model="form.startTime"
            type="datetime"
            placeholder="请选择开始时间"
            format="YYYY/MM/DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:00"
            popper-class="startTime-popper"
          />
          <el-icon class="datetime-suffix-icon">
            <WarningFilled />
          </el-icon>
        </div>
      </el-form-item>
      <el-form-item
        label="结束时间："
        prop="endTime"
        v-if="mode !== 'createChildFlow'"
      >
        <div class="startTime">
          <el-date-picker
            :disabled="Boolean(form.nodeId)"
            v-model="form.endTime"
            type="datetime"
            placeholder="请选择结束时间"
            format="YYYY/MM/DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:00"
            popper-class="startTime-popper"
            :min-date="form.startTime"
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
      <el-form-item label="默认审核人：" prop="defApplyUserId">
        <el-cascader
          class="w-full"
          :options="workFlowStore.userList"
          v-model="form.defApplyUserId"
          :show-all-levels="false"
          filterable
        ></el-cascader>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-popconfirm
          v-if="
            user.isSYS_MANAGE &&
            !form.nodeId &&
            Boolean(form.id) &&
            mode !== 'copy'
          "
          title="确认删除？"
          @confirm="handleDelete"
        >
          <template #reference>
            <el-button
              type="danger"
              style="color: #a60202"
              plain
              :loading="delLoading"
              >删除
            </el-button>
          </template>
        </el-popconfirm>

        <div class="item-center flex flex-1 justify-end">
          <el-button @click="dialogFormVisible = false" type="primary" link
            >取消</el-button
          >
          <el-button
            type="primary"
            :loading="loading"
            v-if="user.isSYS_MANAGE"
            @click="handleConfirm(ruleFormRef)"
          >
            确定
          </el-button>
        </div>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { BasicModel } from '@/api/auth/types'
import { joinProcessApi } from '@/api/node'
import {
  copyProcess,
  getProcessTimeApi,
  removeProcessApi,
  saveOrUpdate,
} from '@/api/process'
import {
  HolidayEnum,
  SaveOrUpdateResult,
  saveOrUpdate as saveOrUpdateType,
} from '@/api/process/types'
import BaseCascader from '@/components/Form/BaseCascader.vue'
import BaseSelect from '@/components/Form/BaseSelect.vue'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import { findParents } from '@/utils/arrayUtil'
import EvenBus from '@/utils/eventbus'
import { WarningFilled } from '@element-plus/icons-vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'

import { Card, JoinDetail } from '../hooks'
import { useNodeUtil } from '../hooks/useNode'
import { NodeJoinDetailEnum } from '../types'

const workFlowStore = useWorkFlowStore()
const appStore = useAppStore()
const user = useUserStore()

const mode = ref<'create' | 'createChildFlow' | 'modify' | 'copy'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '流程创建'
  } else if (mode.value === 'createChildFlow') {
    return '创建子流程'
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
  systemGroup: [
    {
      required: true,
      message: '请选择分系统',
      trigger: 'change',
    },
  ],
  name: [
    {
      required: true,
      validator: (_: any, value: any, callback: any) => {
        if (value.trim() === '') {
          callback(new Error('请输入流程名称'))
        } else if (value.trim().length < 1 || value.trim().length > 20) {
          callback(new Error('1-20字之内'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  startTime: [
    {
      type: 'date',
      required: true,
      message: '请选择开始时间',
      trigger: 'change',
    },
  ],
  endTime: [
    {
      type: 'date',
      required: true,
      message: '请选择结束时间',
      trigger: 'change',
    },
    {
      validator: (_: any, value: any, callback: any) => {
        if (form.value.startTime && value && value < form.value.startTime) {
          callback(new Error('结束时间不能早于开始时间'))
        } else {
          callback()
        }
      },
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
  // nodeId:'',  // 创建子流程时，父节点的id
  // id:'', // 流程id
  style: [], // styleId 的暂存
  techGroup: '', //专业组
  systemGroup: '',
  name: '',
  holidayCfg: [],
  startTime: formatDefaultTime(), // 默认当天的08:30
  endTime: '',
  starDesc:
    '表示由本专业组设计师负责的工作项目，项目办产保助理参与并给予标准规范上的指导，对输出结果进行审查，形成产保审查记录。',
  squareDesc: '表示由项目办产保助理直接负责的产保工作项目。',
  triangleDesc:
    '表示跨专业组、跨部门的工作项目，原则上总体专业设计部内部的工作项目自行闭环，跨部门的工作项目由室 (中心) 专项调度，必要时由项目办计划助理协助。',
  defApplyUserId: [],
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 获取当天08:30的时间格式化字符串
 */
function formatDefaultTime() {
  const now = new Date()
  now.setHours(8, 30, 0)
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:00`
}

/**
 * 专业组
 */
const proGroupOptions = computed(() => workFlowStore.userGroupList)

/**
 * 分系统工作名称列表
 */
const systemGroupOptions = computed(() => workFlowStore.systemGroupList)

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { success, info } = await getProcessTimeApi(processId)
  if (success) {
    workFlowStore.setProcessInfo(info)
  }
}

/**
 * 删除流程
 */
const delLoading = ref(false)
const handleDelete = async () => {
  const processId = form.value.id
  if (!processId) return
  delLoading.value = true
  try {
    const { success } = await removeProcessApi(processId as string)
    if (success) {
      dialogFormVisible.value = false
      form.value = cloneDeep(baseForm)
      ElMessage.success('删除成功')
      EvenBus.$emit('queryTable', null)
    }
  } finally {
    delLoading.value = false
  }
}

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
        if (mode.value === 'create' || mode.value === 'createChildFlow') {
          let promise: BasicModel<any>
          let formData = formatFormData(form.value)
          if (form.value.nodeId) {
            // 创建子流程
            promise = await joinProcessApi(formData, form.value.nodeId)
          } else {
            promise = await saveOrUpdate(formData)
          }
          if (!promise.success) return
          if (form.value.nodeId) {
            // 如果是创建子流程
            workFlowStore.setCurrentFlow('flowChildData')
            workFlowStore.setInitState()
            await setProcessInfo(promise.info.id)
            // 赋值joinProcessName和joinProcessId
            const { getCardAndBranchByCardId } = useNodeUtil()
            const { card } = getCardAndBranchByCardId(
              workFlowStore.flowMainData.nodeList,
              form.value.nodeId!
            )
            if (!card!.nodeJoinDetail) {
              card!.nodeJoinDetail = {} as Record<
                NodeJoinDetailEnum,
                JoinDetail[]
              >
            }
            card!.nodeJoinDetail[NodeJoinDetailEnum.JOIN_PROCESS] = [
              {
                tarNodeId: promise.info.id,
                joinName: form.value.name,
              },
            ]
            EvenBus.$emit('goWorkFlow', {
              ...cloneDeep(formData),
              joinUseNodeId: form.value.nodeId,
              id: promise.info.id,
            })
            const statusInfo = `${workFlowStore.defaultConfig?.name} / ${workFlowStore.defaultChildConfig?.name}`
            appStore.setStatusInfo(statusInfo)
            EvenBus.$emit('closeDrawer')
          } else {
            workFlowStore.setCurrentFlow('flowMainData')
            workFlowStore.setInitState()
            await setProcessInfo(promise.info.id)
            EvenBus.$emit('goWorkFlow', { ...formData, id: promise.info.id })
            appStore.setStatusInfo(workFlowStore.getFlowName)
          }
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { success } = await saveOrUpdate(formatFormData(form.value))
          if (!success) return
          workFlowStore.setInitState()
          ElMessage.success('修改成功')
        } else {
          // 复制
          const { success } = await copyProcess(formatFormData(form.value))
          if (!success) return
          workFlowStore.setInitState()
          ElMessage.success('复制成功')
        }
        EvenBus.$emit('queryTable', null)
        dialogFormVisible.value = false
        formEl.resetFields()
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
    cloneForm.startTime = resetSecond(cloneForm.startTime)
  } else if (mode.value === 'modify') {
    cloneForm.styleId = cloneForm.style[cloneForm.style.length - 1]
  } else {
    // copy
    const sourceId = formData.id
    cloneForm.id && delete cloneForm.id
    cloneForm.sourceId = sourceId
    cloneForm.styleId = cloneForm.style[cloneForm.style.length - 1]
  }
  cloneForm.defApplyUserId =
    cloneForm.defApplyUserId[cloneForm.defApplyUserId.length - 1]
  delete cloneForm.style
  return cloneForm
}

function resetSecond(timeString: string) {
  return timeString.slice(0, -2) + '00'
}

interface Process {
  row?: SaveOrUpdateResult
  mode: 'create' | 'createChildFlow' | 'modify' | 'copy'
}

onMounted(() => {
  EvenBus.$on('openCreateFlowDialog', (process: Process) => {
    if (process.mode === 'create') {
      form.value = cloneDeep(baseForm)
      mode.value = 'create'
    } else if (process.mode === 'modify') {
      mode.value = 'modify'
      form.value = { ...process.row }
      form.value.style = findParents(modelOptions.value, process.row!.styleId!)
      const defApplyUserId = process.row!.defApplyUserId
      form.value.defApplyUserId =
        workFlowStore.userIdInfoMaps[defApplyUserId]?.ids || []
    } else if (process.mode === 'copy') {
      mode.value = 'copy'
      form.value = { ...process.row, style: [], name: '' }
      const defApplyUserId = process.row!.defApplyUserId
      form.value.defApplyUserId =
        workFlowStore.userIdInfoMaps[defApplyUserId]?.ids || []
    }
    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    delete form.value.nodeId
    dialogFormVisible.value = true
  })

  // 创建子流程, 子流程的开始时间等于主流程的预计最早开始时间
  EvenBus.$on('createChildFlowDialog', (card: Card) => {
    mode.value = 'createChildFlow'
    form.value = cloneDeep(baseForm)
    form.value.nodeId = card.id!
    const { styleId, techGroup, systemGroup, holidayCfg, defApplyUserId } =
      workFlowStore.getConfig || {}
    form.value.style = findParents(modelOptions.value, styleId!)
    form.value.techGroup = techGroup
    form.value.systemGroup = systemGroup
    form.value.holidayCfg = holidayCfg.map((e: HolidayEnum) => Number(e))
    form.value.startTime = card.scheduledStartTime
    form.value.defApplyUserId =
      workFlowStore.userIdInfoMaps[defApplyUserId]?.ids || []
    dialogFormVisible.value = true
    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
  })
})

onUnmounted(() => {
  EvenBus.$off('openCreateFlowDialog')
  EvenBus.$off('createChildFlowDialog')
})
</script>
<style lang="scss">
.create-flow-dialog {
  margin-top: 8vh;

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
            .el-input__icon {
              display: none;
            }
          }

          &:hover .el-input__suffix {
            .el-input__icon {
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
              .el-input__icon {
                display: none;
              }
            }

            &:hover .el-input__suffix {
              .el-input__icon {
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

  .dialog-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}

.startTime-popper {
  // .el-time-spinner {
  //   .el-time-spinner__wrapper:nth-child(1) {
  //     width: 100% !important;
  //   }

  //   .el-time-spinner__wrapper:nth-child(2) {
  //     display: none !important;
  //   }
  // }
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
