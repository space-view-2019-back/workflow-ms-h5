<template>
  <div class="custom-select">
    <label
      :class="{
        'label-floating': isFocused || hasValue,
        'label-hoving': isFocused,
      }"
    >
      {{ label }}
    </label>
    <el-input
      @change="handleChange"
      @focus="handleFocus(true)"
      @blur="handleFocus(false)"
      v-model="selectedValue"
      placeholder=" "
      clearable
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

type PropsType = {
  label: string | number
  modelValue: string | string[] | undefined
  multiple?: boolean
}
const props = withDefaults(defineProps<PropsType>(), {
  label: '',
})

const emits = defineEmits(['update:modelValue', 'change'])

const selectedValue = computed<string | string[] | undefined | any>({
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
  if (props.multiple) {
    return Array.isArray(props.modelValue) && props.modelValue.length > 0
  } else {
    return props.modelValue !== '' && props.modelValue != null
  }
})

// methods
function handleFocus(focused: boolean) {
  isFocused.value = focused
}

// 处理select变化
function handleChange(value: string | string[] | undefined) {
  emits('change', value)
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
