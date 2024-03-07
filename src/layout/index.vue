<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { useWindowSize } from '@vueuse/core';
import { AppMain, Navbar, Settings, TagsView } from './components/index';
import Sidebar from './components/Sidebar/index.vue';
import RightPanel from '@/components/RightPanel/index.vue';
import Breadcrumb from '@/components/Breadcrumb/index.vue';
import { Tools } from '@element-plus/icons-vue';

import { DeviceType, useAppStore } from '@/store/modules/app';
import { useSettingsStore } from '@/store/modules/settings';
import { useWorkingHours } from '@/store/modules/workingHours';

import EvenBus from '@/utils/eventbus';

const { width } = useWindowSize();
/**
 * 响应式布局容器固定宽度
 *
 * 大屏（>=1200px）
 * 中屏（>=992px）
 * 小屏（>=768px）
 */
const WIDTH = 992;

const appStore = useAppStore();
const settingsStore = useSettingsStore();
const workingHoursStore = useWorkingHours();

const fixedHeader = computed(() => settingsStore.fixedHeader);
const showTagsView = computed(() => settingsStore.tagsView);
const showSettings = computed(() => settingsStore.showSettings);

const classObj = computed(() => ({
  hideSidebar: !appStore.sidebar.opened,
  openSidebar: appStore.sidebar.opened,
  withoutAnimation: appStore.sidebar.withoutAnimation,
  mobile: appStore.device === 'mobile'
}));

watchEffect(() => {
  if (width.value < WIDTH) {
    appStore.toggleDevice('mobile');
    appStore.closeSideBar(true);
  } else {
    appStore.toggleDevice('desktop');

    if (width.value >= 1200) {
      //大屏
      appStore.openSideBar(true);
    } else {
      appStore.closeSideBar(true);
    }
  }
});

function handleOutsideClick() {
  appStore.closeSideBar(false);
}

const backWorkingHours = () => {
  workingHoursStore.setIsShowWorkingHours(true);
};
</script>

<template>
  <div :class="classObj" class="app-wrapper">
    <!-- 手机设备 && 侧边栏 → 显示遮罩层 -->
    <div
      v-if="classObj.mobile && classObj.openSidebar"
      @click="handleOutsideClick"
    ></div>

    <!-- <Sidebar class="sidebar-container" /> -->

    <div :class="{ hasTagsView: showTagsView }" class="main-container">
      <div :class="{ 'fixed-header': fixedHeader }">
        <navbar />
        <!-- <tags-view v-if="showTagsView" /> -->
        <!-- 面包屑导航栏 -->
        <div class="breadcrumb-bar">
          <breadcrumb class="breadcrumb"  />
          <div class="btns">
            <el-button
              v-if="!workingHoursStore.isShowWorkingHours"
              type="primary"
              class="export"
              color="#0c419a"
              @click="backWorkingHours"
            >
              返回工时填报
            </el-button>
            <el-button
              v-if="workingHoursStore.isShowWorkingHours"
              type="primary"
              class="export"
              color="#0c419a"
            >
              <img src="@/assets/icons/export.svg" alt="" /> 导出
            </el-button>
          </div>
        </div>
      </div>

      <!--主页面-->
      <app-main />

      <!-- 设置面板 -->
      <RightPanel v-if="showSettings">
        <settings />
      </RightPanel>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import '@/styles/mixin.scss';
@import '@/styles/variables.module.scss';

.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  width: 100%;
}
.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  width: calc(100% - #{$sideBarWidth});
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
      margin-right: 10px;
      width: 10px;
    }
  }

  .export {
    border-color: #fff;
    font-weight: bold;
  }
}
</style>
