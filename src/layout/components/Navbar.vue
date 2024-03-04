<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouteRecordRaw, useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { UserFilled } from '@element-plus/icons-vue'
import NavMenu from './NavMenu.vue'

import { useAppStore } from '@/store/modules/app'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useUserStore } from '@/store/modules/user'
import { useSettingsStore } from '@/store/modules/settings'
import { useWindowSize } from '@vueuse/core'
import qxsj_logo from '@/assets/qxsj_logo.png'
import qxsj_logo_mini from '@/assets/logo.png'
import { usePermissionStore } from '@/store/modules/permission'

interface MenuType {
  title: string
  jumpLink: string
}

const permissionStore = usePermissionStore()

const appStore = useAppStore()
const tagsViewStore = useTagsViewStore()
const userStore = useUserStore()
const settingsStore = useSettingsStore()

const route = useRoute()
const router = useRouter()
const { width } = useWindowSize()

const src = ref(
  'https://s2.loli.net/2022/04/07/gw1L2Z5sPtS8GIl.gif?imageView2/1/w/80/h/80'
)
const device = computed(() => appStore.device)

function toggleSideBar() {
  appStore.toggleSidebar(true)
}

function logout() {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    userStore
      .logout()
      .then(() => {
        tagsViewStore.delAllViews()
      })
      .then(() => {
        router.push(`/login?redirect=${route.fullPath}`)
      })
  })
}

// 设置一级菜单
const menuListRef = ref<MenuType[]>([])
function getMenuList(routes: RouteRecordRaw[]) {
  let menuList: MenuType[] = []
  for (let i = 0; i < routes.length; i++) {
    const route = routes[i]
    if (route.meta && 'isFirstLevelMenu' in route.meta) {
      if (route.meta.isFirstLevelMenu) {
        menuList.push({
          jumpLink: route.meta.jumpLink as string,
          title: route.meta.title as string,
        })
      } else if (route.children?.length) {
        menuList = menuList.concat(getMenuList(route.children))
      }
    }
  }
  return menuList
}

// 获取专业组,去掉第一个逗号
function getTechGroup(techGroup: string) {
  return techGroup.replace(/^,/, '')
}

watch(
  permissionStore.routes,
  (value) => {
    menuListRef.value = getMenuList(value)
  },
  {
    immediate: true,
  }
)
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
      <NavMenu class="nav-menu" :menu-list-ref="menuListRef" />
    </div>

    <div class="flex justify-start">
      <div class="userinfo">
        <div class="userinfo-name">{{ userStore.nickname }}</div>
        <div class="userinfo-techGroup">
          {{ getTechGroup(userStore.techGroup) }}
        </div>
      </div>
      <el-dropdown trigger="click">
        <div class="flex items-center justify-center pr-[20px]">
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 120px;
  box-shadow: 0 0 2px rgb(0 0 0 / 20%);

  .qxsj-logo,
  .qxsj-logo-mini {
    height: 87px;
    margin-right: 10px;
    margin-left: 30px;
  }

  .nav-menu {
    height: 87px;
  }

  .userinfo {
    margin-right: 20px;

    .userinfo-name {
      font-family: '黑体', system-ui;
      font-weight: 600;
      color: rgb(0 0 0 / 87%);
      text-align: right;
    }

    .userinfo-techGroup {
      font-family: '黑体', system-ui;
      font-size: 14px;
      color: rgb(0 0 0 / 60%);
      text-align: right;
    }
  }

  .el-button {
    width: 40px;
    height: 40px;
    font-size: 20px;
    color: #007fad;
  }
}
</style>
