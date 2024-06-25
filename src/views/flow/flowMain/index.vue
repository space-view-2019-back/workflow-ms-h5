<template>
  <div class="flow-container">
    <!-- 1.流程图 -->
    <div class="root-node-wrap">
      <div class="flow-editor-node branch">
        <div class="nodes list-group">
          <div class="larkflow-path-startnode">
            <div class="larkflow-path-startnode-text">
              <span>开始</span>
              <span> {{ getScheduledStartTime }}</span>
            </div>
            <div class="larkflow-path-startnode-bottom-line">
              <div class="larkflow-path-startnode-bottom-line-btn">
                <el-icon
                  class="add-node-btn bottom-btn"
                  v-if="
                    user.isSYS_MANAGE &&
                    workFlowStore.currentFlow !== 'FlowNodeData'
                  "
                >
                  <Plus />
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
  <!-- 更新流程dialog -->
  <el-dialog
    v-model="updateDialogVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    title="提示"
    width="380"
  >
    <span style="font-size: 14px">当前流程不是最新，请立即刷新后操作</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="updateProcess" type="primary">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { getNodeListApi } from '@/api/node'
import { getProcessTimeApi, removeBranch } from '@/api/process'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import EvenBus from '@/utils/eventbus'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import Sortable from 'sortablejs'
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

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
import { AccessStatusEnum, NodeOperateTypeEnum, NodeTypeEnum } from '../types'
import FlowEditorNode from './FlowEditorNode.vue'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()

const flowMainData = computed(() => {
  if (workFlowStore.currentFlow === 'flowMainData') {
    return workFlowStore.flowMainData
  } else {
    return workFlowStore.flowChildData
  }
})

const { removeNodeById, saveNode } = useNode()
const { computedAccessTime } = useProcess()

const getScheduledStartTime = computed(() => {
  return workFlowStore.getConfig?.startTime.slice(0, -3)
})
const getScheduledEndTime = computed(() => {
  return workFlowStore.getProcessInfo?.processEndTime
})

/**
 * 判断当前流程是否是最新的
 */
async function validProcessIsLatest() {
  const processId = workFlowStore.getConfig.id!
  const oldProcessUpdateTime = workFlowStore.getProcessInfo?.processUpdateTime
  if (!oldProcessUpdateTime) return false
  const {
    success,
    info: { processUpdateTime },
  } = await getProcessTimeApi(processId)
  if (!success) return false
  if (oldProcessUpdateTime !== processUpdateTime) {
    updateDialogVisible.value = true
    return false
  }
  return processUpdateTime
}

/**
 * 添加分支(非根节点), 时间需要更新，节点状态选择默认
 */
async function addBranch(preNode: Card | Branch) {
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const { startTime, endTime } = computedAccessTime(
    workFlowStore.getFlowData,
    preNode.id!
  )
  let newBranch = createBranch(startTime, endTime)
  newBranch.preNodeId = preNode.id
  newBranch.processTime = processUpdateTime

  const { success: success2, info } = await saveNode(newBranch)
  if (!success2) return
  const processInfo = info[newBranch.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.success) {
    workFlowStore.setFlowMainData(promise.info)
    setTimeout(() => {
      nextTick(() => {
        newBranch.children.forEach((group) => {
          group.children.forEach((card) => {
            const id = info[card.fakeId].id
            blinkBorderColor(id)
          })
        })
      })
    }, 0)
  }
}

/**
 * 添加同级分支
 */
async function addSiblingBranch(branch: any) {
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  // 计算时间
  let startTime = ''
  let endTime = ''
  if (branch.accessStatus === AccessStatusEnum.NO_ACCESS) {
    // 如果分支是不接入
    const flow = workFlowStore.getFlowData
    const findIndex = flow.findIndex((e: Card | Branch) => e.id === branch.id)
    const preTargetId = findIndex > 0 ? flow[findIndex - 1].id : null
    const times = computedAccessTime(flow, preTargetId)
    startTime = times.startTime
    endTime = times.endTime
  } else {
    // 如果分支是接入的
    startTime = branch.scheduledStartTime
    endTime = branch.scheduledLastEndTime
  }

  let newGroup: Group = createGroup(null, startTime, endTime)
  newGroup.parentId = branch.id
  newGroup.preNodeId = branch.children[branch.children.length - 1].id
  newGroup.processTime = processUpdateTime
  let { success, info } = await saveNode(newGroup)
  if (!success) return
  const processInfo = info[newGroup.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.success) {
    workFlowStore.setFlowMainData(promise.info)
    setTimeout(() => {
      nextTick(() => {
        newGroup.children.forEach((card) => {
          const id = info[card.fakeId].id
          blinkBorderColor(id)
        })
      })
    }, 0)
  }
}

/**
 * 删除group或branch
 */
async function delBranch(group: Group) {
  // 判断流程是否是最新的
  const newProcessTime = await validProcessIsLatest()
  if (!newProcessTime) return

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
          const processId = workFlowStore.getConfig.id!
          const promise = await getNodeListApi(processId)
          if (promise.success) {
            ElMessage.success('删除成功')
            workFlowStore.setFlowMainData(promise.info)
            await setProcessInfo(processId)
            setTimeout(() => {
              nextTick(() => {
                saveCardIds.forEach((id: string) => {
                  blinkBorderColor(id)
                })
              })
            }, 0)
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
              ElMessage.success('删除成功')
              const processId = workFlowStore.getConfig.id!
              const promise = await getNodeListApi(processId)
              if (promise.success) {
                workFlowStore.setFlowMainData(promise.info)
                await setProcessInfo(processId)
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
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const { startTime, endTime } = computedAccessTime(
    workFlowStore.getFlowData,
    card.propsData.id!
  )
  console.log(startTime, endTime)
  const newCard = createCard(card.nodeType, startTime, endTime)
  newCard.preNodeId = card.propsData.id!
  newCard.parentId = card.propsData.parentId
  newCard.processTime = processUpdateTime
  const { success: success2, info } = await saveNode(newCard)
  if (!success2) return
  const processInfo = info[newCard.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.success) {
    workFlowStore.setFlowMainData(promise.info)
    const newCardId = info[newCard.fakeId].id
    setTimeout(() => {
      nextTick(() => {
        blinkBorderColor(newCardId)
      })
    }, 0)
  }
}

function blinkBorderColor(id: string) {
  let element = document.getElementById(id)
  if (!element) {
    return
  }
  const color1 = '#05ff00' // 闪烁颜色1
  const color2 = 'blue' // 闪烁颜色2
  let currentColor = color1
  element.style.borderColor = color1

  const interval = 300 // 闪烁间隔时间，单位为毫秒
  const intervalId = setInterval(() => {
    element!.style.borderColor = currentColor
    currentColor = currentColor === color1 ? color2 : color1
  }, interval)
  setTimeout(() => {
    clearInterval(intervalId)
    element!.style.borderColor = '#aaaaaa'
  }, 2000) // 总闪烁时间：2秒
}

/**
 * 删除操作
 */
async function delCard(currentCard: any) {
  // 判断流程是否是最新的
  const newProcessTime = await validProcessIsLatest()
  if (!newProcessTime) return

  const status = await removeNodeById(currentCard.id)
  if (status) {
    ElMessage.success('删除成功')
    const processId = workFlowStore.getConfig.id!
    const promise = await getNodeListApi(processId)
    if (promise.success) {
      workFlowStore.setFlowMainData(promise.info)
      await setProcessInfo(processId)
    }
  }
}

/**
 * 更新流程
 */
const updateDialogVisible = ref(false)
const updateProcess = async () => {
  const processId = workFlowStore.getConfig.id!
  const { success, info } = await getNodeListApi(processId)
  if (success) {
    ElMessage.success('流程已更新到最新')
    updateDialogVisible.value = false
    workFlowStore.setFlowMainData(info)
    await setProcessInfo(processId)
  }
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { success, info } = await getProcessTimeApi(processId)
  if (success) {
    workFlowStore.setProcessInfo(info)
    return info
  }
}

/**
 * 根节点添加分支或操作
 */
const addBranchOrCard = async (type: NodeOperateTypeEnum) => {
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const { startTime, endTime } = computedAccessTime(
    workFlowStore.getFlowData,
    null
  )
  let node: Branch | Card
  if (type === NodeOperateTypeEnum.BRANCH) {
    // 添加分支
    node = createBranch(startTime, endTime)
  } else {
    // 添加操作
    node = createCard(type as unknown as NodeTypeEnum, startTime, endTime)
  }
  node.processTime = processUpdateTime
  const { success: success2, info } = await saveNode(node)
  if (!success2) return
  const processInfo = info[node.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.success) {
    workFlowStore.setFlowMainData(promise.info)
    const newCardId = info[node.fakeId].id
    if (type === NodeOperateTypeEnum.BRANCH) {
      setTimeout(() => {
        nextTick(() => {
          node.children.forEach((group: Group) => {
            group.children.forEach((card) => {
              const id = info[card.fakeId].id
              console.log(id)

              blinkBorderColor(id)
            })
          })
        })
      }, 0)
    } else {
      setTimeout(() => {
        nextTick(() => {
          blinkBorderColor(newCardId)
        })
      }, 0)
    }
  }
}

/**
 * card 转branch
 */
async function cardToBranch(card: Card) {
  let newBranch: Branch
  if (
    card.accessStatus === AccessStatusEnum.NO_ACCESS ||
    card.nodeType === NodeTypeEnum.MILEPOST
  ) {
    ElMessage.error('节点状态为非接入状态，不允许转为分支')
    return
  } else {
    newBranch = createBranchByCard(card)
    // 如果节点状态是非接入状态，不允许修改
    // const preTargetId =
    //   findIndex > 0 ? flowMainData.value[findIndex - 1].id : null
    //   const times = computedAccessTime(flowMainData.value, preTargetId)
    // newBranch = createBranchByCard(card,times)
  }

  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const processId = workFlowStore.getConfig.id!
  let findIndex = flowMainData.value.findIndex(
    (node: Card) => node.id === card.id
  )
  const { success: success1, info: info1 } = await removeNodeById(card.id!)
  if (!success1) return
  const promise = await setProcessInfo(processId)
  if (findIndex > 0) {
    const preNode = flowMainData.value[findIndex - 1]
    newBranch.preNodeId = preNode.id
  }
  newBranch.processTime = promise?.processUpdateTime || info1.processUpdateTime
  const { success, info } = await saveNode(newBranch)
  if (!success) return
  const processInfo = info[newBranch.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('转换成功')
  const { success: success2, info: info2 } = await getNodeListApi(processId)
  if (success2) {
    workFlowStore.setFlowMainData(info2)
    setTimeout(() => {
      nextTick(() => {
        newBranch.children.forEach((group) => {
          group.children.forEach((card) => {
            const id = info[card.fakeId].id
            blinkBorderColor(id)
          })
        })
      })
    }, 0)
  }
}

/**
 * 拖拽节点
 */

const dragCard = () => {
  Sortable.create(document.querySelector('.list-group'), {
    handle: '.list-group-item',
    fallbackOnBody: true,
    animation: 200,
    draggable: '.list-group-item', // 允许拖拽的项目类名
    onEnd: (sortableEvent) => {
      console.log(sortableEvent)
    },
  })

  // Sortable.create(document.querySelector('.nodes'), {
  //   handle: '.flow-editor-node',
  //   fallbackOnBody: true,
  //   animation: 200,
  //   draggable: '.flow-editor-node', // 允许拖拽的项目类名
  //   onEnd: (sortableEvent) => {
  //     console.log(sortableEvent)
  //   },
  // })
}

onMounted(() => {
  setTimeout(() => {
    dragCard()
  }, 2000)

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

    // min-width: 10000px;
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
            color: #000;
            text-align: center;
            border: 1px solid #ccc;
            border-radius: 4px;
          }

          .larkflow-path-startnode-bottom-line {
            position: relative;
            flex: 1;
            width: 2px;
            background-color: #c4c4c4;

            &-btn {
              position: absolute;
              top: 30%;
              z-index: 9;
              display: inline-block;
              width: 40px;
              transform: translateX(-50%);

              .add-node-btn {
                font-size: 27px;
                color: #000;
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
          color: #000;
          text-align: center;
          border: 1px solid #ccc;
          border-radius: 4px;
        }
      }

      .flow-editor-node {
        margin: 0 auto;

        .add-node-btn {
          font-size: 27px;
          color: #000;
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

          .top-arrow {
            position: absolute;
            top: -16px;
            left: 50%;
            display: inline-block;
            transform: translateX(-50%);

            .el-icon {
              font-size: 24px;
            }
          }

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
              color: #fff;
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
            background-color: #c4c4c4;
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
          position: relative;
          display: flex;
          flex-direction: column;

          .top-arrow {
            position: absolute;
            top: -16px;
            left: 50%;
            display: inline-block;
            transform: translateX(-50%);

            .el-icon {
              font-size: 24px;
            }
          }

          > .branches {
            display: flex;
            justify-content: center;
          }

          > .top-h-line {
            height: 2px;
            margin-top: 13px;
            margin-bottom: -15px;
            background-color: #c4c4c4;
          }

          > .bottom-h-line {
            height: 2px;
            background-color: #c4c4c4;
          }

          > .bottom-v-line {
            align-self: center;
            width: 2px;
            height: 60px;
            background-color: #c4c4c4;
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
            background-color: #c4c4c4;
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
            background-color: #c4c4c4;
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
            background-color: #c4c4c4;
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
