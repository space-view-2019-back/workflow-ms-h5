<template>
  <el-drawer
    v-model="drawerVisible"
    direction="rtl"
    :show-close="false"
    :modal="false"
    modal-class="flow-main-el-drawer"
    @open="openDrawer"
    @close="closeDrawer"
  >
    <template #header>
      <HeaderSteps :node-details="nodeDetails" />
    </template>
    <template #default>
      <DrawerContent :node-details="nodeDetails" @close-drawer="closeDrawer" />
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EvenBus from '@/utils/eventbus'
import { onMounted, onUnmounted, ref, watch } from 'vue'

import { Card } from '../hooks'
import DrawerContent from './DrawerContent.vue'
import HeaderSteps from './HeaderSteps.vue'

const workFlowStore = useWorkFlowStore()

const drawerVisible = ref(false)
const drawerToggleStatus = ref(false)

const nodeDetails = ref<Card | any>({})

const openDrawer = () => {
  workFlowStore.setDrawerOpen(true)
}

const closeDrawer = () => {
  drawerVisible.value = false
  workFlowStore.setDrawerOpen(false)
}

// 监听全局点击事件，判断是否点击在抽屉外部
const handleClickOutside = (e: MouseEvent) => {
  const drawerElement = document.querySelector(
    '.flow-main-el-drawer .el-drawer'
  ) as HTMLElement
  const target = e.target as HTMLElement
  // 如果点击的不是抽屉内部区域，则关闭抽屉
  if (drawerElement && !drawerElement.contains(target)) {
    if (drawerToggleStatus.value) {
      // 抽屉内容切换，无需关闭抽屉，标记状态为完成切换
      drawerToggleStatus.value = false
    } else {
      closeDrawer()
    }
  }
}

onMounted(() => {
  EvenBus.$on('showDrawer', (data: Card | null) => {
    if (!data) return
    nodeDetails.value = data
    // 如果在打开抽屉的时候，发现抽屉已经是打开的，说明当前操作是切换抽屉内容
    drawerToggleStatus.value = drawerVisible.value
    drawerVisible.value = true
    const flowMain = document.getElementsByClassName('flow-main')[0]
    ;(flowMain as HTMLElement).style['cursor'] = 'default'
  })

  EvenBus.$on('closeDrawer', closeDrawer)

  // 在抽屉显示时，延迟添加点击事件监听
  watch(drawerVisible, (newVal) => {
    if (newVal) {
      // 使用 setTimeout 延迟监听，确保抽屉已经打开
      setTimeout(() => {
        document.addEventListener('click', handleClickOutside)
      }, 0) // 延迟至下一个事件循环
    } else {
      // 抽屉关闭时移除点击事件监听
      document.removeEventListener('click', handleClickOutside)
    }
  })
})

onUnmounted(() => {
  EvenBus.$off('showDrawer')
  EvenBus.$off('closeDrawer')

  // 卸载时移除事件监听
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style lang="scss">
.flow-main-el-drawer {
  inset: unset !important;
  top: 0 !important;
  right: 0 !important;
  width: 600px !important;

  .el-drawer {
    top: 10vh;
    width: 600px !important;
    height: 90vh;
    overflow: hidden;
    border-radius: 5px;

    .el-drawer__header {
      padding: 0;
      margin-bottom: 0;
    }
  }

  .el-drawer__close-btn {
    position: relative;
    top: 30px;
  }
}
</style>
