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
                  ><CirclePlus />
                  <div class="expand-bottom-btn"></div>
                  <div class="bottom-btn-hover">
                    <div
                      @click="addBranchOrCard(NodeOperateTypeEnum.TECHNOLOGY)"
                    >
                      <svg-icon icon-class="operate" />
                      <span>技术节点</span>
                    </div>
                    <div @click="addBranchOrCard(NodeOperateTypeEnum.QUALITY)">
                      <svg-icon icon-class="operate" />
                      <span>质量节点</span>
                    </div>
                    <div @click="addBranchOrCard(NodeOperateTypeEnum.MILEPOST)">
                      <svg-icon icon-class="operate" />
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
import { computed, onMounted, onUnmounted, ref } from 'vue';
import FlowEditorNode from './FlowEditorNode.vue';
import {
  createCard,
  createGroup,
  createBranch,
  createBranchByCard
} from '../hooks';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { cloneDeep } from 'lodash';
import { CirclePlus } from '@element-plus/icons-vue';
import SvgIcon from '@/components/SvgIcon/index.vue';
import EvenBus from '@/utils/eventbus';
import { GroupTypeEnum, NodeOperateTypeEnum, NodeTypeEnum } from '../types';
import { useNode, useNodeUtil } from '../hooks/useNode';
import { useUserStore } from '@/store/modules/user';
import { useProcess } from '../hooks/useProcess';
import dateUtil from '@/utils/dateUtil';
import { removeBranch } from '@/api/process';

const workFlowStore = useWorkFlowStore();
const user = useUserStore();

const flowMainData = computed(() => workFlowStore.flowMainData);

const { removeNodeById, saveNode, updateNodeList } = useNode();
const { getBranchByCardParentId, computedBranchStatus } = useNodeUtil();
const { updateFlowTime, updateBranchUpdateTime, updateAllNodeUpdateTime } =
  useProcess();

const getScheduledStartTime = computed(() => {
  let time = flowMainData.value[0]?.scheduledStartTime;
  if (time) {
    return dateUtil.format(new Date(time), 'yyyy-MM-dd HH:mm');
  }
});
const getScheduledEndTime = computed(() => {
  let time =
    flowMainData.value[flowMainData.value.length - 1]?.scheduledEndTime;
  if (time) {
    return dateUtil.format(new Date(time), 'yyyy-MM-dd HH:mm');
  }
});

/**
 * 添加分支(非根节点), 时间需要更新，节点状态选择默认
 */
async function addBranch(preNode: any) {
  let newBranch = createBranch();
  newBranch.preNodeId = preNode.id;
  const { success, info } = await saveNode(newBranch);
  if (!success) return;
  updateParentIdAndPreNodeId(newBranch, info);
  for (let i = 0; i < flowMainData.value.length; i++) {
    const element = flowMainData.value[i];
    if (element.id === preNode.id) {
      flowMainData.value.splice(i + 1, 0, newBranch);
      break;
    }
  }
  let backupFlow = cloneDeep(flowMainData.value);
  workFlowStore.computedTime();
  try {
    const { success, info } = await updateNodeList(newBranch);
    if (success) {
      updateBranchUpdateTime(newBranch, info);
    } else {
      workFlowStore.setFlowMainData(backupFlow);
    }
  } catch (error) {
    workFlowStore.setFlowMainData(backupFlow);
  }
}

/**
 * 添加同级分支
 */
async function addSiblingBranch(branch: any) {
  let newGroup = createGroup();
  let cloneBranch = cloneDeep(branch);
  newGroup.parentId = branch.id;
  newGroup.preNodeId = branch.children[branch.children.length - 1].id;
  cloneBranch.children.push(newGroup);
  const { success, info } = await saveNode(newGroup);
  if (!success) return;
  branch.children.push(newGroup);
  updateParentIdAndPreNodeId(branch, info);
  /* 重新计算状态分支状态 */
  const backupTree = cloneDeep(workFlowStore.flowMainData);
  computedBranchStatus(branch);
  workFlowStore.computedTime();
  branch.preNodeId = null;
  const res = await updateNodeList(branch);
  if (success) {
    updateBranchUpdateTime(branch, info);
  } else {
    workFlowStore.setFlowMainData(backupTree);
  }
}

/**
 * 删除group或branch
 */
async function delBranch(group: any) {
  for (let i = 0; i < flowMainData.value.length; i++) {
    let element = flowMainData.value[i];
    if (element.id && element.id === group.parentId) {
      if (element.children.length < 3) {
        /* 如果当前分支只有2个group,则将剩下的一个转成card */
        const branchId = group.parentId;
        const otherGroup = element.children.find((e: any) => e.id !== group.id);
        const saveCardIds = otherGroup.children.map((card: any) => card.id);
        const { success } = await removeBranch({ branchId, saveCardIds });
        if (success) {
          flowMainData.value.splice(i, 1);
          const cards = [];
          for (let m = 0; m < otherGroup.children.length; m++) {
            const card = otherGroup.children[m];
            card.parentId = null;
            cards.push(card);
          }
          flowMainData.value.splice(i, 0, ...cards);
          const cloneFlowMainData = cloneDeep(flowMainData.value);
          workFlowStore.computedTime();
          const { success, info } = await updateNodeList(flowMainData.value);
          if (success) {
            updateAllNodeUpdateTime(workFlowStore.flowMainData, info);
            break;
          } else {
            workFlowStore.setFlowMainData(cloneFlowMainData);
          }
          break;
        }
      } else {
        /* 如果当前分支只有3个及以上group,则清除当前group */
        for (let j = 0; j < element.children.length; j++) {
          const e = element.children[j];
          if (e.id && e.id === group.id) {
            const success = await removeNodeById(group.id);
            if (success) {
              element.children.splice(j, 1);

              const cloneFlowMainData = cloneDeep(flowMainData.value);
              computedBranchStatus(element);
              workFlowStore.computedTime();
              const { success, info } = await updateNodeList(
                flowMainData.value
              );
              if (success) {
                updateAllNodeUpdateTime(workFlowStore.flowMainData, info);
                break;
              } else {
                workFlowStore.setFlowMainData(cloneFlowMainData);
              }
              break;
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
async function addCard(card: any) {
  const newCard = createCard(card.nodeType);
  newCard.preNodeId = card.propsData.id;
  newCard.parentId = card.propsData.parentId;
  const { success, info } = await saveNode(newCard);
  if (!success) return;
  const fakeId = newCard.fakeId;
  newCard.id = info[fakeId].id;
  newCard.updateTime = info[fakeId].updateTime;
  let tree = flowMainData.value;
  const backupTree = cloneDeep(tree);
  addCardAction(tree, card.propsData, newCard);
  if (newCard.parentId) {
    // 分支内部加card, 分支的状态需要重新计算，时间需要重新计算，分支需要更新
    const branch = getBranchByCardParentId(
      flowMainData.value,
      newCard.parentId
    );
    computedBranchStatus(branch);
    workFlowStore.computedTime();
    const { success, info } = await updateNodeList(branch);
    if (success) {
      updateBranchUpdateTime(branch, info);
    } else {
      workFlowStore.setFlowMainData(backupTree);
    }
  } else {
    // 分支外部添加card, 不需要更新状态，需要更新时间，只更新当前节点
    workFlowStore.computedTime();
    const { success, info } = await updateNodeList(newCard);
    if (success && info[newCard.fakeId]) {
      newCard.updateTime = info[newCard.fakeId].updateTime;
    } else {
      workFlowStore.setFlowMainData(backupTree);
    }
  }
}
function addCardAction(tree: any[], item: any, newIns: any) {
  let size = tree.length;
  for (let i = 0; i < size; i++) {
    let element = tree[i];
    if (element.id === item.id) {
      tree.splice(i + 1, 0, newIns);
      break;
    } else if (element.children.length) {
      addCardAction(element.children, item, newIns);
    }
  }
}

/**
 * 删除操作
 */
async function delCard(currentCard: any) {
  const success = await removeNodeById(currentCard.id);
  if (!success) return;
  let tree = flowMainData.value;
  delCardAction(tree, currentCard);
  if (workFlowStore.flowMainData.length === 0) return;
  const cloneFlowMainData = cloneDeep(workFlowStore.flowMainData);
  if (currentCard.parentId) {
    /* 分支内部删除，需要重新计算分支状态 */
    const tempBranch = getBranchByCardParentId(
      cloneFlowMainData,
      currentCard.parentId
    );
    computedBranchStatus(tempBranch);
    const tempFlowMainDate = updateFlowTime(cloneFlowMainData);
    const { success, info } = await updateNodeList(tempFlowMainDate);
    if (success) {
      const branch = getBranchByCardParentId(
        flowMainData.value,
        currentCard.parentId
      );
      computedBranchStatus(branch);
      updateFlowTime(flowMainData.value);
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info);
    }
  } else {
    const tempFlowMainDate = updateFlowTime(cloneFlowMainData);
    const { success, info } = await updateNodeList(tempFlowMainDate);
    if (success) {
      updateFlowTime(flowMainData.value);
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info);
    }
  }
}
function delCardAction(tree: any[], item: any) {
  let size = tree.length;
  for (let i = 0; i < size; i++) {
    let element = tree[i];
    if (element.id === item.id) {
      tree.splice(i, 1);
      break;
    } else if (element.children.length) {
      delCardAction(element.children, item);
    }
  }
}

/**
 * 根节点添加分支或操作
 */
const addBranchOrCard = async (type: NodeOperateTypeEnum) => {
  let backupFlowMainData = cloneDeep(flowMainData.value);
  let newFlowMainData = cloneDeep(flowMainData.value);
  let node = null;
  if (type === NodeOperateTypeEnum.BRANCH) {
    // 根节点添加分支时，遍历计算时间，但是不需要计算状态，按照默认即可
    node = createBranch();
    const { success, info } = await saveNode(node);
    if (!success) return;
    updateParentIdAndPreNodeId(node, info);
    newFlowMainData.unshift(node);
  } else {
    // 根节点添加操作时，遍历计算时间，但是不需要计算状态，按照默认即可
    node = createCard(type as unknown as NodeTypeEnum);
    const { success, info } = await saveNode(node);
    if (!success) return;
    const fakeId = node.fakeId;
    node.id = info[fakeId].id;
    node.updateTime = info[fakeId].updateTime;
    newFlowMainData.unshift(node);
  }
  workFlowStore.setFlowMainData(newFlowMainData);
  workFlowStore.computedTime();
  const { success, info } = await updateNodeList([node]);
  if (success && node.groupType === GroupTypeEnum.BRANCH) {
    updateBranchUpdateTime(node, info);
  } else if (
    success &&
    node.groupType === GroupTypeEnum.CARD &&
    info[node.fakeId]
  ) {
    node.updateTime = info[node.fakeId].updateTime;
  } else if (!success) {
    workFlowStore.setFlowMainData(backupFlowMainData);
  }
};

/**
 * 新建或添加分支之后，更新parentId和preNodeId
 */
function updateParentIdAndPreNodeId(node: any, info: any) {
  if (info[node.fakeId]) {
    node.id = info[node.fakeId].id;
    node.updateTime = info[node.fakeId].updateTime;
  }
  for (let i = 0; i < node.children.length; i++) {
    const group = node.children[i];
    if (info[group.fakeId]?.id) {
      group.id = info[group.fakeId].id;
      group.updateTime = info[group.fakeId].updateTime;
    }
    group.parentId = node.id;
    i && (group.preNodeId = node.children[i - 1].id);
    for (let j = 0; j < group.children.length; j++) {
      const card = group.children[j];
      if (info[card.fakeId]?.id) {
        card.id = info[card.fakeId].id;
        card.updateTime = info[card.fakeId].updateTime;
      }
      card.parentId = group.id;
      j && (card.preNodeId = group.children[j - 1].id);
    }
  }
}

/**
 * card 转branch
 */
async function cardToBranch(card: any) {
  let findIndex = flowMainData.value.findIndex(
    (node: any) => node.id === card.id
  );
  const promise = await removeNodeById(card.id);
  if (promise && !promise.success) return;
  flowMainData.value.splice(findIndex, 1);
  let newBranch = createBranchByCard(card);
  if (findIndex > 0) {
    const preNode = flowMainData.value[findIndex - 1];
    newBranch.preNodeId = preNode.id;
  }
  const { success, info } = await saveNode(newBranch);
  if (!success) return;
  updateParentIdAndPreNodeId(newBranch, info);
  flowMainData.value.splice(findIndex, 0, newBranch);
  let backupFlow = cloneDeep(flowMainData.value);
  workFlowStore.computedTime();
  try {
    const { success, info } = await updateNodeList(flowMainData.value);
    if (success) {
      updateAllNodeUpdateTime(workFlowStore.flowMainData, info);
    } else {
      workFlowStore.setFlowMainData(backupFlow);
    }
  } catch (error) {
    workFlowStore.setFlowMainData(backupFlow);
  }
}

onMounted(() => {
  EvenBus.$on('addSiblingBranch', (branch: any) => {
    addSiblingBranch(branch);
  });
  EvenBus.$on('addBranch', (branch: any) => {
    addBranch(branch);
  });
  EvenBus.$on('delBranch', (group: any) => {
    delBranch(group);
  });
  EvenBus.$on('addCard', (branch: any) => {
    addCard(branch);
  });
  EvenBus.$on('delCard', (card: any) => {
    delCard(card);
  });
  EvenBus.$on('cardToBranch', (card: any) => {
    cardToBranch(card);
  });
});
onUnmounted(() => {
  document.body.style['cursor'] = 'default';
  EvenBus.$off('addSiblingBranch');
  EvenBus.$off('addBranch');
  EvenBus.$off('delBranch');
  EvenBus.$off('addCard');
  EvenBus.$off('delCard');
  EvenBus.$off('cardToBranch');
});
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
    min-width: 10000px;
    min-height: 6000px;
    display: flex;
    align-items: center;
    justify-content: center;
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
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: 20px;
          height: 118px;
          width: 310px;
          position: relative;
          text-align: center;
          .larkflow-path-startnode-text {
            display: flex;
            flex-direction: column;
            align-items: center;
            min-width: 100px;
            padding: 6px 10px;
            box-sizing: border-box;
            text-align: center;
            border-radius: 4px;
            background-color: #409eff;
            color: #fff;
            font-size: 14px;
          }
          .larkflow-path-startnode-bottom-line {
            position: relative;
            flex: 1;
            width: 2px;
            background-color: #c2c5cc;
            &-btn {
              display: inline-block;
              position: absolute;
              width: 40px;
              top: 30%;
              transform: translateX(-50%);
              z-index: 9;
              .add-node-btn {
                font-size: 27px;
                color: #3370ff;
                border-radius: 50%;
                background-color: #fff;
                cursor: pointer;
              }
              .bottom-btn-hover {
                background-color: #fff;
                display: none;
                position: absolute;
                padding: 10px;
                left: 34px;
                top: -22px;
                border-radius: 8px;
                z-index: 999;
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
                  top: 28px;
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
            }
          }
        }
        .larkflow-path-endnode {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 100px;
          padding: 6px 10px;
          box-sizing: border-box;
          text-align: center;
          border-radius: 4px;
          background-color: #409eff;
          color: #fff;
          font-size: 14px;
          position: relative;
        }
      }

      .flow-editor-node {
        margin: 0 auto;

        .add-node-btn {
          font-size: 27px;
          color: #3370ff;
          border-radius: 50%;
          background-color: #fff;
          cursor: pointer;
        }

        .bottom-line-mask,
        .top-line-mask {
          display: block;
          position: absolute;
          width: 50%;
          height: 4px;
          background-color: #f5f6f7;
        }

        &.approval {
          height: 188px;
          width: 280px;
          position: relative;
          .flow-editor-node-container {
            position: absolute;
            top: 0;
            left: 50%;
            width: 260px;
            // height: 158px;
            transform: translateX(-50%);
            z-index: 2;
            // border: 1px solid #111;
            .larkflow-steps-rectangle-card {
              width: 260px;
              height: 100px;
              border-radius: 4px;
              background-color: #ffffff;
              padding: 2px 6px;
              position: relative;
              border: 1px solid #aaa;
              transition: all 0.3s;
              cursor: pointer;
            }
            .larkflow-steps-ellipse-card {
              width: 260px;
              height: 115px;
              border-radius: 50%;
              background-color: #ffffff;
              padding: 16px;
              padding-top: 22px;
              position: relative;
              border: 1px solid #aaa;
              transition: all 0.3s;
              // overflow: auto;
              cursor: pointer;
            }
            .larkflow-steps-circular-card {
              position: relative;
              left: 50%;
              transform: translateX(-50%);
              width: 120px;
              height: 120px;
              border-radius: 50%;
              background-color: #2a82e4;
              padding: 16px;
              padding-top: 22px;
              border: 1px solid #aaa;
              transition: all 0.3s;
              cursor: pointer;

              .larkflow-card-content {
                text-align: center;
              }
            }
          }

          .bottom-v-line {
            height: 218px;
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 2px;
            background-color: #c2c5cc;
          }

          .add-node-btn {
            position: absolute;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 9;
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
            background-color: #c2c5cc;
            margin-top: 13px;
            margin-bottom: -15px;
          }

          > .bottom-h-line {
            height: 2px;
            background-color: #c2c5cc;
          }

          > .bottom-v-line {
            height: 60px;
            width: 2px;
            background-color: #c2c5cc;
            align-self: center;
          }

          .add-branch {
            align-self: center;
            margin-bottom: 16px;
            z-index: 1;
          }

          > .add-node-btn {
            margin-top: -43px;
            margin-bottom: 15px;
            align-self: center;
          }

          .flow-editor-node.branch:first-child > .top-line-mask {
            top: -31px;
            left: 0;
          }

          .flow-editor-node.branch:last-child > .top-line-mask {
            top: -31px;
            right: 0;
          }

          .flow-editor-node.branch:first-child > .bottom-line-mask {
            bottom: -2px;
            left: 0;
          }

          .flow-editor-node.branch:last-child > .bottom-line-mask {
            bottom: -2px;
            right: 0;
          }

          .flow-editor-node.branch > .bottom-v-line {
            display: block;
            width: 2px;
            background-color: #c2c5cc;
            flex-grow: 1;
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
            width: 310px;
            z-index: 2;

            background: #fff;

            .node-condition {
              width: 310px;
              height: 100px;
              position: relative;

              .larkflow-filter-container {
                box-sizing: border-box;
                padding: 20px 34px 20px 16px;
                border-radius: 8px;
                border: 1px solid transparent;
                box-shadow: 0 4px 16px 0 rgba(31, 35, 41, 0.1);
                background-color: #ffffff;
                cursor: pointer;
                transition: border-color 0.3s;
              }

              .node-condition-con {
                height: 60px;
                font-size: 14px;
                line-height: 20px;
                color: #1f2329;
                overflow: hidden;
              }

              .filter-close {
                width: 14px;
                height: 14px;
                font-size: 18px;
                line-height: 13px;
                cursor: pointer;
                position: absolute;
                right: 16px;
                top: 16px;
                color: #646a73;
                transition: 0.3s opacity;
              }

              .node-condition-con-empty {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                .node-condition-con-empty-btn {
                  margin-top: 8px;
                }
              }
            }
          }

          .bottom-v-line {
            height: 160px;

            position: absolute;
            bottom: 0;
            left: 154px;
            width: 2px;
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
            display: block;
            position: absolute;
            top: -31px;
            left: calc(50% - 1px);
            width: 2px;
            height: 31px;
            background-color: #c2c5cc;
          }

          :first-child > .bottom-line-mask {
            bottom: -2px;
            left: 0;
          }

          :first-child > .top-line-mask {
            top: -31px;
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
          width: 14px;
          height: 14px;
          font-size: 13px;
          line-height: 13px;
          cursor: pointer;
          position: absolute;
          right: 16px;
          top: 16px;
          color: #ffffff;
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
