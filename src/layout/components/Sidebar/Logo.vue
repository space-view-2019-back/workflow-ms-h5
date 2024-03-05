<script lang="ts" setup>
import { useSettingsStore } from '@/store/modules/settings'
import { ref } from 'vue'

const settingsStore = useSettingsStore()

defineProps({
  collapse: {
    type: Boolean,
    required: true,
  },
})

const logo = ref<string>(
  new URL(`../../../assets/logo.png`, import.meta.url).href
)
</script>

<template>
  <transition class="bg-gray-800">
    <router-link
      v-if="collapse"
      key="collapse"
      class="flex h-[50px] items-center justify-center"
      to="/"
    >
      <img v-if="settingsStore.sidebarLogo" :src="logo" class="h-7 w-7" />
      <h1 v-else>千星视界</h1>
    </router-link>

    <router-link
      v-else
      key="expand"
      class="flex h-[50px] items-center justify-center"
      to="/"
    >
      <img v-if="settingsStore.sidebarLogo" :src="logo" class="h-8 w-8" />
      <span class="ml-3 font-bold text-white">千星世界</span>
    </router-link>
  </transition>
</template>
