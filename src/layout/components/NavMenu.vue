<script setup lang="ts">
import { ref, onBeforeMount } from 'vue';
import { useRoute, useRouter } from 'vue-router';

interface MenuType {
  title: string;
  jumpLink: string;
}
const props = defineProps({
  menuListRef: {
    type: Array<MenuType>,
    default: () => {
      return [];
    }
  }
});

const route = useRoute();
const router = useRouter();

const currentTitle = ref<string>('');
const handleMenu = (item: MenuType) => {
  currentTitle.value = item.title;
  router.push({ path: item.jumpLink });
};
onBeforeMount(() => {
  const path = route.path;
  const findMenu = props.menuListRef.find(v => v.jumpLink === path);
  if (findMenu) {
    currentTitle.value = findMenu.title;
  }
});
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
    font-size: 16px;
    font-family: '黑体';
    font-weight: 700;
    color: rgba($color: #000000, $alpha: 0.6);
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
