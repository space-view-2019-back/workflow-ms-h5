<template>
  <div class="steps-container">
    <div v-for="(item, index) in steps" :key="index" class="step-item">
      <div>
        <span class="step-index">{{ index + 1 }}</span>
        <span>{{ item }}</span>
      </div>
      <img :src="imgs[index]" alt="" v-show="index + 1 === currentStep" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, onUnmounted, computed } from 'vue';
import step_start from '@/assets/background/step_start.png';
import step from '@/assets/background/step.png';
import step_end from '@/assets/background/step_end.png';

const props = defineProps({
  nodeDetails: { required: true, type: Object }
});

const statusIndexMaps = {
  'not-started': 1,
  started: 2,
  'in-review': 3,
  completed: 4
};
const currentStep = computed(() => {
  let status = props.nodeDetails.status;
  return statusIndexMaps[status];
});
const imgs = [step_start, step, step, step_end];

const steps = ['第一步', '第二步', '第三步', '第四步'];

// const jumpStep = (index: number) => {
//   currentStep.value = index + 1;
// };
</script>
<style lang="scss" scoped>
.steps-container {
  display: flex;
  background-color: #949497;
  .step-item {
    position: relative;
    width: 100%;
    & > div {
      display: flex;
      justify-content: center;
      align-items: center;
      flex: 1;
      height: 32px;
      color: #fff;
      cursor: pointer;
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
        border: 1px solid #fff;
        border-radius: 50%;
        margin-right: 8px;
      }
    }
    img {
      position: absolute;
      height: 100%;
      top: 0;
      left: 0;
    }
  }
}
</style>
