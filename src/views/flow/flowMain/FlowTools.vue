<template>
  <!-- 透视功能切换 -->
  <div class="flow-tools-switch">
    <div style="position: relative">
      <span class="select-label">模式选择</span>
      <el-select :model-value="perspectiveMode" @change="changeMode">
        <el-option :key="1" label="普通模式" :value="false" />
        <el-option :key="2" label="透视模式" :value="true" />
      </el-select>
    </div>
  </div>
  <div class="flow-tools-corner-buttons">
    <el-popover :width="456" :show-arrow="false" placement="left-end">
      <template #reference>
        <el-button type="info" :icon="Warning" @click="scrollToTop"></el-button>
      </template>
      <div class="flow-tools-icon-desc">
        <div class="title">说明</div>
        <div>
          <span class="square"></span>
          {{ defaultConfig?.squareDesc }}
        </div>
        <div>
          <span class="triangle"></span>
          {{ defaultConfig?.triangleDesc }}
        </div>
        <div class="star">
          <el-icon class="star-icon">
            <StarFilled />
          </el-icon>
          <p class="star-desc">{{ defaultConfig?.starDesc }}</p>
        </div>
      </div>
    </el-popover>
    <el-button type="info" @click="handleBack" :loading="loading">
      <svg-icon icon-class="back" />
    </el-button>
    <el-button type="info" :icon="Top" @click="scrollToTop"></el-button>
    <el-button
      type="info"
      :icon="Refresh"
      @click="refreshProcess"
      :loading="refreshLoading"
      v-debounce
    ></el-button>
  </div>
</template>

<script setup lang="ts">
import { getNodeListApi } from '@/api/node'
import { getProcessTimeApi } from '@/api/process'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useAppStore } from '@/store/modules/app'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EventBus from '@/utils/eventbus'
import { Refresh, StarFilled, Top, Warning } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, ref } from 'vue'

import { useNodeUtil } from '../hooks/useNode'

const workFlowStore = useWorkFlowStore()
const appStore = useAppStore()

const perspectiveMode = computed(() => workFlowStore.perspectiveMode)
const changeMode = (mode: any) => {
  workFlowStore.setPerspectiveMode(mode)
}

const defaultConfig = computed(() => workFlowStore.getConfig)

const emit = defineEmits(['goFlowHome'])

const loading = ref(false)
const handleBack = async () => {
  if (workFlowStore.currentFlow === 'flowMainData') {
    emit('goFlowHome')
    workFlowStore.setInitState()
    appStore.setStatusInfo('流程总览')
  } else {
    // 返回到主流程，需要重新请求，更新流程最新时间
    loading.value = true
    workFlowStore.setCurrentFlow('flowMainData')
    const processId = workFlowStore.getConfig.id!
    try {
      const { success, info } = await getNodeListApi(processId)
      if (success) {
        workFlowStore.setFlowMainData(info)
        const { getCardAndBranchByCardId } = useNodeUtil()
        if (workFlowStore.currentNode!.id) {
          const { card } = getCardAndBranchByCardId(
            workFlowStore.flowMainData,
            workFlowStore.currentNode!.id
          )
          EventBus.$emit('showDrawer', card)
        }
        appStore.setStatusInfo(defaultConfig.value.name)
        await setProcessInfo(processId)
      }
    } finally {
      loading.value = false
    }
  }
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { success, info } = await getProcessTimeApi(processId)
  if (success) {
    workFlowStore.setProcessInfo(info)
  }
}

const scrollToTop = () => {
  const targetElement = document.querySelector(`.flow-container`)
  targetElement?.scrollIntoView({ behavior: 'smooth', inline: 'start' })
}

/**
 * 刷新流程
 */
const refreshLoading = ref(false)
const refreshProcess = async () => {
  refreshLoading.value = true
  try {
    let processId = ''
    if (workFlowStore.currentFlow === 'FlowNodeData') {
      processId = workFlowStore.currentJoinNodeId
    } else {
      processId = workFlowStore.getConfig.id!
    }
    const { success, info } = await getNodeListApi(processId)
    if (success) {
      workFlowStore.setFlowMainData(info)
      await setProcessInfo(processId)
      ElMessage.success('流程刷新成功')
    }
  } finally {
    refreshLoading.value = false
  }
}
</script>
<style lang="scss">
.flow-tools {
  &-switch {
    position: absolute;
    top: 20px;
    left: 20px;
    z-index: 9;
    width: 240px;

    .select-label {
      position: absolute;
      top: -2px;
      left: 15px;
      z-index: 1;
      height: 5px;
      padding: 0 4px;
      font-size: 12px;
      line-height: 5px;
      color: #0c419a;
      background-color: #f5f5f7;
    }

    .el-input__wrapper {
      background-color: #f5f5f7;
    }
  }

  &-icon-desc {
    .title {
      width: 100%;
      padding-bottom: 4px !important;
      margin-top: 0;
      font-size: 14px;
      line-height: 26px;
      border-bottom: 1px solid #e8e8e8;
    }

    & > div {
      margin-top: 12px;
      font-size: 12px;
      color: #626264;

      .square {
        display: inline-block;
        width: 12px;
        height: 12px;
        margin-right: 16px;
        background-color: #626264;
      }

      .triangle {
        position: relative;
        bottom: 14px;
        width: 0;
        height: 0;
        margin-right: 16px;
        border: 7px solid transparent;
        border-bottom: 14px solid #626264;
      }
    }

    .star {
      position: relative;

      .el-icon {
        position: absolute;
        top: -1px;
        left: -1px;
        margin-right: 14px;
        font-size: 18px;
      }

      .star-desc {
        // 文字首行增加缩进
        text-indent: 30px !important;
      }
    }
  }

  /* 返回到模板页面 */
  &-corner-buttons {
    position: fixed;
    right: 80px;
    bottom: 80px;
    z-index: 999;
    display: inline-flex;
    flex-direction: column;
    align-items: center;

    .el-button {
      height: 20px;
      padding: 3px;
      margin: 0;

      // 排除第一个button
      &:not(:first-child) {
        margin-top: 4px;
      }
    }
  }
}
</style>
