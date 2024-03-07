<template>
  <div class="custom-select" v-click-outside="onClickOutside">
    <label
      :class="{
        'label-floating': isFocused || hasValue,
        'label-hoving': isFocused,
      }"
    >
      {{ label }}
    </label>
    <el-cascader
      v-model="selectedValue"
      :options="options"
      @change="handleChange"
      @focus="handleFocus(true)"
      @blur="handleFocus(false)"
      :props="cascaderProps"
      clearable
      :multiple="multiple"
      filterable
      v-bind="$attrs"
      placeholder=" "
    />
  </div>
</template>

<script setup lang="ts">
import {
  CascaderOption,
  CascaderProps,
  CascaderValue,
  ClickOutside as vClickOutside,
} from 'element-plus'
import { computed, ref } from 'vue'

type PropsType = {
  label: string | number
  options: CascaderOption[]
  cascaderProps?: Partial<CascaderProps>
  modelValue: string | string[] | number[] | any
  multiple?: boolean
}
const props = withDefaults(defineProps<PropsType>(), {
  options: () => [],
  label: '',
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

// state
const isFocused = ref(false)

// computed
const hasValue = computed(() => {
  return Array.isArray(props.modelValue) && props.modelValue.length > 0
})

// methods
function handleFocus(focused: boolean) {
  isFocused.value = focused
}

// 处理select变化
function handleChange(value: CascaderValue) {
  // if (value === null) {
  //   isFocused.value = false
  // }
  emits('change', value)
}

// 点击el-cascader外部时
function onClickOutside() {
  isFocused.value = false
}
</script>

<style scoped>
.custom-select {
  position: relative;
  display: inline-block;
  width: 100%;
}

.label-floating {
  position: absolute;
  top: -3px;
  left: 10px;
  z-index: 1;
  font-size: 12px;
  line-height: 10px;
  background-color: white;
  transition: all 0.3s ease;
  transform: scale(0.9);
}

label {
  position: absolute;
  top: 50%;
  left: 10px;
  z-index: 1;
  padding: 0 4px;
  color: #666;
  pointer-events: none;
  transition: all 0.3s ease;
  transform: translateY(-50%);
}

.label-hoving {
  color: #0c419a;
}

.el-select {
  width: 100%;
}
</style>
