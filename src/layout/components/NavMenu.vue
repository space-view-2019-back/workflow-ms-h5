<script setup lang="ts">
import { useAppStore } from '@/store/modules/app'
import EventBus from '@/utils/eventbus'
import { onBeforeMount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface MenuType {
  title: string
  jumpLink: string
}
const props = defineProps({
  menuListRef: {
    type: Array<MenuType>,
    default: () => {
      return []
    },
  },
})

const appStore = useAppStore()

const route = useRoute()
const router = useRouter()

// EventBus.$on('goFlowHome',
const currentTitle = ref<string>('')
const handleMenu = (item: MenuType) => {
  if (currentTitle.value === item.title && item.jumpLink === '/system/flow') {
    EventBus.$emit('goFlowHome')
  }

  currentTitle.value = item.title
  router.push({ path: item.jumpLink })
}

watch([() => appStore.gotoFlowInfo], () => {
  if (appStore.gotoFlowInfo?.reqId) {
    const item = props.menuListRef.find((i) => i.jumpLink == '/system/flow')
    if (item) {
      handleMenu(item)
    }
  }
})

onBeforeMount(() => {
  console.log(props.menuListRef, '--props.menuListRef--')

  const path = route.path
  const findMenu = props.menuListRef.find((v) => v.jumpLink === path)
  if (findMenu) {
    currentTitle.value = findMenu.title
  }
})
</script>

<template>
  <div class="nav-menu">
    <div
      class="item"
      :class="{ 'active-menu': currentTitle === item.title }"
      v-for="item in props.menuListRef"
      :key="item.title"
      @click="handleMenu(item)"
    >
      {{ item.title }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
.nav-menu {
  display: flex;
  align-items: center;

  .item {
    padding: 12px 16px;
    font-family: '黑体', system-ui;
    font-size: 16px;
    font-weight: 700;
    color: rgba($color: #000, $alpha: 60%);
    cursor: pointer;

    &:hover {
      color: #0c419a;
    }
  }

  .active-menu {
    color: #0c419a;
    border-bottom: 2px solid #0c419a;
  }
}
</style>
