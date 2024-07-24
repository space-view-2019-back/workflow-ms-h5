import {
  getNodeUpdateTime,
  operationApi,
  removeNodeApi,
  saveNodeApi,
  saveOrUpdateApi,
  updateNodeListApi,
} from '@/api/node'
import { extractTree, flatTree } from '@/utils/arrayUtil'
import { cloneDeep } from 'lodash-es'

import { Branch, Card, Group } from '.'
import { GroupTypeEnum, NodeTypeEnum, StatusEnum } from '../types'

export function useNode() {
  async function saveOrUpdateNode(params: any) {
    const { success } = await saveOrUpdateApi(params)
    return success
  }

  // 添加流程节点
  async function saveNode(params: any) {
    const { success, info } = await saveNodeApi(params)
    return { success, info }
  }

  // 删除流程节点
  async function removeNodeById(id: string) {
    const { success, info } = await removeNodeApi(id)
    return { success, info }
  }

  // 更新流程节点 node为branch或card, isNotStatusAccessChanged状态是否没有发生改变
  /**
   * 更新流程节点
   * @param node 当前节点
   * @param { string[] } accessStatusChangedIdList 接入状态变化的id集合
   * @returns
   */
  async function updateNodeList(
    node: Card | Branch | Array<Card | Branch>,
    accessStatusChangedIdList?: string[]
  ) {
    let nodeList: any[] = []
    if (Array.isArray(node)) {
      nodeList = extractTree(cloneDeep(node))
    } else if (node?.groupType === GroupTypeEnum.CARD) {
      nodeList.push(node)
    } else if (node?.groupType === GroupTypeEnum.BRANCH) {
      nodeList = flatTree([cloneDeep(node)])
    }
    // 节点状态没有改变时，移除accessStatus字段
    nodeList = cloneDeep(nodeList)
    nodeList.forEach((node) => {
      if (
        !accessStatusChangedIdList ||
        !accessStatusChangedIdList.includes(node.id)
      ) {
        delete node.accessStatus
      }
    })
    const { success, info } = await updateNodeListApi({
      processNodeList: nodeList,
    })
    return { success, info }
  }

  // 流程操作
  async function operation(node: any, description?: string) {
    const { success, info } = await operationApi({
      description,
      nodeId: node.id,
      nodeStatus: node.nodeStatus,
    })
    return { success, info }
  }

  // 判断节点是否是最新的
  async function isNodeLatest(
    node: Card
  ): Promise<{ isLatest: boolean; updateTime: string } | undefined> {
    const { id, updateTime: oldTime } = node
    const { success, info } = await getNodeUpdateTime(id!)
    if (success) {
      const isLatest = info && info === oldTime
      return { isLatest, updateTime: info }
    }
  }

  return {
    saveOrUpdateNode,
    saveNode,
    removeNodeById,
    updateNodeList,
    operation,
    isNodeLatest,
  }
}

export function useNodeUtil() {
  /**
   * 根据card的id寻找flow中card和branch
   */
  function getCardAndBranchByCardId(
    tree: any[],
    cardId: string | null
  ): {
    card: Card | null
    branch: Branch | null
    group: Group | null
  } {
    let card = null
    let branch = null
    let group = null
    for (let i = 0; i < tree.length; i++) {
      if (!cardId) break
      let nodeFlag = false
      const node = tree[i]
      if (node.id === cardId) {
        card = node
        break
      } else if (node.children.length) {
        for (let j = 0; j < node.children.length; j++) {
          let branchFlag
          const tempGroup = node.children[j]
          for (let k = 0; k < tempGroup.children.length; k++) {
            if (tempGroup.children[k].id === cardId) {
              card = tempGroup.children[k]
              branch = node
              group = tempGroup
              branchFlag = true
              break
            }
          }
          if (branchFlag) {
            nodeFlag = true
            break
          }
        }
      }
      if (nodeFlag) {
        break
      }
    }
    return { branch, card, group }
  }

  /**
   * 根据card的parentId找branch
   */
  function getBranchByCardParentId(tree: any[], cardParentId: string) {
    return tree.find((node) => {
      if (node.groupType === GroupTypeEnum.BRANCH) {
        let flag = false
        node.children.find((group: any) => {
          if (group.id === cardParentId) {
            flag = true
          }
        })
        return flag
      }
    })
  }

  /**
   * 根据branch的Id找branch
   */
  function getBranchByBranchId(tree: any[], branchId: string) {
    const branch = tree.find((node) => {
      return node.id === branchId
    })
    if (branch && branch.groupType === 'branch') {
      return branch
    }
  }

  /**
   * 重新计算当前branch的状态
   */
  function computedBranchStatus(branch: any) {
    for (let j = 0; j < branch.children.length; j++) {
      const group = branch.children[j]
      const isAllCardCompleted = group.children.every((card: any) => {
        return (
          card.nodeStatus === StatusEnum.COMPLETE ||
          card.nodeType === NodeTypeEnum.MILEPOST
        )
      })
      group.nodeStatus = isAllCardCompleted
        ? StatusEnum.COMPLETE
        : StatusEnum.UN_START
    }
    const isAllGroupCompleted = branch.children.every((group: any) => {
      return group.nodeStatus === StatusEnum.COMPLETE
    })
    branch.nodeStatus = isAllGroupCompleted
      ? StatusEnum.COMPLETE
      : StatusEnum.UN_START
    return branch
  }

  /**
   * 重新计算当前branch的状态,返回深拷贝之后的flowMainData和Branch
   */
  function computedCloneBranchStatus(branch: any) {
    for (let j = 0; j < branch.children.length; j++) {
      const group = branch.children[j]
      const isAllCardCompleted = group.children.every((card: any) => {
        return card.nodeStatus === StatusEnum.COMPLETE
      })
      group.nodeStatus = isAllCardCompleted
        ? StatusEnum.COMPLETE
        : StatusEnum.UN_START
    }
    const isAllGroupCompleted = branch.children.every((group: any) => {
      return group.nodeStatus === StatusEnum.COMPLETE
    })
    branch.nodeStatus = isAllGroupCompleted
      ? StatusEnum.COMPLETE
      : StatusEnum.UN_START
  }

  return {
    getBranchByCardParentId,
    getBranchByBranchId,
    computedBranchStatus,
    computedCloneBranchStatus,
    getCardAndBranchByCardId,
  }
}
