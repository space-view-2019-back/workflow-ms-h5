<template>
  <div class="flow-container">
    <!-- 1.流程图 -->
    <div class="root-node-wrap">
      <div class="flow-editor-node branch">
        <div class="nodes">
          <div class="larkflow-path-startnode">
            <div class="larkflow-path-startnode-text">
              <span>开始</span>
              <span> {{ getScheduledStartTime }}</span>
            </div>
            <div class="larkflow-path-startnode-bottom-line">
              <div class="larkflow-path-startnode-bottom-line-btn">
                <el-icon
                  class="add-node-btn bottom-btn"
                  v-if="user.isSYS_MANAGE"
                >
                  <CirclePlus />
                  <div class="expand-bottom-btn"></div>
                  <div class="bottom-btn-hover">
                    <div
                      @click="addBranchOrCard(NodeOperateTypeEnum.TECHNOLOGY)"
                    >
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
            </div>
          </div>
          <flow-editor-node
            v-for="item in flowMainData"
            :data="item"
            :key="item.stepId"
          ></flow-editor-node>
          <div class="larkflow-path-endnode">
            <span>结束</span>
            <span> {{ getScheduledEndTime }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { removeBranch } from '@/api/process'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import dateUtil from '@/utils/dateUtil'
import EvenBus from '@/utils/eventbus'
import { CirclePlus } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash'
import { computed, onMounted, onUnmounted } from 'vue'

import {
  Branch,
  Card,
  Group,
  createBranch,
  createBranchByCard,
  createCard,
  createGroup,
} from '../hooks'
import { useNode } from '../hooks/useNode'
import { useProcess } from '../hooks/useProcess'
import { GroupTypeEnum, NodeOperateTypeEnum, NodeTypeEnum } from '../types'
import FlowEditorNode from './FlowEditorNode.vue'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()

const flowMainData = computed(() => workFlowStore.flowMainData)

const { removeNodeById, saveNode, updateNodeList } = useNode()
const { updateFlowTime, updateBranchUpdateTime, updateAllNodeUpdateTime } =
  useProcess()

const getScheduledStartTime = computed(() => {
  let time = flowMainData.value[0]?.scheduledStartTime
  if (time) {
    return dateUtil.format(new Date(time), 'yyyy-MM-dd HH:mm')
  } else {
    return ''
  }
})
const getScheduledEndTime = computed(() => {
  let time = flowMainData.value[flowMainData.value.length - 1]?.scheduledEndTime
  if (time) {
    return dateUtil.format(new Date(time), 'yyyy-MM-dd HH:mm')
  } else {
    return ''
  }
})

/**
 * 添加分支(非根节点), 时间需要更新，节点状态选择默认
 */
async function addBranch(preNode: Card | Branch) {
  let newBranch = createBranch()
  newBranch.preNodeId = preNode.id
  const { success, info } = await saveNode(newBranch)
  if (!success) return
  updateParentIdAndPreNodeId(newBranch, info)
  for (let i = 0; i < flowMainData.value.length; i++) {
    const element = flowMainData.value[i]
    if (element.id === preNode.id) {
      flowMainData.value.splice(i + 1, 0, newBranch)
      break
    }
  }
  let backupFlow = cloneDeep(flowMainData.value)
  workFlowStore.computedTime()
  try {
    const { success, info } = await updateNodeList(newBranch, true)
    if (success) {
      updateBranchUpdateTime(newBranch, info)
    } else {
      workFlowStore.setFlowMainData(backupFlow)
    }
  } catch (error) {
    workFlowStore.setFlowMainData(backupFlow)
  }
}

/**
 * 添加同级分支
 */
async function addSiblingBranch(branch: any) {
  let newGroup = createGroup()
  let cloneBranch = cloneDeep(branch)
  newGroup.parentId = branch.id
  newGroup.preNodeId = branch.children[branch.children.length - 1].id
  cloneBranch.children.push(newGroup)
  let { success, info } = await saveNode(newGroup)
  if (!success) return
  branch.children.push(newGroup)
  updateParentIdAndPreNodeId(branch, info)
  /* 重新计算状态分支状态 */
  const backupTree = cloneDeep(workFlowStore.flowMainData)
  // computedBranchStatus(branch)
  workFlowStore.computedTime()
  branch.preNodeId = null
  const { success: success2 } = await updateNodeList(branch, true)
  if (success2) {
    updateBranchUpdateTime(branch, info)
  } else {
    workFlowStore.setFlowMainData(backupTree)
  }
}

/**
 * 删除group或branch
 */
async function delBranch(group: Group) {
  for (let i = 0; i < flowMainData.value.length; i++) {
    let element = flowMainData.value[i]
    if (element.id && element.id === group.parentId) {
      if (element.children.length < 3) {
        /* 如果当前分支只有2个group,则将剩下的一个转成card */
        const branchId = group.parentId
        const otherGroup = element.children.find((e: Card) => e.id !== group.id)
        const saveCardIds = otherGroup.children.map((card: any) => card.id)
        const { success } = await removeBranch({ branchId, saveCardIds })
        if (success) {
          flowMainData.value.splice(i, 1)
          const cards: Card[] = []
          for (let m = 0; m < otherGroup.children.length; m++) {
            const card = otherGroup.children[m]
            card.parentId = null
            cards.push(card)
          }
          flowMainData.value.splice(i, 0, ...cards)
          const cloneFlowMainData = cloneDeep(flowMainData.value)
          workFlowStore.computedTime()
          const { success, info } = await updateNodeList(
            flowMainData.value,
            true
          )
          if (success) {
            updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
            break
          } else {
            workFlowStore.setFlowMainData(cloneFlowMainData)
          }
          break
        }
      } else {
        /* 如果当前分支只有3个及以上group,则清除当前group */
        for (let j = 0; j < element.children.length; j++) {
          const e = element.children[j]
          if (e.id && e.id === group.id) {
            const success = await removeNodeById(group.id!)
            if (success) {
              element.children.splice(j, 1)

              const cloneFlowMainData = cloneDeep(flowMainData.value)
              // computedBranchStatus(element)
              workFlowStore.computedTime()
              const { success, info } = await updateNodeList(
                flowMainData.value,
                true
              )
              if (success) {
                updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
                break
              } else {
                workFlowStore.setFlowMainData(cloneFlowMainData)
              }
              break
            }
          }
        }
      }
    }
  }
}

/**
 * 添加操作（非根节点）
 */
async function addCard(card: { propsData: Card; nodeType: NodeTypeEnum }) {
  const newCard = createCard(card.nodeType)
  newCard.preNodeId = card.propsData.id!
  newCard.parentId = card.propsData.parentId
  const cloneFlowMainData = cloneDeep(flowMainData.value)
  addCardAction(cloneFlowMainData, card.propsData, newCard)
  updateFlowTime(cloneFlowMainData) // 计算开始时间和结束时间
  const { success, info } = await saveNode(newCard)
  const fakeId = newCard.fakeId
  newCard.id = info[fakeId].id
  newCard.updateTime = info[fakeId].updateTime
  if (!success) return
  if (newCard.parentId) {
    // 分支内部加card, 分支的状态需要重新计算，分支的时间需要重新计算，分支需要更新
    // const branch = getBranchByCardParentId(cloneFlowMainData, newCard.parentId)
    // computedBranchStatus(branch)
    // const promise = await updateNodeList(branch)
    // if (promise.success) {
    //   updateBranchUpdateTime(branch, promise.info)
    // }
  } else {
    // 分支外部添加card, 只更新当前节点，其他全部不动
  }
  workFlowStore.setFlowMainData(cloneFlowMainData)
}
/**
 * 把新增的newTarget(可能是分支)插入到target位置的后面
 *
 */
function addCardAction(
  tree: any[],
  target: Card | Branch,
  newTarget: Card | Branch
) {
  let size = tree.length
  for (let i = 0; i < size; i++) {
    let element = tree[i]
    if (element.id === target.id) {
      tree.splice(i + 1, 0, newTarget)
      break
    } else if (element.children.length) {
      addCardAction(element.children, target, newTarget)
    }
  }
}

/**
 * 删除操作
 */
async function delCard(currentCard: any) {
  const success = await removeNodeById(currentCard.id)
  if (!success) return
  let tree = flowMainData.value
  delCardAction(tree, currentCard)
  if (workFlowStore.flowMainData.length === 0) return
  const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData)
  if (currentCard.parentId) {
    /* 分支内部删除，需要重新计算分支状态 */
    // const tempBranch = getBranchByCardParentId(
    //   cloneFlowMainData,
    //   currentCard.parentId
    // )
    // computedBranchStatus(tempBranch)
    const tempFlowMainDate = updateFlowTime(cloneFlowMainData)
    const { success, info } = await updateNodeList(tempFlowMainDate, true)
    if (success) {
      // const branch = getBranchByCardParentId(
      //   flowMainData.value,
      //   currentCard.parentId
      // )
      // computedBranchStatus(branch)
      updateFlowTime(flowMainData.value)
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
    }
  } else {
    const tempFlowMainDate = updateFlowTime(cloneFlowMainData)
    const { success, info } = await updateNodeList(tempFlowMainDate, true)
    if (success) {
      updateFlowTime(flowMainData.value)
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
    }
  }
}

function delCardAction(tree: any[], item: any) {
  let size = tree.length
  for (let i = 0; i < size; i++) {
    let element = tree[i]
    if (element.id === item.id) {
      tree.splice(i, 1)
      break
    } else if (element.children.length) {
      delCardAction(element.children, item)
    }
  }
}

/**
 * 根节点添加分支或操作
 */
const addBranchOrCard = async (type: NodeOperateTypeEnum) => {
  let backupFlowMainData = cloneDeep(flowMainData.value)
  let newFlowMainData = cloneDeep(flowMainData.value)
  let node: Branch | Card
  if (type === NodeOperateTypeEnum.BRANCH) {
    // 根节点添加分支时，遍历计算时间，但是不需要计算状态，按照默认即可
    node = createBranch()
    const { success, info } = await saveNode(node)
    if (!success) return
    updateParentIdAndPreNodeId(node, info)
    newFlowMainData.unshift(node)
  } else {
    // 根节点添加操作时，遍历计算时间，但是不需要计算状态，按照默认即可
    node = createCard(type as unknown as NodeTypeEnum)
    const { success, info } = await saveNode(node)
    if (!success) return
    const fakeId = node.fakeId
    node.id = info[fakeId].id
    node.updateTime = info[fakeId].updateTime
    newFlowMainData.unshift(node)
  }
  workFlowStore.setFlowMainData(newFlowMainData)
  workFlowStore.computedTime()
  const { success, info } = await updateNodeList([node], true)
  if (success && node.groupType === GroupTypeEnum.BRANCH) {
    updateBranchUpdateTime(node, info)
  } else if (
    success &&
    node.groupType === GroupTypeEnum.CARD &&
    info[node.fakeId]
  ) {
    node.updateTime = info[node.fakeId].updateTime
  } else if (!success) {
    workFlowStore.setFlowMainData(backupFlowMainData)
  }
}

/**
 * 新建或添加分支之后，更新parentId和preNodeId
 */
function updateParentIdAndPreNodeId(node: any, info: any) {
  if (info[node.fakeId]) {
    node.id = info[node.fakeId].id
    node.updateTime = info[node.fakeId].updateTime
  }
  for (let i = 0; i < node.children.length; i++) {
    const group = node.children[i]
    if (info[group.fakeId]?.id) {
      group.id = info[group.fakeId].id
      group.updateTime = info[group.fakeId].updateTime
    }
    group.parentId = node.id
    i && (group.preNodeId = node.children[i - 1].id)
    for (let j = 0; j < group.children.length; j++) {
      const card = group.children[j]
      if (info[card.fakeId]?.id) {
        card.id = info[card.fakeId].id
        card.updateTime = info[card.fakeId].updateTime
      }
      card.parentId = group.id
      j && (card.preNodeId = group.children[j - 1].id)
    }
  }
}

/**
 * card 转branch
 */
async function cardToBranch(card: any) {
  let findIndex = flowMainData.value.findIndex(
    (node: any) => node.id === card.id
  )
  const promise = await removeNodeById(card.id)
  if (promise && !promise.success) return
  flowMainData.value.splice(findIndex, 1)
  let newBranch = createBranchByCard(card)
  if (findIndex > 0) {
    const preNode = flowMainData.value[findIndex - 1]
    newBranch.preNodeId = preNode.id
  }
  const { success, info } = await saveNode(newBranch)
  if (!success) return
  updateParentIdAndPreNodeId(newBranch, info)
  flowMainData.value.splice(findIndex, 0, newBranch)
  let backupFlow = cloneDeep(flowMainData.value)
  workFlowStore.computedTime()
  try {
    const { success, info } = await updateNodeList(flowMainData.value, true)
    if (success) {
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info)
    } else {
      workFlowStore.setFlowMainData(backupFlow)
    }
  } catch (error) {
    workFlowStore.setFlowMainData(backupFlow)
  }
}

onMounted(() => {
  EvenBus.$on('addSiblingBranch', (branch: any) => {
    addSiblingBranch(branch)
  })
  EvenBus.$on('addBranch', (branch: any) => {
    addBranch(branch)
  })
  EvenBus.$on('delBranch', (group: any) => {
    delBranch(group)
  })
  EvenBus.$on('addCard', (branch: any) => {
    addCard(branch)
  })
  EvenBus.$on('delCard', (card: any) => {
    delCard(card)
  })
  EvenBus.$on('cardToBranch', (card: any) => {
    cardToBranch(card)
  })
})
onUnmounted(() => {
  document.body.style['cursor'] = 'default'
  EvenBus.$off('addSiblingBranch')
  EvenBus.$off('addBranch')
  EvenBus.$off('delBranch')
  EvenBus.$off('addCard')
  EvenBus.$off('delCard')
  EvenBus.$off('cardToBranch')
})
</script>

<style lang="scss">
.flow-container {
  height: 100%;

  /* 重置和保存 */
  .flow-btns {
    position: fixed;
    left: 230px;
    z-index: 999;
  }

  .root-node-wrap {
    display: flex;
    align-items: center;
    justify-content: center;

    //    min-width: 10000px;
    //    min-height: 6000px;

    // height: 100%;
    .flow-editor-node {
      margin: 0 auto;

      div {
        box-sizing: border-box;
      }

      &.branch {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        padding: 0 20px;

        // min-height: 100%;
      }

      .nodes {
        display: flex;
        flex-direction: column;
        align-items: center;

        .larkflow-path-startnode {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 310px;
          height: 118px;
          margin-top: 20px;
          text-align: center;

          .larkflow-path-startnode-text {
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            min-width: 100px;
            padding: 6px 10px;
            font-size: 14px;
            color: #fff;
            text-align: center;
            background-color: #409eff;
            border-radius: 4px;
          }

          .larkflow-path-startnode-bottom-line {
            position: relative;
            flex: 1;
            width: 2px;
            background-color: #c2c5cc;

            &-btn {
              position: absolute;
              top: 30%;
              z-index: 9;
              display: inline-block;
              width: 40px;
              transform: translateX(-50%);

              .add-node-btn {
                font-size: 27px;
                color: #3370ff;
                cursor: pointer;
                background-color: #fff;
                border-radius: 50%;
              }

              .bottom-btn-hover {
                position: absolute;
                top: -22px;
                left: 34px;
                z-index: 999;
                display: none;
                padding: 10px;
                background-color: #fff;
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
                  top: 28px;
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
            }
          }
        }

        .larkflow-path-endnode {
          position: relative;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 100px;
          padding: 6px 10px;
          font-size: 14px;
          color: #fff;
          text-align: center;
          background-color: #409eff;
          border-radius: 4px;
        }
      }

      .flow-editor-node {
        margin: 0 auto;

        .add-node-btn {
          font-size: 27px;
          color: #3370ff;
          cursor: pointer;
          background-color: #fff;
          border-radius: 50%;
        }

        .bottom-line-mask,
        .top-line-mask {
          position: absolute;
          display: block;
          width: 50%;
          height: 4px;
          background-color: #fff;
        }

        &.approval {
          position: relative;
          width: 280px;
          height: 188px;

          .flow-editor-node-container {
            position: absolute;
            top: 0;
            left: 50%;
            z-index: 2;
            width: 260px;

            // height: 158px;
            transform: translateX(-50%);

            // border: 1px solid #111;
            .larkflow-steps-rectangle-card {
              position: relative;
              width: 260px;
              height: 100px;
              padding: 2px 6px;
              cursor: pointer;
              background-color: #fff;
              border: 1px solid #aaa;
              border-radius: 4px;
              transition: all 0.3s;
            }

            .larkflow-steps-ellipse-card {
              position: relative;
              width: 260px;
              height: 115px;
              padding: 16px;
              padding-top: 22px;

              // overflow: auto;
              cursor: pointer;
              background-color: #fff;
              border: 1px solid #aaa;
              border-radius: 50%;
              transition: all 0.3s;
            }

            .larkflow-steps-circular-card {
              position: relative;
              left: 50%;
              width: 120px;
              height: 120px;
              padding: 16px;
              padding-top: 22px;
              cursor: pointer;
              background-color: #2a82e4;
              border: 1px solid #aaa;
              border-radius: 50%;
              transition: all 0.3s;
              transform: translateX(-50%);

              .larkflow-card-content {
                text-align: center;
              }
            }
          }

          .bottom-v-line {
            position: absolute;
            bottom: 0;
            left: 50%;
            width: 2px;
            height: 218px;
            background-color: #c2c5cc;
            transform: translateX(-50%);
          }

          .add-node-btn {
            position: absolute;
            bottom: 30px;
            left: 50%;
            z-index: 9;
            transform: translateX(-50%);
          }
        }

        &.route {
          display: flex;
          flex-direction: column;

          > .branches {
            display: flex;
            justify-content: center;
          }

          > .top-h-line {
            height: 2px;
            margin-top: 13px;
            margin-bottom: -15px;
            background-color: #c2c5cc;
          }

          > .bottom-h-line {
            height: 2px;
            background-color: #c2c5cc;
          }

          > .bottom-v-line {
            align-self: center;
            width: 2px;
            height: 60px;
            background-color: #c2c5cc;
          }

          .add-branch {
            z-index: 1;
            align-self: center;
            margin-bottom: 16px;
          }

          > .add-node-btn {
            align-self: center;
            margin-top: -43px;
            margin-bottom: 15px;
          }

          .flow-editor-node.branch:first-child > .top-line-mask {
            top: -32px;
            left: 0;
          }

          .flow-editor-node.branch:last-child > .top-line-mask {
            top: -32px;
            right: 0;
          }

          .flow-editor-node.branch:first-child > .bottom-line-mask {
            bottom: -3px;
            left: -1px;
          }

          .flow-editor-node.branch:last-child > .bottom-line-mask {
            right: -1px;
            bottom: -3px;
          }

          .flow-editor-node.branch > .bottom-v-line {
            display: block;
            flex-grow: 1;
            width: 2px;
            background-color: #c2c5cc;
          }
        }

        &.condition {
          position: relative;
          width: 310px;
          height: 170px;

          .flow-editor-node-container {
            position: absolute;
            top: 0;
            left: 0;
            z-index: 2;
            width: 310px;
            background: #fff;

            .node-condition {
              position: relative;
              width: 310px;
              height: 100px;

              .larkflow-filter-container {
                box-sizing: border-box;
                padding: 20px 34px 20px 16px;
                cursor: pointer;
                background-color: #fff;
                border: 1px solid transparent;
                border-radius: 8px;
                box-shadow: 0 4px 16px 0 rgb(31 35 41 / 10%);
                transition: border-color 0.3s;
              }

              .node-condition-con {
                height: 60px;
                overflow: hidden;
                font-size: 14px;
                line-height: 20px;
                color: #1f2329;
              }

              .filter-close {
                position: absolute;
                top: 16px;
                right: 16px;
                width: 14px;
                height: 14px;
                font-size: 18px;
                line-height: 13px;
                color: #646a73;
                cursor: pointer;
                transition: 0.3s opacity;
              }

              .node-condition-con-empty {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;

                .node-condition-con-empty-btn {
                  margin-top: 8px;
                }
              }
            }
          }

          .bottom-v-line {
            position: absolute;
            bottom: 0;
            left: 154px;
            width: 2px;
            height: 160px;
            background-color: #c2c5cc;
          }

          .add-node-btn {
            position: absolute;
            bottom: 17px;
            left: 141px;
          }
        }

        &.branch {
          & > .top-v-line {
            position: absolute;
            top: -31px;
            left: calc(50% - 1px);
            display: block;
            width: 2px;
            height: 31px;
            background-color: #c2c5cc;
          }

          :first-child > .bottom-line-mask {
            bottom: -2px;
            left: -1px;
          }

          :first-child > .top-line-mask {
            top: -32px;
            left: 0;
          }
        }
      }

      .flow-editor-node-container {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 200px;
        border-radius: 8px;

        .guanbi {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 14px;
          height: 14px;
          font-size: 13px;
          line-height: 13px;
          color: #fff;
          cursor: pointer;
          transition: 0.3s opacity;

          .el-icon-close {
            font-size: 18px;
          }
        }
      }
    }
  }
}
</style>

<style lang="scss" scoped>
:deep(.el-switch) {
  position: absolute;
  top: 0;
}
</style>
