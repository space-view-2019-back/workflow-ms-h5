<template>
  <div class="flow-container">
    <!-- 1.流程图 -->
    <div class="root-node-wrap">
      <div class="flow-editor-node branch">
        <div class="nodes">
          <div class="larkflow-path-startnode">
            <div class="larkflow-path-startnode-text">开始</div>
            <div class="larkflow-path-startnode-bottom-line">
              <div class="larkflow-path-startnode-bottom-line-btn">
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
            </div>
          </div>
          <flow-editor-node
            v-for="item in flowMainData"
            :data="item"
            :key="item.stepId"
          ></flow-editor-node>
          <div class="larkflow-path-endnode">结束</div>
        </div>
      </div>
    </div>
  </div>
  <CornerButton class="corner-button" @click="handleBack" />’
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import FlowEditorNode from './FlowEditorNode.vue';
import CornerButton from '@/components/CornerButton/index.vue';
import { createCard, createGroup, createBranch } from '../hooks';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { cloneDeep } from 'lodash';
import { CirclePlus } from '@element-plus/icons-vue';
import SvgIcon from '@/components/SvgIcon/index.vue';
import EvenBus from '@/utils/eventbus';
import { NodeTypeEnum } from '../types';

const workFlowStore = useWorkFlowStore();

const flowMainData = computed(() => workFlowStore.flowMainData);

const emit = defineEmits(['goFlowHome']);

const handleBack = () => {
  emit('goFlowHome');
  workFlowStore.setInitState();
};

/**
 * 添加分支
 */
function addBranch(branch: any) {
  let newBranch = createBranch();
  newBranch.parentId = branch.parentId;
  for (let i = 0; i < flowMainData.value.length; i++) {
    const element = flowMainData.value[i];
    if (element.fakeId === branch.fakeId) {
      flowMainData.value.splice(i + 1, 0, newBranch);
      break;
    }
  }
}

/**
 * 添加同级分支
 */
function addSiblingBranch(branch: any) {
  let newGroup = createGroup();
  newGroup.parentId = branch.fakeId;
  branch.children.push(newGroup);
}

/**
 * 删除分支
 */
function delBranch(group: any) {
  for (let i = 0; i < flowMainData.value.length; i++) {
    let element = flowMainData.value[i];
    if (element.fakeId === group.parentId) {
      if (element.children.length < 3) {
        /* 如果当前分支只有2个group,则清除节点 */
        flowMainData.value.splice(i, 1);
      } else {
        /* 如果当前分支只有3个及以上group,则清除当前group */
        for (let j = 0; j < element.children.length; j++) {
          const e = element.children[j];
          if (e.fakeId === group.fakeId) {
            element.children.splice(j, 1);
          }
        }
      }
    }
  }
}

/**
 * 添加操作
 */
function addCard(card: any) {
  const newIns = createCard(card.subType);
  newIns.parentId = card.propsData.parentId;
  let tree = flowMainData.value;
  addCardAction(tree, card.propsData, newIns);
}
function addCardAction(tree: any[], item: any, newIns: any) {
  let size = tree.length;
  for (let i = 0; i < size; i++) {
    let element = tree[i];
    if (element.fakeId === item.fakeId) {
      if (item.type === 'card' || item.type === 'branch') {
        /* 如果是操作下加操作 */
        tree.splice(i + 1, 0, newIns);
      } else if (item.type === 'group') {
        /* 如果是条件下加操作 */
        element.children.unshift(newIns);
      }
      break;
    } else if (element.children.length) {
      addCardAction(element.children, item, newIns);
    }
  }
}

/**
 * 删除操作
 */
function delCard(item: any) {
  let tree = flowMainData.value;
  delInstructionAction(tree, item);
}
function delInstructionAction(tree: any[], item: any) {
  let size = tree.length;
  for (let i = 0; i < size; i++) {
    let element = tree[i];
    if (element.fakeId === item.fakeId) {
      tree.splice(i, 1);
      break;
    } else if (element.children.length) {
      delInstructionAction(element.children, item);
    }
  }
}

const addBranchOrCard = (type: NodeTypeEnum) => {
  let newFlowMainData = cloneDeep(flowMainData.value);
  if (type === NodeTypeEnum.BRANCH) {
    newFlowMainData.unshift(createBranch());
  } else {
    newFlowMainData.unshift(createCard(type));
  }
  workFlowStore.setFlowMainData(newFlowMainData);
  workFlowStore.computedTime();
};

onMounted(() => {
  EvenBus.$on('addSiblingBranch', (branch: any) => {
    addSiblingBranch(branch);
    workFlowStore.computedTime();
  });
  EvenBus.$on('addBranch', (branch: any) => {
    addBranch(branch);
    workFlowStore.computedTime();
  });
  EvenBus.$on('delBranch', (branch: any) => {
    delBranch(branch);
    workFlowStore.computedTime();
  });
  EvenBus.$on('addCard', (branch: any) => {
    addCard(branch);
    workFlowStore.computedTime();
  });
  EvenBus.$on('delCard', (branch: any) => {
    delCard(branch);
    workFlowStore.computedTime();
  });
});
onUnmounted(() => {
  EvenBus.$off('addSiblingBranch');
  EvenBus.$off('addBranch');
  EvenBus.$off('delBranch');
  EvenBus.$off('addCard');
  EvenBus.$off('delCard');
});
</script>

<style lang="scss">
.flow-container {
  /* 重置和保存 */
  .flow-btns {
    position: fixed;
    left: 230px;
    z-index: 999;
  }
  /* 返回到模板页面 */
  .corner-button {
    position: fixed;
    right: 15px;
    bottom: 10px;
    z-index: 999;
  }

  .root-node-wrap {
    display: flex;
    padding-top: 30px;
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
        min-height: 100%;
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
            width: 100px;
            box-sizing: border-box;
            height: 37px;
            line-height: 35px;
            text-align: center;
            border-radius: 4px;
            border: solid 1px #8f959e;
            color: #666;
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
          width: 100px;
          box-sizing: border-box;
          height: 37px;
          line-height: 35px;
          text-align: center;
          border-radius: 4px;
          border: solid 1px #8f959e;
          color: #666;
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

              .larkflow-card-content{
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
.corner-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
}
</style>

<style lang="scss" scoped>
:deep(.el-switch) {
  position: absolute;
  top: 0;
}
</style>
