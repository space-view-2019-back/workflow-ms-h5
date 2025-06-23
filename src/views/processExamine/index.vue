<template>
  <div class="process-examine">
    <Search :current-menu="currentMenu" />
    <div class="process-examine-container">
      <el-menu
        default-active="node"
        class="el-menu-vertical-demo"
        :collapse="isCollapse"
        @select="handleSelect"
      >
        <el-menu-item index="node">
          <template #title>我的节点</template>
        </el-menu-item>
        <el-menu-item index="examine">
          <template #title> 我的审批 </template>
        </el-menu-item>
        <el-menu-item index="approved">
          <template #title> 已审批 </template>
        </el-menu-item>
      </el-menu>

      <div class="process-examine-content">
        <NodeTable v-if="currentMenu == 'node'" />
        <ExamineTable v-if="currentMenu == 'examine'" />
        <ApprovedTable v-if="currentMenu == 'approved'" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Bus from '@/utils/eventbus'
import { useOptions } from '@/views/flow/hooks/useOptionsList'
import { onBeforeUnmount, onMounted, ref } from 'vue'

import ApprovedTable from './components/ApprovedTable.vue'
import ExamineTable from './components/ExamineTable.vue'
import NodeTable from './components/NodeTable.vue'
import Search from './components/Search.vue'

const isCollapse = ref(false)

const { getAllUser } = useOptions()

const currentMenu = ref('node')
const handleSelect = (key: string) => {
  currentMenu.value = key
}

onMounted(() => {
  getAllUser()
})

onBeforeUnmount(() => {
  Bus.$off('changeParams')
})
</script>
<style lang="scss" scoped>
.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 150px;
  min-height: 400px;

  // margin-right: 10px;
}

:deep(.el-menu-item) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;

  &:hover {
    background-color: #eff6fd !important;
  }

  &.is-active {
    background-color: #eaf1fd !important;
  }
}

.process-examine {
  height: 100%;

  .process-examine-container {
    display: flex;
    align-items: center;
    height: 100%;
  }

  .el-menu {
    height: 100%;
  }

  .process-examine-content {
    height: 100%;
    width: calc(100% - 150px);
  }
}
</style>
