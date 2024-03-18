<script setup lang="ts">
import { useTagsViewStore } from '@/store/modules/tagsView'

const tagsViewStore = useTagsViewStore()
</script>

<template>
  <section class="app-main">
    <router-view v-slot="{ Component, route }">
      <transition name="router-fade" mode="out-in">
        <keep-alive :include="tagsViewStore.cachedViews">
          <component :is="Component" :key="route.fullPath" />
        </keep-alive>
      </transition>
    </router-view>
  </section>
</template>

<style lang="scss" scoped>
.app-main {
  position: relative;

  /* 50= navbar  18=padding */
  height: calc(100vh - 120px - 48px - 18px);
  margin: 9px 15px;
  overflow: hidden;
  border-radius: 4px;
  box-shadow: 0 0 4px #aaa;
}

.fixed-header + .app-main {
  padding-top: 50px;
}
</style>
