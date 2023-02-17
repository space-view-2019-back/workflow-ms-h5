<template>
  <el-drawer
    v-model="drawerVisible"
    direction="rtl"
    :show-close="false"
    modal-class="flow-main-el-drawer"
  >
    <template #header>
      <HeaderSteps :nodeDetails="nodeDetails" />
    </template>
    <template #default>
      <DrawerContent :nodeDetails="nodeDetails" />
    </template>
    <!-- <template #footer>
      <div style="flex: auto">
        <el-button type="primary">启动节点</el-button>
      </div>
    </template> -->
  </el-drawer>
</template>

<script setup lang="ts">
import { onMounted, ref, onUnmounted } from 'vue';
import DrawerContent from './DrawerContent.vue';
import HeaderSteps from './HeaderSteps.vue';
import EvenBus from '@/utils/eventbus';

const drawerVisible = ref(false);

const nodeDetails = ref({});

onMounted(() => {
  EvenBus.$on('showDrawer', (data: any) => {
    nodeDetails.value = data;
    drawerVisible.value = true;
  });
});
onUnmounted(() => {
  EvenBus.$off('showDrawer');
});
</script>
<style lang="scss">
.flow-main-el-drawer {
  .el-drawer {
    width: 600px !important;
    .el-drawer__header {
      padding: 0;
      margin-bottom: 0px;
    }
  }
  .el-drawer__close-btn {
    position: relative;
    top: 30px;
  }
}
</style>
