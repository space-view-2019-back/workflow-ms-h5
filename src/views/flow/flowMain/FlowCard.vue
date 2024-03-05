<template>
  <div class="flow-editor-node approval">
    <el-popover
      placement="right"
      trigger="contextmenu"
      popper-class="el-popover-card"
    >
      <template #reference>
        <div class="flow-editor-node-container" @click="handleCard">
          <!-- 技术工作节点，矩形 -->
          <div
            class="larkflow-steps-rectangle-card"
            :class="getClass(data.nodeStatus)"
            v-if="data.nodeType === NodeTypeEnum.TECHNOLOGY"
          >
            <el-icon
              class="filter-close"
              @click.stop="delCard"
              v-if="user.isSYS_MANAGE"
              ><Close
            /></el-icon>
            <div class="larkflow-card-content" v-if="perspectiveMode">
              <div class="title">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'rectangle') }}</span>
                </el-tooltip>
                <el-icon class="star" v-if="data.techGroupType === 'star'">
                  <StarFilled />
                </el-icon>
                <div
                  class="triangle"
                  v-else-if="data.techGroupType === 'triangle'"
                ></div>
                <div class="square" v-else></div>
              </div>
              <div class="larkflow-card-content-row1">
                <span>{{ formatTime(data.scheduledStartTime) }}</span>
                <span>{{ formatTime(data.scheduledEndTime) }}</span>
              </div>
              <div class="larkflow-card-content-row2">
                <span>{{ formatDuration(data.workDuration) }}</span>
              </div>
              <div class="larkflow-card-content-row3">
                <span>{{ formatTime(data.scheduledLastStartTime) }}</span>
                <span>{{ formatTime(data.scheduledLastEndTime) }}</span>
              </div>
            </div>
            <div class="larkflow-card-content" v-else>
              <div class="title">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'rectangle') }}</span>
                </el-tooltip>
                <el-icon class="star" v-if="data.techGroupType === 'star'"
                  ><StarFilled
                /></el-icon>
                <div
                  class="square"
                  v-else-if="data.techGroupType === 'square'"
                ></div>
                <div class="triangle" v-else></div>
              </div>
            </div>
          </div>
          <!-- 质量工作节点，椭圆 -->
          <div
            class="larkflow-steps-ellipse-card"
            :class="getClass(data.nodeStatus)"
            v-else-if="data.nodeType === NodeTypeEnum.QUALITY"
          >
            <el-icon
              class="filter-close"
              @click.stop="delCard"
              v-if="user.isSYS_MANAGE"
              ><Close
            /></el-icon>
            <div class="larkflow-card-content" v-if="perspectiveMode">
              <div class="title">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'ellipse') }}</span>
                </el-tooltip>
                <el-icon class="star" v-if="data.techGroupType === 'star'">
                  <StarFilled />
                </el-icon>
                <div
                  class="square"
                  v-else-if="data.techGroupType === 'square'"
                ></div>
                <div class="triangle" v-else></div>
              </div>
              <div class="larkflow-card-content-row1">
                <span>{{ formatTime(data.scheduledStartTime) }}</span>
                <span>{{ formatTime(data.scheduledEndTime) }}</span>
              </div>
              <div class="larkflow-card-content-row2">
                <span>{{ formatDuration(data.workDuration) }}</span>
              </div>
              <div class="larkflow-card-content-row3">
                <span>{{ formatTime(data.scheduledLastStartTime) }}</span>
                <span>{{ formatTime(data.scheduledLastEndTime) }}</span>
              </div>
            </div>
            <div class="larkflow-card-content" v-else>
              <div class="larkflow-card-content-ellipse">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'ellipse') }}</span>
                </el-tooltip>
                <div class="triangle"></div>
              </div>
            </div>
          </div>
          <!-- 里程碑 -->
          <div class="larkflow-steps-circular-card" v-else>
            <el-icon
              class="filter-close"
              @click.stop="delCard"
              v-if="user.isSYS_MANAGE"
              ><Close
            /></el-icon>
            <div class="larkflow-card-content" v-if="true">
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="data.name"
                placement="top-start"
              >
                <span>{{ getAbbrName(data.name, 'circular') }}</span>
              </el-tooltip>
            </div>
          </div>
        </div>
      </template>
      <el-button type="primary" link class="to-branch" @click="cardToBranch"
        >转为分支</el-button
      >
    </el-popover>
    <div class="bottom-v-line"></div>
    <!-- 主分支 -->
    <el-icon class="add-node-btn bottom-btn" v-if="user.isSYS_MANAGE"
      ><CirclePlus />
      <div class="expand-bottom-btn"></div>
      <div class="bottom-btn-hover">
        <div @click="addBranchOrCard(NodeOperateTypeEnum.TECHNOLOGY)">
          <svg-icon icon-class="setting" />
          <span>技术节点</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.QUALITY)">
          <svg-icon icon-class="security2" />
          <span>质量节点</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.MILEPOST)">
          <svg-icon icon-class="milestone" />
          <span>里程碑</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.BRANCH)">
          <svg-icon icon-class="branch" />
          <span>分支</span>
        </div>
      </div>
    </el-icon>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { CirclePlus, Close, StarFilled } from '@element-plus/icons-vue'
import SvgIcon from '@/components/SvgIcon/index.vue'
import EvenBus from '@/utils/eventbus'
import dateUtil from '@/utils/dateUtil'
import { NodeOperateTypeEnum, NodeTypeEnum, StatusEnum } from '../types'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import { useUserStore } from '@/store/modules/user'
import { PropType } from 'vue'
import { Card } from '../hooks'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const perspectiveMode = computed(() => workFlowStore.perspectiveMode)
const props = defineProps({
  data: { required: true, type: Object as PropType<Card> },
})

/**
 * 获取缩写名称
 */
const getAbbrName = computed(
  () => (name: string, type: 'rectangle' | 'ellipse' | 'circular') => {
    if (perspectiveMode.value) {
      if (type === 'rectangle' && name.length > 13) {
        return name.slice(0, 13) + '...'
      } else if (type === 'ellipse' && name.length > 9) {
        return name.slice(0, 9) + '...'
      } else if (type === 'circular' && name.length > 18) {
        return name.slice(0, 18) + '...'
      } else {
        return name
      }
    } else {
      if (type === 'rectangle' && name.length > 65) {
        return name.slice(0, 65) + '...'
      } else if (type === 'ellipse' && name.length > 45) {
        return name.slice(0, 45) + '...'
      } else if (type === 'circular' && name.length > 18) {
        return name.slice(0, 18) + '...'
      } else {
        return name
      }
    }
  }
)

/**
 * 节点状态
 */
const getClass = computed(() => (nodeStatus: StatusEnum) => {
  switch (nodeStatus) {
    case 1:
      return 'un_start'
    case 2:
      return 'start'
    case 3:
      return 'apply'
    case 4:
      return 'complete'
    case 5:
      return 'delay'
    case 6:
      return 'reject'
    default:
      break
  }
})

// 判断模板责任专业组
// watchEffect(() => {
//   let dutyUser = userIdInfoMaps.value[props.data?.dutyUser.id];
//   if (props.data.nodeType === NodeTypeEnum.QUALITY) {
//     props.data.techGroupType.value = 'triangle';
//   } else if (dutyUser.techGroup.includes(defaultConfig.value!.techGroup)) {
//     props.data.techGroupType.value = 'star';
//   } else {
//     props.data.techGroupType.value = 'square';
//   }
// });

const formatTime = (time: string) => {
  return dateUtil.format(new Date(time), 'MM/dd HH:mm')
}

const formatDuration = (workDuration: number | string) => {
  let days = Math.floor(Number(workDuration) / 24)
  let hours = Number(workDuration) % 24
  return `${days}天${hours}小时`
}

// 左单击
function handleCard() {
  EvenBus.$emit('showDrawer', props.data)
}

function delCard() {
  EvenBus.$emit('delCard', props.data)
}
/**
 * 添加分支或操作
 */
function addBranchOrCard(type: NodeOperateTypeEnum) {
  if (type === NodeOperateTypeEnum.BRANCH) {
    EvenBus.$emit('addBranch', props.data)
  } else {
    EvenBus.$emit('addCard', { propsData: props.data, nodeType: type })
  }
}

/**
 * card转branch
 */
function cardToBranch() {
  EvenBus.$emit('cardToBranch', props.data)
}
</script>
<style lang="scss">
.flow-card-el-popover {
  width: 180px !important;
  height: auto;

  .context-menu {
    &-item {
      height: 28px;
      padding: 6px;
      cursor: pointer;

      &:hover {
        background-color: #4d82ff33;
      }
    }
  }
}

.el-popover-card {
  padding: 6px !important;

  .to-branch {
    width: 100%;
    height: 28px;
    margin: 0;
  }
}
</style>
<style lang="scss" scoped>
/* 删除卡片按钮 */

.filter-close {
  position: absolute;
  top: 2px;
  right: 2px;
  font-size: 14px;
  color: #aaa;
}

.larkflow-card-content {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  width: 100%;
  height: 100%;
  padding: 0 4px;
  font-size: 13px;
  border-radius: 5px;

  &-row1 {
    display: flex;
    justify-content: space-between;

    span {
      padding: 1px 2px;
      border-radius: 2px;
    }
  }

  &-row2 {
    text-align: center;

    span {
      padding: 1px 4px;
      border-radius: 2px;
    }
  }

  &-row3 {
    display: flex;
    justify-content: space-between;

    span {
      padding: 1px 2px;
      border-radius: 2px;
    }
  }

  .star {
    font-size: 18px;
    color: #000;
  }

  .square {
    width: 12px;
    height: 12px;
    background-color: #000;
  }

  .triangle {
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

.larkflow-steps-ellipse-card {
  .larkflow-card-content {
    padding: 0 25px;
  }
}

.bottom-btn-hover {
  position: absolute;
  top: -12px;
  left: 34px;
  z-index: 9;
  display: none;
  padding: 10px;
  background-color: #fff;

  // width: 180px;
  border-radius: 8px;
  box-shadow: 0 4px 16px 0 rgb(0 0 0 / 7.5%);

  div {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 76px;
    padding: 4px;
    border-radius: 4px;

    span {
      display: block;
      height: 22px;
      padding: 0 4px;
      font-size: 14px;
      font-style: normal;
      color: #5a5b6a;
    }

    .flow-icon {
      width: 1em;
      height: 1em;
      overflow: hidden;
      vertical-align: -0.15em;
      fill: #1677ff;
    }
  }

  & > div:hover {
    background-color: #4d82ff33;
  }

  &::after {
    position: absolute;
    top: 18px;
    left: -3px;
    z-index: -1;
    width: 10px;
    height: 10px;
    content: '';
    background-color: #fff;
    border-top: solid 4px #fff;
    border-right: solid 4px #fff;
    transform: rotate(-135deg);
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

.un_start {
  color: #333;
  background-color: #ccc !important;
}

.start {
  color: #333;
  background-color: #fff !important;
}

.apply {
  color: #333;
  background-color: #b0e2be !important;
}

.complete {
  color: #fff;
  background-color: #006755 !important;
}

.delay {
  color: #333;
  background-color: #ff8d1a !important;
}

.reject {
  color: #fff;
  background-color: #d43030 !important;
}
</style>
