<script setup lang="ts">
import { useAppStore } from '@/store/modules/app'
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

const appStore = useAppStore()
</script>

<template>
  <el-config-provider :locale="zhCn" :size="appStore.size">
    <router-view />
  </el-config-provider>
</template>
