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
import { onMounted, ref, onUnmounted, reactive } from 'vue';
import DrawerContent from './DrawerContent.vue';
import HeaderSteps from './HeaderSteps.vue';
import EvenBus from '@/utils/eventbus';

const drawerVisible = ref(false);

const nodeDetails = ref({});

const statusLabelMaps = {
  'not-started': '未启动',
  started: '已启动',
  'in-review': '审核中',
  completed: '已完成',
  delayed: '已延迟',
  rejected: '已驳回'
};

onMounted(() => {
  EvenBus.$on('showDrawer', (data: any) => {
    nodeDetails.value = data;
    console.log(data);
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
    }
  }
  .el-drawer__close-btn {
    position: relative;
    top: 30px;
  }
}
</style>
