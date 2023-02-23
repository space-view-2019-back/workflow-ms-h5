<template>
  <div
    class="steps-container"
    v-if="nodeDetails.nodeType !== NodeOperateTypeEnum.MILEPOST"
  >
    <div v-for="(item, index) in steps" :key="index" class="step-item">
      <div :class="{ active: index + 1 === currentStep }">
        <span class="step-index" v-if="index + 1 >= currentStep">{{
          index + 1
        }}</span>
        <el-icon v-else><CircleCheck /></el-icon>
        <span class="title">{{ item }}</span>
      </div>
      <img
        :class="{ imgbt2: index > 0 }"
        :src="imgs[index]"
        alt=""
        v-show="index + 1 === currentStep"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import step_start from '@/assets/background/step_start.png';
import step from '@/assets/background/step.png';
import step_end from '@/assets/background/step_end.png';
import { NodeOperateTypeEnum, StatusEnum } from '../types';
import { CircleCheck } from '@element-plus/icons-vue';

const props = defineProps({
  nodeDetails: { required: true, type: Object }
});

const currentStep = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus as StatusEnum;
  if (nodeStatus <= 4) {
    return nodeStatus;
  } else {
    return 2;
  }
});
const imgs = [step_start, step, step, step_end];

const steps = ['未启动', '已启动', '审核中', '已完成'];
</script>
<style lang="scss" scoped>
.steps-container {
  display: flex;
  background: url('@/assets/background/step-bgc.png') no-repeat 0;
  background-size: 100% 100%;
  border-radius: 5px;
  overflow: hidden;
  .step-item {
    position: relative;
    width: 100%;
    & > div {
      display: flex;
      justify-content: center;
      align-items: center;
      flex: 1;
      height: 48px;
      color: #2f5ca8;
      font-size: 14px;
      span {
        position: relative;
        z-index: 1;
      }
      .step-index {
        display: block;
        width: 20px;
        height: 20px;
        line-height: 20px;
        text-align: center;
        border: 1px solid #2f5ca8;
        border-radius: 50%;
        margin-right: 8px;
      }
    }
    .active {
      color: #fff;
      .step-index {
        border-color: #fff;
      }
    }
    img {
      position: absolute;
      height: 48px;
      top: 0;
      left: 0;
    }
    .imgbt2 {
      max-width: none;
      width: 168px;
      left: -17px;
    }
    .el-icon {
      font-size: 20px;
      margin-right: 8px;
    }
  }
}
</style>
