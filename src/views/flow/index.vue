<template>
  <div class="app-container">
    <!-- 首页 -->
    <FlowHome v-if="isFlowHome" />

    <!-- 流程图页：分支结构 -->
    <div v-dragscroll class="flow-main" v-if="!isFlowHome">
      <FlowMain />
      <FlowDrawer />
    </div>
    <!-- 流程图页：功能按钮和辅助信息 -->
    <FlowTools v-if="!isFlowHome" @go-flow-home="goFlowHome" />
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import FlowHome from './flowHome/index.vue'
import FlowMain from './flowMain/index.vue'
import FlowDrawer from './drawer/index.vue'
import FlowTools from './flowMain/FlowTools.vue'
import EvenBus from '@/utils/eventbus'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import { getUnWageListApi } from '@/api/basic'
import { useOptions } from './hooks/useOptionsList'
import { SaveOrUpdateResult } from '@/api/process/types'

const workFlowStore = useWorkFlowStore()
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
    endDate: '2028-01-01',
  }
  const { success, info } = await getUnWageListApi(params)
  if (success) {
    workFlowStore.setUnWageList(info)
  }
}

/**
 * 初始化滚动
 */
const initScroll = () => {
  nextTick(() => {
    const flowMain = document.getElementsByClassName('flow-main')[0]
    const rootNodeWrap = document.getElementsByClassName('root-node-wrap')[0]
    const flowEditorNode =
      document.getElementsByClassName('flow-editor-node')[0]
    let rootWidth = rootNodeWrap.clientWidth
    let rootHeight = rootNodeWrap.clientHeight
    let flowWidth = flowEditorNode.clientWidth
    let flowHeight = flowEditorNode.clientHeight
    if (rootWidth && rootHeight && flowWidth && flowHeight) {
      let scrollX = rootWidth / 2 - flowMain.clientWidth / 2
      let scrollY = (rootHeight - flowHeight) / 2 - flowMain.clientHeight * 0.1
      flowMain.scrollTo(scrollX, scrollY)
    }
  })
}
/**
 * 获取可选列表
 */
const { getOptions, getDutyUser, getApproverList } = useOptions()
onMounted(async () => {
  EvenBus.$on('goWorkFlow', (config: SaveOrUpdateResult) => {
    isFlowHome.value = false
    workFlowStore.setDefaultConfig(config)
    initScroll()
  })
  getUnWageList()
  getOptions('USER_GROUP_LIST')
  getOptions('STYLE_LIST')
  getOptions('ROLE_LIST')
  getOptions('NODE_DELAY_LIST')
  getDutyUser()
  getApproverList()
})
onUnmounted(() => {
  EvenBus.$off('goWorkFlow')
})
</script>
<style lang="scss" scope>
.app-container {
  position: relative;
  height: 100%;
  padding: 4px;

  .el-switch {
    position: absolute;
    top: 20px;
    left: 20px;
  }

  .flow-main {
    position: relative;
    width: 100%;
    height: 100%;
    padding: 12px;
    overflow: auto;
    background-color: #f5f5f7;

    // scroll-behavior: smooth;
    &::-webkit-scrollbar {
      // background-color: ;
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
