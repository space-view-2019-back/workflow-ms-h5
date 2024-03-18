<template>
  <span>
    <el-input
      v-if="isEdit"
      ref="ipt"
      @blur="change"
      v-model="text"
      autofocus="autofocus"
    ></el-input>
    <span v-else @dblclick="showInput">{{ text }}</span>
  </span>
</template>

<script lang="ts" setup>
import { defineEmits, defineProps, onMounted, ref, watch } from 'vue'

const props = defineProps({
  value: {
    type: String,
  },
  row: {
    type: String,
  },
})
const Emit = defineEmits(['onChange'])
const isEdit = ref<boolean>(false)
const text = ref<string>()

watch([() => props.value], () => {
  text.value = props.value
})

const change = () => {
  isEdit.value = false
  if (text.value === props.value) {
    return
  }
  Emit('onChange', text.value, props.value, props.row)
}

const ipt = ref<any>(null)
const showInput = () => {
  isEdit.value = true
  setTimeout(() => {
    if (!ipt.value) {
      return
    }
    ipt.value.input.focus()
  }, 0)
}

onMounted(() => {
  text.value = props.value
})
</script>

<style lang="scss" scoped>
::v-deep(.el-input__wrapper) {
  padding: 0;
  background: none;
  box-shadow: none;
}
</style>
