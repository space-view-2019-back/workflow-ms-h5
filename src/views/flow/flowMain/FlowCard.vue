<template>
  <div class="flow-editor-node list-group-item approval">
    <!-- 顶部箭头 -->
    <div class="top-arrow">
      <el-icon color="#c4c4c4"><ArrowDownBold /></el-icon>
    </div>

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
            :id="data.id"
            :class="getClass(data)"
            v-if="data.nodeType === NodeTypeEnum.TECHNOLOGY"
          >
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
            :class="getClass(data)"
            :id="data.id"
            v-else-if="data.nodeType === NodeTypeEnum.QUALITY"
          >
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
          <div class="larkflow-steps-circular-card" v-else :id="data.id">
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
          <div
            class="card-hover-btns"
            v-if="
              user.isSYS_MANAGE && workFlowStore.currentFlow !== 'FlowNodeData'
            "
          >
            <el-tooltip
              class="box-item"
              effect="dark"
              content="删除节点"
              placement="bottom"
            >
              <el-button
                :disabled="getDelDisabled"
                size="small"
                link
                @click.stop="delCard"
                v-debounce
              >
                <svg-icon icon-class="delete" />
              </el-button>
            </el-tooltip>
            <el-tooltip
              class="box-item"
              effect="dark"
              content="查看子流程"
              placement="bottom"
            >
              <el-button
                size="small"
                link
                :disabled="Boolean(!data.joinProcessId)"
                @click.stop="getJoinProcess"
                :loading="joinProcessLoading"
              >
                <svg-icon icon-class="link2" />
              </el-button>
            </el-tooltip>
          </div>
          <!-- 是否关联流程、节点和被关联 -->
          <div class="join-process-node">
            <svg-icon
              icon-class="joinProcess"
              color="#0c419a"
              v-if="data.joinProcessId"
            />
            <svg-icon icon-class="joinNode" v-if="data.joinNodeId" />
            <svg-icon icon-class="associated" v-if="data.associated" />
          </div>
        </div>
      </template>
      <el-button
        type="primary"
        link
        class="to-branch"
        @click="cardToBranch"
        v-if="user.isSYS_MANAGE && workFlowStore.currentFlow !== 'FlowNodeData'"
        >转为分支</el-button
      >
      <span v-else> 关联子节点不支持右击事件</span>
    </el-popover>
    <div class="bottom-v-line"></div>
    <!-- 主分支 -->
    <el-icon
      class="add-node-btn bottom-btn"
      v-if="user.isSYS_MANAGE && workFlowStore.currentFlow !== 'FlowNodeData'"
      ><Plus />
      <div class="expand-bottom-btn"></div>
      <div class="bottom-btn-hover">
        <el-button
          @click="addBranchOrCard(NodeOperateTypeEnum.TECHNOLOGY)"
          v-debounce
        >
          <div class="btn-content">
            <svg-icon icon-class="setting" />
            <span>技术节点</span>
          </div>
        </el-button>
        <el-button
          @click="addBranchOrCard(NodeOperateTypeEnum.QUALITY)"
          v-debounce
        >
          <div class="btn-content">
            <svg-icon icon-class="security2" />
            <span>质量节点</span>
          </div>
        </el-button>
        <el-button
          @click="addBranchOrCard(NodeOperateTypeEnum.MILEPOST)"
          v-debounce
        >
          <div class="btn-content">
            <svg-icon icon-class="milestone" />
            <span>里程碑</span>
          </div>
        </el-button>
        <el-button
          @click="addBranchOrCard(NodeOperateTypeEnum.BRANCH)"
          v-debounce
        >
          <div class="btn-content">
            <svg-icon icon-class="branch" />
            <span>分支</span>
          </div>
        </el-button>
      </div>
    </el-icon>

    <!-- 节点关联节点dialog -->
    <el-dialog v-model="dialogVisible" width="405">
      <span>是否关联到该节点流程</span>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" link @click="dialogVisible = false"
            >取 消</el-button
          >
          <el-button
            type="primary"
            @click="joinNode"
            :loading="joinNodeLoading"
          >
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { getNodeListApi, joinNodeApi } from '@/api/node'
import { getProcessById, getProcessTimeApi } from '@/api/process'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import dateUtil from '@/utils/dateUtil'
import EvenBus from '@/utils/eventbus'
import { ArrowDownBold, Plus, StarFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { PropType, computed, ref } from 'vue'

import { Card } from '../hooks'
import { useNodeUtil } from '../hooks/useNode'
import { AccessStatusEnum, NodeOperateTypeEnum, NodeTypeEnum } from '../types'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const appStore = useAppStore()

const perspectiveMode = computed(() => workFlowStore.perspectiveMode)
const props = defineProps({
  data: { required: true, type: Object as PropType<Card> },
})

/**
 * 获取删除节点权限
 */
const getDelDisabled = computed(() => {
  const { joinProcessId, joinNodeId, associated } = props.data
  return Boolean(joinProcessId || joinNodeId || associated)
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
const getClass = (node: Card) => {
  if (
    workFlowStore.currentFlow === 'FlowNodeData' &&
    !workFlowStore.defaultChildConfig
  ) {
    // 当前处于节点关联节点的查看模式
    if (node.join) {
      return 'join'
    }
    return 'un_start'
  } else {
    if (node.accessStatus === AccessStatusEnum.NO_ACCESS) {
      return 'no_access'
    }
    switch (node.nodeStatus) {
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
        return 'un_start'
    }
  }
}
const formatTime = (time: string) => {
  return dateUtil.format(new Date(time), 'MM/dd HH:mm')
}

const formatDuration = (workDuration: number | string) => {
  let days = Math.floor(Number(workDuration) / 24)
  let hours = Number(workDuration) % 24
  return `${days}天${hours}小时`
}

// 左单击
const joinNodeId = ref('')
const dialogVisible = ref(false)
function handleCard() {
  return
  if (workFlowStore.currentFlow === 'FlowNodeData') {
    if (workFlowStore.defaultChildConfig) {
      if (props.data.nodeType === NodeTypeEnum.MILEPOST) {
        ElMessage.warning('里程碑不能被关联')
        return
      }
      if (props.data.joinProcessId || props.data.joinNodeId) {
        ElMessage.warning('当前节点已关联节点或流程，禁止关联')
        return
      }
      // 第一次关联节点时，defaultChildConfig有值，打开确认关联对话框
      joinNodeId.value = props.data.id!
      dialogVisible.value = true
    } else {
      // 父流程点击已经被关联的节点时，defaultChildConfig没有值，展开对话框
      EvenBus.$emit('showDrawer', props.data)
    }
  } else {
    EvenBus.$emit('showDrawer', props.data)
  }
}

// 关联节点
const joinNodeLoading = ref(false)
const joinNode = async () => {
  const nodeId = workFlowStore.currentNodeId
  const { success } = await joinNodeApi(nodeId, joinNodeId.value)
  if (success) {
    ElMessage.success('关联成功')
    dialogVisible.value = false
    workFlowStore.setCurrentFlow('flowMainData')
    appStore.setStatusInfo(workFlowStore.getConfig?.name)
    const processId = workFlowStore.getConfig.id!
    const promise = await getNodeListApi(processId)
    if (promise.success) {
      workFlowStore.setFlowMainData(promise.info)
      const { getCardAndBranchByCardId } = useNodeUtil()
      const { card } = getCardAndBranchByCardId(
        workFlowStore.getFlowData,
        workFlowStore.currentNodeId
      )
      if (card) {
        EvenBus.$emit('showDrawer', card)
        await setProcessInfo(processId)
      }
    }
  }
  joinNodeLoading.value = false
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { success, info } = await getProcessTimeApi(processId)
  if (success) {
    workFlowStore.setProcessInfo(info)
  }
}

function delCard() {
  EvenBus.$emit('delCard', props.data)
}

/**
 * 获取子流程
 */
const joinProcessLoading = ref(false)
const getJoinProcess = async () => {
  if (!props.data.joinProcessId) return
  workFlowStore.setCurrentNodeId('')
  joinProcessLoading.value = true
  const processId = props.data.joinProcessId
  Promise.all([getProcessById(processId), getNodeListApi(processId)])
    .then((res) => {
      const [process, nodeList] = res
      if (process.success && nodeList.success) {
        workFlowStore.setCurrentFlow('flowChildData')
        workFlowStore.setDefaultConfig(process.info)
        workFlowStore.setFlowMainData(nodeList.info)
        appStore.setStatusInfo(workFlowStore.getFlowName)
      }
    })
    .then(() => {
      setProcessInfo(processId)
    })
    .finally(() => {
      joinProcessLoading.value = false
    })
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
.flow-editor-node-container {
  position: relative;

  .join-process-node {
    position: absolute;
    top: 8px;
    left: 4px;
    display: flex;
  }

  .card-hover-btns {
    display: none;
  }

  &:hover .card-hover-btns {
    position: absolute;
    bottom: -12px;
    left: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 8px;
    background-color: #fff;
    border-radius: 5px;
    box-shadow: 0 0 4px 0 rgb(0 0 0 / 30%);
    transform: translateX(-50%);

    .el-button {
      width: 18px;
      height: 18px;
      padding: 4px;

      &:hover {
        background-color: #ebebeb;
      }
    }
  }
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
  border-radius: 8px;
  box-shadow: 0 4px 16px 0 rgb(0 0 0 / 7.5%);

  .el-button {
    width: 74px;
    height: 42px;
    padding: 0;
    margin: 0;
    border: none;

    .btn-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-around;
      height: 42px;

      .svg-icon {
        font-size: 16px;
      }
    }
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
  background-color: #fff !important;
}

.start {
  color: #333;
  background-color: #ced9eb !important;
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
  background-color: #f0b323 !important;
}

.reject {
  color: #fff;
  background-color: #b33f2e !important;
}

.join {
  color: #006755;
  background-color: #b0e2be !important;
}

.no_access {
  color: #333;
  background-color: #ccc !important;
}

:deep(.el-dialog__body) {
  display: flex;
  align-items: center;
  height: 60px !important;
  font-size: 14px;
  font-weight: 600;
}
</style>
