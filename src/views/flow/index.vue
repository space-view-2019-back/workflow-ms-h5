<template>
  <div class="app-container">
    <!-- 首页 -->
    <FlowHome v-if="isFlowHome" />
    <!-- 流程图页 -->
    <div class="flow-main" v-if="!isFlowHome">
      <FlowMain @goFlowHome="goFlowHome" />
      <FlowDrawer />
    </div>
    <!-- 透视模式 -->
    <el-switch
      v-if="!isFlowHome"
      :model-value="perspectiveMode"
      size="large"
      active-text="透视模式"
      inactive-text="普通模式"
      @change="changeMode"
    />
    <div class="icon-desc" v-if="!isFlowHome">
      <div>★ 说明：{{ defaultConfig?.starDesc }}</div>
      <div>■ 说明：{{ defaultConfig?.squareDesc }}</div>
      <div>▲ 说明：{{ defaultConfig?.triangleDesc }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import FlowHome from './flowHome/index.vue';
import FlowMain from './flowMain/index.vue';
import FlowDrawer from './drawer/index.vue';
import EvenBus from '@/utils/eventbus';
import { useWorkFlowStore } from '@/store/modules/workFlow';

const workFlowStore = useWorkFlowStore();
const isFlowHome = ref<boolean>(true);

let defaultConfig = computed(() => workFlowStore.defaultConfig);

const perspectiveMode = computed(() => workFlowStore.perspectiveMode);
const changeMode = (mode: any) => {
  workFlowStore.setPerspectiveMode(mode);
};

const goFlowHome = () => {
  isFlowHome.value = true;
};

onMounted(() => {
  EvenBus.$on('goWorkFlow', (form: any) => {
    isFlowHome.value = false;
    workFlowStore.setDefaultConfig(form);
  });
});
onUnmounted(() => {
  EvenBus.$off('goWorkFlow');
});
</script>
<style lang="scss" scope>
.app-container {
  position: relative;
  padding: 4px;
  height: calc(100vh - 84px) !important;
  .el-switch {
    position: absolute;
    top: 20px;
    left: 20px;
  }
  .icon-desc {
    position: absolute;
    bottom: 30px;
    right: 100px;
    z-index: 9;
    & > div {
      font-size: 13px;
      color: rgba(0, 0, 0, 0.5);
      max-width: 300px;
    }
  }
  .flow-main {
    padding: 12px;
    height: 100%;
    width: 100%;
    background-color: #f5f5f7;
    overflow: scroll;
    scroll-behavior: smooth;
    &::-webkit-scrollbar {
      width: 12px;
      height: 12px;
      // background-color: ;
      display: unset !important;
    }
    /* 滚动槽 */
    &::-webkit-scrollbar-track {
      border-radius: 4px;
    }
    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      cursor: pointer;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.1);
    }
  }
}
</style>
