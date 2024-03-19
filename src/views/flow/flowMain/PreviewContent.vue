<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'

const INIT_SCALE = 0.8
const previewMode = ref('drag')

const templateComponent = ref('FlowMainVue')
// const module = await import(`./index.vue`)
// templateComponent.value = markRaw(module.default || module)

const dragOptions = reactive({
  scale: INIT_SCALE,
  posX: 0,
  posY: 0,
})

onMounted(() => {
  // 在 document 而不是容器上监听，这样，即使鼠标移出了容器，也能正确处理拖拽结束。
  document.addEventListener('mousemove', doDragResume)
  document.addEventListener('mouseup', stopDragResume)
})

onUnmounted(() => {
  // 在 document 而不是容器上监听，这样，即使鼠标移出了容器，也能正确处理拖拽结束。
  document.removeEventListener('mousemove', doDragResume)
  document.removeEventListener('mouseup', stopDragResume)
  // 取消所有未处理的 requestAnimationFrame 调用，可以防止潜在的内存泄漏。
  if (rafId) cancelAnimationFrame(rafId)
})

let isDragging = ref(false)
let startX = 0
let startY = 0

const startDragResume = (event) => {
  event.preventDefault() // 去除默认行为
  event.stopPropagation() // 防止事件冒泡
  isDragging.value = true
  startX = event.clientX - dragOptions.posX
  startY = event.clientY - dragOptions.posY
}

let rafId: any = null
const doDragResume = (event) => {
  if (!isDragging.value) return
  if (rafId) cancelAnimationFrame(rafId)

  rafId = requestAnimationFrame(() => {
    dragOptions.posX = event.clientX - startX
    dragOptions.posY = event.clientY - startY
  })
}

const stopDragResume = () => {
  if (rafId) cancelAnimationFrame(rafId)
  isDragging.value = false
}

// 处理鼠标滚轮事件
const scaleResume = (event) => {
  // 阻止默认的滚轮行为
  event.preventDefault()
  // 获取滚轮的deltaY值，判断滚轮的方向
  const { deltaY } = event
  // 设置缩放的步长
  const SCALE_STEP = 0.05
  // 根据滚轮方向调整缩放比例
  dragOptions.scale =
    deltaY < 0
      ? Math.min(dragOptions.scale + SCALE_STEP, 4)
      : Math.max(dragOptions.scale - SCALE_STEP, 0.4)
}

/* 动态加载简历模板组件 */
// watch(
//   () => editorStore.userResume.resumeTemplate?.component,
//   async (newComponentName) => {
//     if (!newComponentName) {
//       return
//     }
//     try {
//       const module = await import(
//         `../../../../components/template/${newComponentName}.vue`
//       )
//       templateComponent.value = markRaw(module.default || module)
//       // 局中简历
//       centerResume()
//     } catch (error) {
//       // 处理组件加载失败的情况
//       console.error(`Failed to load component: ${newComponentName}`)
//       templateComponent.value = null
//     }
//   }
// )

const templateConfig = reactive({
  width: 793.8,
  minHeight: 1122.68,
})
const templateContainerRef = ref()
// const centerResume = () => {
//   nextTick(() => {
//     const containerWidth = templateContainerRef.value.clientWidth
//     const containerHeight = templateContainerRef.value.clientHeight
//     const templateWidth = templateConfig.width
//     const templateHeight = templateConfig.minHeight

//     dragOptions.posX = (containerWidth - templateWidth) / 2
//     dragOptions.posY = (containerHeight - templateHeight) / 2
//     let templateContainerDom: HTMLElement | null = document.getElementById(
//       'flow-main'
//     )?.parentNode as HTMLElement | null

//     if (templateContainerDom) {
//       dragOptions.scale = INIT_SCALE
//       // 在预览窗口将模板贴顶（100%时与顶部间距0，缩小到INIT_SCALE时与顶部就会产生间距）.再加上24x的间距
//       dragOptions.posY =
//         (-(1 - INIT_SCALE) * templateContainerDom.offsetHeight) / 2 + 24
//     }
//   })
// }

/**
 * 预览模式切换
 */
// const switchPreviewMode = (mode: 'scroll' | 'drag') => {
//   previewMode.value = mode
//   centerResume()
// }

// defineExpose({
//   switchPreviewMode,
// })
</script>

<template>
  <!-- 拖拽模式 -->
  <div
    v-if="previewMode === 'drag'"
    ref="templateContainerRef"
    :class="{ 'cursor-grabbing': isDragging, 'cursor-grab': !isDragging }"
    class="h-full w-full select-none overflow-hidden bg-[#fafafa]"
    @mousedown="startDragResume"
    @wheel="scaleResume"
  >
    <!-- 简历模板，保持A4纸比例 -->
    <component
      :is="templateComponent"
      :style="{
        background: 'white',
        transform: `translate(${dragOptions.posX}px, ${dragOptions.posY}px) scale(${dragOptions.scale})`,
        width: `${templateConfig.width}px`,
        minHeight: `${templateConfig.minHeight}px`,
        boxShadow:
          '0 0 #0000, 0 0 #0000, 0 0 #0000, 0 0 #0000, 0 25px 50px -12px rgb(0 0 0 / 25%)',
      }"
    />
  </div>

  <!-- 滚动模式 -->
  <div
    v-else-if="previewMode === 'scroll'"
    id="scroll-preview-container"
    ref="templateContainerRef"
    class="flex h-screen select-none items-start justify-center overflow-y-scroll"
  >
    <component
      :is="templateComponent"
      :style="{
        background: 'white',
        transform: `scale(0.92)`,
        width: `${templateConfig.width}px`,
        minHeight: `${templateConfig.minHeight}px`,
        boxShadow:
          '0 0 #0000, 0 0 #0000, 0 0 #0000, 0 0 #0000, 0 25px 50px -12px rgb(0 0 0 / 25%)',
      }"
    />
  </div>
</template>

<style lang="scss">
#scroll-preview-container {
  /* Firefox 浏览器隐藏滚动条 */
  scrollbar-width: none;

  &::-webkit-scrollbar {
    /* Chrome、IE 浏览器隐藏滚动条 */
    display: none;
  }
}
</style>
