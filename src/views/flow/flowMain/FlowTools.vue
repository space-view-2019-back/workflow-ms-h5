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
    width: 240px;
    top: 20px;
    left: 20px;
    z-index: 9;
    .select-label {
      position: absolute;
      left: 15px;
      top: -2px;
      padding: 0 4px;
      font-size: 12px;
      height: 5px;
      line-height: 5px;
      z-index: 1;
      color: #0c419a;
      background-color: #f5f5f7;
    }
    .el-input__wrapper {
      background-color: #f5f5f7;
    }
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
