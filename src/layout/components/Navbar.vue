<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter, RouteRecordRaw } from 'vue-router';
import { ElMessageBox } from 'element-plus';

import Hamburger from '@/components/Hamburger/index.vue';
import Breadcrumb from '@/components/Breadcrumb/index.vue';
import { UserFilled } from '@element-plus/icons-vue';
import NavMenu from './NavMenu.vue';

import { useAppStore } from '@/store/modules/app';
import { useTagsViewStore } from '@/store/modules/tagsView';
import { useUserStore } from '@/store/modules/user';
import { useSettingsStore } from '@/store/modules/settings';
import { useWindowSize } from '@vueuse/core';
import qxsj_logo from '@/assets/qxsj_logo.png';
import qxsj_logo_mini from '@/assets/logo.png';
import { usePermissionStore } from '@/store/modules/permission';

interface MenuType {
  title: string;
  jumpLink: string;
}

const permissionStore = usePermissionStore();

const appStore = useAppStore();
const tagsViewStore = useTagsViewStore();
const userStore = useUserStore();
const settingsStore = useSettingsStore();

const route = useRoute();
const router = useRouter();
const { width } = useWindowSize();

const src = ref(
  'https://s2.loli.net/2022/04/07/gw1L2Z5sPtS8GIl.gif?imageView2/1/w/80/h/80'
);
const device = computed(() => appStore.device);

function toggleSideBar() {
  appStore.toggleSidebar(true);
}

function logout() {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore
      .logout()
      .then(() => {
        tagsViewStore.delAllViews();
      })
      .then(() => {
        router.push(`/login?redirect=${route.fullPath}`);
      });
  });
}

// 设置一级菜单
const menuListRef = ref<MenuType[]>([]);
function getMenuList(routes: RouteRecordRaw[]) {
  let menuList: MenuType[] = [];
  for (let i = 0; i < routes.length; i++) {
    const route = routes[i];
    if (route.meta && 'isFirstLevelMenu' in route.meta) {
      if (route.meta.isFirstLevelMenu) {
        menuList.push({
          jumpLink: route.meta.jumpLink as string,
          title: route.meta.title as string
        });
      } else if (route.children?.length) {
        menuList = menuList.concat(getMenuList(route.children));
      }
    }
  }
  return menuList;
}

// 获取专业组,去掉第一个逗号
function getTechGroup(techGroup: string) {
  return techGroup.replace(/^,/, '');
}

watch(
  permissionStore.routes,
  value => {
    menuListRef.value = getMenuList(value);
  },
  {
    immediate: true
  }
);
</script>

<template>
  <div class="navbar">
    <div class="flex justify-start">
      <img
        v-if="width < 1200"
        class="qxsj-logo-mini"
        :src="qxsj_logo_mini"
        alt=""
      />
      <img v-else class="qxsj-logo" :src="qxsj_logo" alt="" />
      <NavMenu class="nav-menu" :menuListRef="menuListRef" />
    </div>

    <div class="flex justify-start">
      <div class="userinfo">
        <div class="userinfo-name">{{ userStore.nickname }}</div>
        <div class="userinfo-techGroup">
          {{ getTechGroup(userStore.techGroup) }}
        </div>
      </div>
      <el-dropdown trigger="click">
        <div class="flex justify-center items-center pr-[20px]">
          <!-- <img :src="src" class="w-[40px] h-[40px] rounded-lg" /> -->
          <el-button
            class="user-icon"
            color="#ededed"
            :icon="UserFilled"
            circle
          />
        </div>

        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="logout"> 注销 </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.el-dropdown {
  font-size: 18px;
}

.navbar {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 0px 2px rgba(0, 0, 0, 0.2);
  .qxsj-logo,
  .qxsj-logo-mini {
    height: 87px;
    margin-left: 30px;
    margin-right: 10px;
  }
  .nav-menu {
    height: 87px;
  }
  .userinfo {
    margin-right: 20px;
    .userinfo-name {
      text-align: right;
      color: rgba(0, 0, 0, 0.87);
      font-weight: 600;
      font-family: '黑体';
    }
    .userinfo-techGroup {
      font-size: 14px;
      text-align: right;
      color: rgba(0, 0, 0, 0.6);
      font-family: '黑体';
    }
  }
  .el-button {
    height: 40px;
    width: 40px;
    color: #007fad;
    font-size: 20px;
  }
}
</style>
