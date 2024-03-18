<template>
  <el-breadcrumb
    separator-class="el-icon-arrow-right"
    class="flex h-[50px] items-center bg-[#0c419a] pl-8"
  >
    <transition-group name="breadcrumb">
      <el-breadcrumb-item v-for="(item, index) in breadcrumbs" :key="item.path">
        <!-- 最后一个 -->
        <span
          v-if="
            item.redirect === 'noredirect' || index === breadcrumbs.length - 1
          "
          class="text-base text-[#ffffff]"
        >
          <span>{{ getLabel(item) }}</span>
        </span>
        <!-- 非最后一个 -->
        <a
          v-else
          class="text-base text-[#ffffff]"
          @click.prevent="handleLink(item)"
        >
          {{ item.meta.title }}
        </a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import router from '@/router'
import { useWorkingHours } from '@/store/modules/workingHours'
import { compile } from 'path-to-regexp'
import { onBeforeMount, ref, watch } from 'vue'
import { RouteLocationMatched, useRoute } from 'vue-router'

const currentRoute = useRoute()
const workingHoursStore = useWorkingHours()

const pathCompile = (path: string) => {
  const { params } = currentRoute
  const toPath = compile(path)
  return toPath(params)
}

const breadcrumbs = ref([] as Array<RouteLocationMatched>)

function getBreadcrumb() {
  let matched = currentRoute.matched.filter(
    (item) => item.meta && item.meta.title
  )
  const first = matched[0]
  // if (!isDashboard(first)) {
  //   matched = [
  //     { path: '/dashboard', meta: { title: 'dashboard' } } as any
  //   ].concat(matched);
  // }
  setTimeout(() => {
    breadcrumbs.value = matched.filter((item) => {
      return item.meta && item.meta.title && item.meta.breadcrumb !== false
    })
  }, 100)
}

const getLabel = (item: RouteLocationMatched) => {
  if (workingHoursStore.isShowClassifySetting) {
    return '分类设置'
  }
  if (workingHoursStore.isShowExport || workingHoursStore.isShowWorkingHours) {
    return '工时填报'
  }
  return item.meta.title
}

function isDashboard(route: RouteLocationMatched) {
  const name = route && route.name
  if (!name) {
    return false
  }
  return (
    name.toString().trim().toLocaleLowerCase() ===
    'Dashboard'.toLocaleLowerCase()
  )
}

function handleLink(item: any) {
  const { redirect, path } = item
  if (redirect) {
    router.push(redirect).catch((err) => {
      console.warn(err)
    })
    return
  }
  router.push(pathCompile(path)).catch((err) => {
    console.warn(err)
  })
}

watch(
  () => currentRoute.path,
  (path) => {
    if (path.startsWith('/redirect/')) {
      return
    }
    getBreadcrumb()
  }
)

onBeforeMount(() => {
  getBreadcrumb()
})
</script>

<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb {
  display: inline-block;
  margin-left: 8px;
  font-size: 14px;
  line-height: 50px;

  .no-redirect {
    color: #97a8be;
    cursor: text;
  }
}
</style>
