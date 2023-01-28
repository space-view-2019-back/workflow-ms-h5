<template>
  <div class="flow-editor-node approval">
    <div class="flow-editor-node-container" @click="handleCard">
      <!-- 技术工作节点，矩形 -->
      <div
        class="larkflow-steps-rectangle-card"
        :class="data.status"
        v-if="data.subType === NodeTypeEnum.TECH"
      >
        <el-icon class="filter-close" @click.stop="delCard"><Close /></el-icon>
        <div class="larkflow-card-content" v-if="perspectiveMode">
          <div class="title">
            <span>{{ data.processName }}</span>
            <el-icon class="star" v-if="processNameType === 'star'">
              <StarFilled/>
            </el-icon>
            <div class="square" v-else-if="processNameType === 'square'"></div>
            <div class="circle" v-else></div>
          </div>
          <div class="larkflow-card-content-row1">
            <span>{{ formatTime(data.times.estimatedEarliestStartTime) }}</span>
            <span>{{ formatTime(data.times.estimatedEarliestEndTime) }}</span>
          </div>
          <div class="larkflow-card-content-row2">
            <span>{{ formatDuration(data.estimatedDuration) }}</span>
          </div>
          <div class="larkflow-card-content-row3">
            <span>{{ formatTime(data.times.estimatedLatestStartTime) }}</span>
            <span>{{ formatTime(data.times.estimatedLatestEndTime) }}</span>
          </div>
        </div>
        <div class="larkflow-card-content" v-else>
          <div class="title">
            <span>{{ data.processName }}</span>
            <el-icon class="star" v-if="processNameType === 'star'"
              ><StarFilled
            /></el-icon>
            <div class="square" v-else-if="processNameType === 'square'"></div>
            <div class="circle" v-else></div>
          </div>
        </div>
      </div>
      <!-- 质量工作节点，椭圆 -->
      <div
        class="larkflow-steps-ellipse-card"
        :class="data.status"
        v-else-if="data.subType === NodeTypeEnum.QUALITY"
      >
        <el-icon class="filter-close" @click.stop="delCard"><Close /></el-icon>
        <div class="larkflow-card-content" v-if="perspectiveMode">
          <div class="title">
            <span>{{ data.processName }}</span>
            <el-icon class="star" v-if="processNameType === 'star'">
              <StarFilled/>
            </el-icon>
            <div class="square" v-else-if="processNameType === 'square'"></div>
            <div class="circle" v-else></div>
          </div>
          <div class="larkflow-card-content-row1">
            <span>{{ formatTime(data.times.estimatedEarliestStartTime) }}</span>
            <span>{{ formatTime(data.times.estimatedEarliestEndTime) }}</span>
          </div>
          <div class="larkflow-card-content-row2">
            <span>{{ formatDuration(data.estimatedDuration) }}</span>
          </div>
          <div class="larkflow-card-content-row3">
            <span>{{ formatTime(data.times.estimatedLatestStartTime) }}</span>
            <span>{{ formatTime(data.times.estimatedLatestEndTime) }}</span>
          </div>
        </div>
        <div class="larkflow-card-content" v-else>
          <div class="larkflow-card-content-ellipse">
            <span>{{ data.processName }}</span>
            <div class="circle"></div>
          </div>
        </div>
      </div>
      <!-- 里程碑 -->
      <div class="larkflow-steps-circular-card" v-else>
        <el-icon class="filter-close" @click.stop="delCard"><Close /></el-icon>
        <div class="larkflow-card-content" v-if="true">
          {{ data.processName }}
        </div>
      </div>
    </div>

    <div class="bottom-v-line"></div>
    <!-- 主分支 -->
    <el-icon class="add-node-btn bottom-btn"
      ><CirclePlus />
      <div class="expand-bottom-btn"></div>
      <div class="bottom-btn-hover">
        <div @click="addBranchOrCard(NodeTypeEnum.TECH)">
          <svg-icon icon-class="operate" />
          <span>技术节点</span>
        </div>
        <div @click="addBranchOrCard(NodeTypeEnum.QUALITY)">
          <svg-icon icon-class="operate" />
          <span>质量节点</span>
        </div>
        <div @click="addBranchOrCard(NodeTypeEnum.MILEPOST)">
          <svg-icon icon-class="operate" />
          <span>里程碑</span>
        </div>
        <div @click="addBranchOrCard(NodeTypeEnum.BRANCH)">
          <svg-icon icon-class="branch" />
          <span>分支</span>
        </div>
      </div>
    </el-icon>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue';
import { CirclePlus, Close, StarFilled } from '@element-plus/icons-vue';
import SvgIcon from '@/components/SvgIcon/index.vue';
import EvenBus from '@/utils/eventbus';
import dateUtil from '@/utils/dateUtil';
import { NodeTypeEnum } from '../types';
import { useWorkFlowStore } from '@/store/modules/workFlow';

const workFlowStore = useWorkFlowStore();
const perspectiveMode = computed(() => workFlowStore.perspectiveMode);
let defaultConfig = workFlowStore.defaultConfig;

const props = defineProps({
  data: { required: true, type: Object }
});

const processNameType = ref('square');
// 判断模板责任专业组
watchEffect(() => {
  if (props.data.subType === 'quality') {
    processNameType.value = 'triangle';
  } else if (props.data.dutyUser.proGroup === defaultConfig.proGroup) {
    processNameType.value = 'star';
  } else {
    processNameType.value = 'square';
  }
});

const formatTime = (time: string) => {
  return dateUtil.format(new Date(time),'MM/dd HH:mm')
};

const formatDuration = (estimatedDuration: any) => {
  let duration = `${estimatedDuration.days}天`;
  if (estimatedDuration.hours) {
    duration+=`${estimatedDuration.hours}时`
  }
  return duration;
};


// 左单击
function handleCard() {
  // if (props.data.subType === NodeTypeEnum.MILEPOST) return;
  EvenBus.$emit('showDrawer', props.data);
}

function delCard() {
  EvenBus.$emit('delCard', props.data);
}
/**
 * 添加分支或操作
 */
function addBranchOrCard(type: NodeTypeEnum) {
  if (type === NodeTypeEnum.BRANCH) {
    EvenBus.$emit('addBranch', props.data);
  } else {
    EvenBus.$emit('addCard', { propsData: props.data, subType: type });
  }
}
</script>
<style lang="scss">
.flow-card-el-popover {
  width: 180px !important;
  height: auto;
  .context-menu {
    &-item {
      cursor: pointer;
      padding: 6px;
      height: 28px;
      &:hover {
        background-color: #4d82ff33;
      }
    }
  }
}
</style>
<style lang="scss" scoped>
/* 删除卡片按钮 */
.filter-close {
  position: absolute;
  right: 2px;
  top: 2px;
  font-size: 14px;
  color: #ccc;
}
.not-started {
  background-color: #fff;
}
.larkflow-card-content {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  color: #fff;
  width: 100%;
  height: 100%;
  border-radius: 5px;
  padding: 0 4px;
  overflow: auto;
  font-size: 13px;
  &-row1 {
    display: flex;
    justify-content: space-between;
    span {
      border-radius: 2px;
      padding: 1px 2px;
    }
  }
  &-row2 {
    text-align: center;
    span {
      border-radius: 2px;
      padding: 1px 4px;
    }
  }
  &-row3 {
    display: flex;
    justify-content: space-between;
    span {
      border-radius: 2px;
      padding: 1px 2px;
    }
  }
  .star {
    color: #000;
    font-size: 18px;
  }
  .square {
    width: 12px;
    height: 12px;
    background-color: #000;
  }
  .circle {
    position: relative;
    bottom: 4px;
    width: 0;
    height: 0;
    border: 8px solid transparent;
    border-bottom: 14px solid #000;
  }
  .title {
    display: flex;
    align-items: center;
    justify-content: center;
    span {
      margin-right: 4px;
    }
  }
  &-ellipse {
    display: flex;
    align-items: center;
    justify-content: center;
    span {
      margin-right: 4px;
    }
  }
}
.bottom-btn-hover {
  background-color: #fff;
  display: none;
  position: absolute;
  padding: 10px;
  left: 34px;
  top: -12px;
  // width: 180px;
  border-radius: 8px;
  z-index: 9;
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.075);
  div {
    display: flex;
    align-items: center;
    flex-direction: column;
    width: 76px;
    padding: 4px;
    border-radius: 4px;
    span {
      display: block;
      height: 22px;
      padding: 0 4px;
      font-size: 14px;
      font-style: normal;
    }
    .flow-icon {
      width: 1em;
      height: 1em;
      vertical-align: -0.15em;
      fill: #1677ff;
      overflow: hidden;
    }
  }
  & > div:hover {
    background-color: #4d82ff33;
  }
  &:after {
    content: '';
    position: absolute;
    background-color: #fff;
    width: 10px;
    height: 10px;
    border-top: solid 4px #fff;
    border-right: solid 4px #fff;
    transform: rotate(-135deg);
    left: -3px;
    top: 18px;
    z-index: -1;
  }
}
.bottom-btn {
  position: relative;
  &:hover .bottom-btn-hover {
    display: flex !important;
    justify-content: space-between;
  }
}
.expand-bottom-btn {
  position: absolute;
  top: 0;
  left: 0;
  width: 35px;
  height: 35px;
  &:hover + .bottom-btn .bottom-btn-hover {
    display: flex !important;
    justify-content: space-between;
  }
}
.not-started {
  background-color: #808080 !important;
}
.started {
  background-color: #68a7ff !important;
}
.in-review {
  background-color: #6b823b !important;
}
.completed {
  background-color: #63ba86 !important;
}
.delayed {
  background-color:#ff8d1a !important;
}
.rejected {
  background-color: #d43030 !important;
}
</style>
