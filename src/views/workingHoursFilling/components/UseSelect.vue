<template>
  <div class="select">
    <div class="left" @click="setValue(-1)">
      <el-icon size="12"><ArrowLeftBold color="#0c419a" /></el-icon>
    </div>
    <el-select v-model="value" placeholder="Select" size="small">
      <el-option
        v-for="item in props.options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <div class="right" @click="setValue(1)">
      <el-icon size="12"><ArrowRightBold color="#0c419a" /></el-icon>
    </div>
    <div class="icon">
      <el-icon><CaretTop color="#0c419a" /></el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeftBold,
  ArrowRightBold,
  CaretTop,
} from '@element-plus/icons-vue'
import { defineEmits, defineProps, ref, watch, withDefaults } from 'vue'

type PropsType = {
  value: number
  options: { label: string | number; value: number | string }[]
}
const props = withDefaults(defineProps<PropsType>(), {
  value: 0,
  options: () => [],
})

const Emits = defineEmits(['changeValue'])

const value = ref(props.value)

watch(
  () => [value.value],
  () => {
    Emits('changeValue', value.value)
  }
)

watch(
  () => [props.value],
  () => {
    value.value = props.value
  }
)

const setValue = (target: number) => {
  value.value = value.value + target
}
</script>

<style scoped lang="scss">
:deep(.el-select) {
  width: 97px;
  height: 28px;
  background-color: #f4f4f5;
  border-radius: 4px;

  .el-select__wrapper {
    padding: 0;
    margin-top: 2px;
    background-color: #f4f4f5;
    box-shadow: none;
  }

  .el-select__selected-item {
    font-weight: 500;
    color: #0c419a;

    span {
      margin-left: 16px;
    }
  }

  .el-select__icon {
    display: none;
  }
}

.select {
  position: relative;
  display: flex;
  align-items: center;
  height: 28px;
  margin-left: 20px;

  .icon {
    position: absolute;
    top: 50%;
    right: 45px;
    width: 14px;
    height: 20px;
    pointer-events: none;
    transform: translateY(-50%);
  }

  .left,
  .right {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    margin-right: 1px;
    cursor: pointer;
    background-color: #f4f4f5;
    border-radius: 6px 0 0 6px;
  }

  .right {
    margin: 0;
    margin-left: 1px;
    border-radius: 0 6px 6px 0;
  }
}
</style>
