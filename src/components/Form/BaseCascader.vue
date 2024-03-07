<template>
  <el-form-item :label="label" :prop="propName">
    <div class="base-select">
      <el-cascader
        v-model="selectedValue"
        :options="options"
        :placeholder="placeholder"
        @change="handleChange"
        filterable
        :multiple="multiple"
        v-bind="$attrs"
        :props="cascaderProps"
      >
      </el-cascader>
      <el-icon class="def-suffix-icon">
        <WarningFilled />
      </el-icon>
    </div>
  </el-form-item>
</template>

<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'
import { CascaderOption, CascaderProps, CascaderValue } from 'element-plus'
import { computed } from 'vue'

// 定义传入的props
type PropsType = {
  label: string
  propName: string
  options: CascaderOption[]
  cascaderProps?: Partial<CascaderProps>
  modelValue: string | string[] | number[] | any
  placeholder?: string
  multiple?: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  placeholder: '请选择',
  options: () => [],
  multiple: false,
})

const emits = defineEmits(['update:modelValue', 'change'])

const selectedValue = computed<string | number | undefined>({
  get() {
    return props.modelValue
  },
  set(val) {
    emits('update:modelValue', val)
  },
})

// 处理select变化
function handleChange(value: CascaderValue) {
  emits('change', value)
}
</script>

<style lang="scss" scoped>
.el-form-item {
  width: 100%;

  :deep(.el-cascader) {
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
