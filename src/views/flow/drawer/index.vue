<template>
  <el-drawer
    v-model="drawerVisible"
    direction="rtl"
    :show-close="false"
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
import { onMounted, onUnmounted, ref } from 'vue'

import { Card } from '../hooks'
import DrawerContent from './DrawerContent.vue'
import HeaderSteps from './HeaderSteps.vue'

const workFlowStore = useWorkFlowStore()

const drawerVisible = ref(false)

const nodeDetails = ref<Card | any>({})

const openDrawer = () => {
  workFlowStore.setDrawerOpen(true)
}
const closeDrawer = () => {
  drawerVisible.value = false
  workFlowStore.setDrawerOpen(false)
}

onMounted(() => {
  EvenBus.$on('showDrawer', (data: Card | null) => {
    if (!data) return
    nodeDetails.value = data
    drawerVisible.value = true
    const flowMain = document.getElementsByClassName('flow-main')[0]
    ;(flowMain as HTMLElement).style['cursor'] = 'default'
  })
  EvenBus.$on('closeDrawer', closeDrawer)
})

onUnmounted(() => {
  EvenBus.$off('showDrawer')
  EvenBus.$off('closeDrawer')
})
</script>
<style lang="scss">
.flow-main-el-drawer {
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
