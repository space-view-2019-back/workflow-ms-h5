<template>
  <div class="app-container" v-loading="pageLoading">
    <!-- 首页 -->
    <FlowHome v-if="isFlowHome" />

    <!-- 流程图页：分支结构 -->
    <div v-dragscroll class="flow-main" v-if="!isFlowHome">
      <FlowMain />
      <FlowDrawer />
    </div>
    <!-- 流程图页：功能按钮和辅助信息 -->
    <FlowTools v-if="!isFlowHome" @go-flow-home="goFlowHome" />
    <!-- 创建流程对话框 -->
    <CreateFlowDialog />
    <!-- 关联流程的流程列表对话框 -->
    <JoinFlowNodeDialog />
  </div>
</template>

<script setup lang="ts">
import { getUnWageListApi } from '@/api/basic'
import { SaveOrUpdateResult } from '@/api/process/types'
import { modeListApi } from '@/api/work'
import { useAppStore } from '@/store/modules/app'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EventBus from '@/utils/eventbus'
import { onMounted, onUnmounted, ref } from 'vue'

import JoinFlowNodeDialog from './drawer/JoinFlowNodeDialog.vue'
import FlowDrawer from './drawer/index.vue'
import CreateFlowDialog from './flowHome/CreateFlowDialog.vue'
import FlowHome from './flowHome/index.vue'
import FlowTools from './flowMain/FlowTools.vue'
import FlowMain from './flowMain/index.vue'
import { useOptions } from './hooks/useOptionsList'

const workFlowStore = useWorkFlowStore()
const appStore = useAppStore()
const isFlowHome = ref<boolean>(true)

const goFlowHome = () => {
  isFlowHome.value = true
}

/**
 * 获取所有节日
 */
const getUnWageList = async () => {
  const params = {
    startDate: '2023-01-01',
    endDate: '2050-01-01',
  }
  const { success, info } = await getUnWageListApi(params)
  if (success) {
    workFlowStore.setUnWageList(info)
  }
}

/**
 * 初始化滚动
 */
// const initScroll = () => {
//   nextTick(() => {
//     const flowMain = document.getElementsByClassName('flow-main')[0]
//     const rootNodeWrap = document.getElementsByClassName('root-node-wrap')[0]
//     const flowEditorNode =
//       document.getElementsByClassName('flow-editor-node')[0]
//     let rootWidth = rootNodeWrap.clientWidth
//     let rootHeight = rootNodeWrap.clientHeight
//     let flowWidth = flowEditorNode.clientWidth
//     let flowHeight = flowEditorNode.clientHeight
//     if (rootWidth && rootHeight && flowWidth && flowHeight) {
//       let scrollX = rootWidth / 2 - flowMain.clientWidth / 2
//       let scrollY = (rootHeight - flowHeight) / 2 - flowMain.clientHeight * 0.1
//       flowMain.scrollTo(scrollX, scrollY)
//     }
//   })
// }

/**
 * 获取型号级联
 */
async function getModelCascader() {
  const { success, info } = await modeListApi()
  if (success) {
    workFlowStore.setStyleList(info)
  }
}
/**
 * 获取可选列表
 */
const { getOptions, getAllUser } = useOptions()
const pageLoading = ref(false)
onMounted(async () => {
  appStore.setStatusInfo('流程总览')

  EventBus.$on('goWorkFlow', (config: SaveOrUpdateResult) => {
    isFlowHome.value = false
    workFlowStore.setDefaultConfig(config)
    // initScroll()
  })
  pageLoading.value = true
  await getUnWageList()
  await getOptions('USER_GROUP_LIST')
  await getModelCascader()
  await getOptions('ROLE_LIST')
  await getOptions('NODE_DELAY_LIST')
  await getOptions('SYSTEM_LIST')
  await getAllUser()
  pageLoading.value = false
})

onUnmounted(() => {
  EventBus.$off('goWorkFlow')
  workFlowStore.$reset()
  appStore.setStatusInfo('')
})
</script>
<style lang="scss" scope>
.app-container {
  position: relative;
  height: 100%;
  padding: 10px 20px;

  .flow-main {
    position: relative;
    width: 100%;
    height: 100%;
    padding: 12px;
    overflow: auto;
    background-color: #fff;

    &::-webkit-scrollbar {
      display: unset !important;
      width: 10px;
      height: 10px;
    }

    /* 滚动槽 */
    &::-webkit-scrollbar-track {
      border-radius: 4px;
    }

    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      cursor: pointer;
      background: rgb(0 0 0 / 10%);
      border-radius: 4px;
    }
  }
}
</style>
