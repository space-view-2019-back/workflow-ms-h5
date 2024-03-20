<template>
  <el-form-item :label="label" :prop="propName">
    <div class="base-select">
      <el-select
        v-model="selectedValue"
        :placeholder="placeholder"
        @change="handleChange"
        filterable
        :multiple="multiple"
        v-bind="$attrs"
      >
        <el-option
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-icon class="def-suffix-icon">
        <WarningFilled />
      </el-icon>
    </div>
  </el-form-item>
</template>

<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'
import { computed } from 'vue'

type Options = { label: string; value: string; disabled?: boolean }[]

// 定义传入的props
type PropsType = {
  label: string
  propName: string
  options: Options
  modelValue: string | string[] | undefined
  placeholder?: string
  multiple?: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  placeholder: '请选择',
  options: () => [],
  multiple: false,
})

const emits = defineEmits(['update:modelValue', 'change'])

const selectedValue = computed<string | string[] | undefined>({
  get() {
    return props.modelValue
  },
  set(val) {
    emits('update:modelValue', val)
  },
})

// 处理select变化
function handleChange(value: string | string[] | undefined) {
  emits('change', value)
}
</script>

<style lang="scss" scoped>
.el-form-item {
  width: 100%;

  .el-select {
    width: 100%;
  }

  .base-select {
    position: relative;
    width: 100%;

    .def-suffix-icon {
      position: absolute;
      top: 10px;
      right: 10px;
      display: none;
      color: #c0c4cc;
    }
  }

  &.is-error {
    .base-select {
      position: relative;
      width: 100%;

      .el-select {
        :deep(.el-input__suffix) {
          margin-right: 18px !important;

          .el-select__caret {
            color: #f56c6c !important;
          }
        }
      }

      .def-suffix-icon {
        position: absolute;
        top: 10px;
        right: 10px;
        display: inline-block;
        color: #f56c6c;
      }
    }
  }
}
</style>
