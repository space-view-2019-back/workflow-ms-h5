<script setup lang="ts">
import Breadcrumb from '@/components/Breadcrumb/index.vue'
import { useAppStore } from '@/store/modules/app'
import { useWorkingHours } from '@/store/modules/workingHours'
import { useWindowSize } from '@vueuse/core'
import { computed, watchEffect } from 'vue'

import StatusBar from './components/StatusBar.vue'
import { AppMain, Navbar } from './components/index'

const { width } = useWindowSize()

/**
 * 响应式布局容器固定宽度
 *
 * 大屏（>=1200px）
 * 中屏（>=992px）
 * 小屏（>=768px）
 */
const WIDTH = 992

const appStore = useAppStore()
const workingHoursStore = useWorkingHours()

const classObj = computed(() => ({
  hideSidebar: !appStore.sidebar.opened,
  openSidebar: appStore.sidebar.opened,
  withoutAnimation: appStore.sidebar.withoutAnimation,
  mobile: appStore.device === 'mobile',
}))

watchEffect(() => {
  if (width.value < WIDTH) {
    appStore.toggleDevice('mobile')
    appStore.closeSideBar(true)
  } else {
    appStore.toggleDevice('desktop')

    if (width.value >= 1200) {
      //大屏
      appStore.openSideBar(true)
    } else {
      appStore.closeSideBar(true)
    }
  }
})

function handleOutsideClick() {
  appStore.closeSideBar(false)
}

const statusInfo = computed(() => appStore.statusInfo)

const backWorkingHours = () => {
  workingHoursStore.setIsShowWorkingHours(true)
  workingHoursStore.setIsShowExport(false)
  workingHoursStore.setClassifySetting(false)
}

const showExport = () => {
  workingHoursStore.setIsShowWorkingHours(false)
  workingHoursStore.setClassifySetting(false)
  workingHoursStore.setIsShowExport(true)
}
</script>

<template>
  <div :class="classObj" class="app-wrapper">
    <!-- 手机设备 && 侧边栏 → 显示遮罩层 -->
    <div
      v-if="classObj.mobile && classObj.openSidebar"
      @click="handleOutsideClick"
    ></div>

    <div class="main-container">
      <div>
        <navbar />

        <!-- 状态栏 -->
        <StatusBar v-if="statusInfo" :status-info="statusInfo" />
        <!-- 面包屑导航栏 -->
        <div class="breadcrumb-bar" v-else>
          <breadcrumb class="breadcrumb" />
          <div class="btns">
            <el-button
              v-if="
                workingHoursStore.isShowWorkingHours &&
                !workingHoursStore.isShowExport
              "
              type="primary"
              class="preview"
              color="#0c419a"
              @click="showExport"
            >
              <img src="@/assets/icons/preview.svg" alt="" />
              工时报表
            </el-button>

            <el-button
              v-else-if="
                workingHoursStore.isShowExport ||
                workingHoursStore.isShowClassifySetting
              "
              type="primary"
              class="export"
              color="#0c419a"
              @click="backWorkingHours"
            >
              返回工时填报
            </el-button>
          </div>
        </div>
      </div>

      <!--主页面-->
      <app-main />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import '@/styles/mixin';
@import '@/styles/variables.module';

.app-wrapper {
  @include clearfix;

  position: relative;
  width: 100%;
  height: 100%;
}

.drawer-bg {
  position: absolute;
  top: 0;
  z-index: 999;
  width: 100%;
  height: 100%;
  background: #000;
  opacity: 0.3;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  width: calc(100% - #{$side-bar-width});
  transition: width 0.28s;
}

.hideSidebar .fixed-header {
  width: calc(100% - 54px);
}

.mobile .fixed-header {
  width: 100%;
}

.breadcrumb-bar {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background-color: #0c419a;

  .breadcrumb {
    flex: 1;
  }

  .btns {
    padding-right: 20px;
    text-align: right;

    img {
      width: 10px;
      margin-right: 10px;
    }
  }

  .export,
  .preview {
    font-weight: 500;
    border-color: #fff;
  }

  .preview {
    img {
      width: 17px;
    }
  }
}
</style>
