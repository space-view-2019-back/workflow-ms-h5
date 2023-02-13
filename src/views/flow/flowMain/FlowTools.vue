<template>
  <!-- 透视功能切换 -->
  <el-switch
    :model-value="perspectiveMode"
    size="large"
    active-text="透视模式"
    inactive-text="普通模式"
    @change="changeMode"
    class="flow-tools-switch"
  />
  <!-- 辅助说明 -->
  <div class="flow-tools-icon-desc">
    <div>★ 说明：{{ defaultConfig?.starDesc }}</div>
    <div>■ 说明：{{ defaultConfig?.squareDesc }}</div>
    <div>▲ 说明：{{ defaultConfig?.triangleDesc }}</div>
  </div>
  <!-- 返回到流程图主页 -->
  <CornerButton class="flow-tools-corner-button" @click="handleBack" />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import CornerButton from '@/components/CornerButton/index.vue';

const workFlowStore = useWorkFlowStore();

const perspectiveMode = computed(() => workFlowStore.perspectiveMode);
const changeMode = (mode: any) => {
  workFlowStore.setPerspectiveMode(mode);
};

const defaultConfig = computed(() => workFlowStore.defaultConfig);

const emit = defineEmits(['goFlowHome']);
const handleBack = () => {
  emit('goFlowHome');
  workFlowStore.setInitState();
};
</script>
<style lang="scss">
.flow-tools {
  &-switch {
    position: absolute;
    top: 20px;
    left: 20px;
    z-index: 9;
  }
  &-icon-desc {
    position: absolute;
    pointer-events: none;
    bottom: 30px;
    right: 100px;
    z-index: 9;
    & > div {
      font-size: 13px;
      color: rgba(0, 0, 0, 0.4);
      max-width: 300px;
    }
  }
  /* 返回到模板页面 */
  &-corner-button {
    position: fixed;
    right: 15px;
    bottom: 10px;
    z-index: 999;
  }
}
</style>
