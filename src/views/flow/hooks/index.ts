import { useWorkFlowStore } from '@/store/modules/workFlow'
import { getSnowFlakeId } from '@/utils/idUtils'
import { cloneDeep } from 'lodash-es'

import { useNodeUtil } from '../hooks/useNode'
import {
  AccessStatusEnum,
  GroupTypeEnum,
  NodeTypeEnum,
  StatusEnum,
  TechGroupTypeEnum,
} from '../types'

const workFlowStore = useWorkFlowStore()
const { getCardAndBranchByCardId } = useNodeUtil()
export function useMaps() {
  const statusLabelMaps = {
    1: '未启动',
    2: '已启动',
    3: '审核中',
    4: '已完成',
    5: '已延迟',
    6: '已驳回',
  }
  const statusButtonMaps = {
    // 责任人
    1: '启动节点',
    2: '完成节点',
    // 审核人
    3: '确认节点',
    5: '完成节点',
    6: '完成节点',
    // 管理员，管理员所有都可以点
    4: '重置到未启动状态',
    // 监控人所有的都看不到
  }
  const statusWarningButtonMaps = {
    1: '',
    2: '', //延迟节点
    3: '驳回节点',
    4: '',
    6: '延迟节点',
  }
  return { statusLabelMaps, statusButtonMaps, statusWarningButtonMaps }
}

/* 判断节点的前一个节点是否已经完成 */
// export const judgePreviousNodeCompletedOrNot = (
//   allNodes: any,
//   currentNode: any
// ) => {
//   let preNodeCompleted = null;
//   recursionNode(allNodes, currentNode);
//   return preNodeCompleted;

//   function recursionNode(tree: any[], currentNode: any) {
//     let size = tree.length;
//     for (let i = 0; i < size; i++) {
//       let element = tree[i];
//       if (element.fakeId === currentNode.fakeId) {
//         if (i > 0) {
//           let preNode = tree[i - 1];
//           preNodeCompleted = preNode.nodeStatus;
//         } else {
//           preNodeCompleted = StatusEnum.COMPLETE;
//         }
//         break;
//       } else if (element.children.length) {
//         recursionNode(element.children, currentNode);
//       }
//     }
//   }
// };

export function judgePreviousNodeCompletedOrNot(
  allNodes: any,
  currentNode: any
) {
  let status: StatusEnum | null = null
  let isFind = false
  if (currentNode.parentId) {
    // 分支内部
    const { branch } = getCardAndBranchByCardId(allNodes, currentNode.id)
    if (!branch) return status
    for (let i = 0; i < branch.children.length; i++) {
      const group = branch.children[i]
      for (let j = 0; j < group.children.length; j++) {
        const card = group.children[j]
        if (j === 0 && card.id === currentNode.id) {
          status = judgePreviousNode(allNodes, currentNode)
          isFind = true
          break
        } else if (card.id === currentNode.id) {
          status = group.children[j - 1].nodeStatus
          isFind = true
          break
        }
      }
      if (isFind) {
        break
      }
    }
  } else {
    status = judgePreviousNode(allNodes, currentNode)
  }
  return status
}

export const judgePreviousNode = (allNodes: any, currentNode: any) => {
  let preNodeCompleted: StatusEnum | null = null
  let isFind = false
  recursionNode(allNodes, currentNode, StatusEnum.COMPLETE)
  return preNodeCompleted

  function recursionNode(
    tree: any[],
    currentNode: any,
    preNodeStatus: StatusEnum
  ) {
    const size = tree.length
    for (let i = 0; i < size; i++) {
      const element = tree[i]
      if (element.id === currentNode?.id) {
        // 如果是分支外
        isFind = true
        if (i > 0) {
          const preNode = tree[i - 1]
          preNodeCompleted = preNode.nodeStatus
        } else {
          preNodeCompleted = preNodeStatus
        }
        break
      }
    }
    if (!isFind) {
      const { branch } = getCardAndBranchByCardId(allNodes, currentNode.id)
      if (branch) {
        recursionNode(tree, branch, StatusEnum.COMPLETE)
      }
    }
  }
}

export const persons = () => {
  return [
    {
      name: '王森',
      id: 'yrz',
      techGroup: 'dianqi',
    },
    {
      name: '王欢',
      id: 'zcy',
      techGroup: 'dongli',
    },
    {
      name: '赖嘉诚',
      id: 'ljc',
      techGroup: 'qianxing',
    },
  ]
}

// 专业组可选
export const createProGroupOptions = () => {
  return [
    {
      value: 'dongli',
      label: '星务软件和控制软件组',
    },
    {
      value: 'dianqi',
      label: '控制组',
    },
    {
      value: 'qianxing',
      label: '星务组',
    },
  ]
}

// 型号可选
export const createModelOptions = () => {
  return [
    {
      value: 'tianmu',
      label: '天目',
    },
    {
      value: 'hainan',
      label: '海南',
    },
  ]
}

/**
 * 创建空责任人
 */
export interface User {
  createTime: string
  id: number | string | null
  lastLoginLog?: any
  mobile: string
  nickname: string
  onLine: boolean
  role: string
  status: string
  techGroup: string
  username: string
}
export const createEmptyUser = (): User => {
  return {
    createTime: '',
    id: null,
    lastLoginLog: {
      id: '',
      loginIp: '',
      loginTime: '',
      userId: '',
    },
    mobile: '',
    nickname: '',
    onLine: false,
    role: '',
    status: '',
    techGroup: '',
    username: '',
  }
}
/**
 * 创建指令
 */
export interface Card {
  delayDescription: string
  groupType: GroupTypeEnum
  nodeType: NodeTypeEnum
  processId: string | undefined
  fakeId: string
  parentId: string | null
  nodeStatus: StatusEnum
  name: string
  dutyUser: any
  approveUser: any
  description: string
  workDuration: number | string
  preNodeId: null | string
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledLastStartTime: string
  scheduledLastEndTime: string
  actualStartTime: string
  actualEndTime: string
  accessStatus: AccessStatusEnum
  techGroupType: TechGroupTypeEnum
  id?: string
  updateTime?: string
  children: any[]
}
export const createCard = (nodeType?: NodeTypeEnum): Card => {
  return {
    delayDescription: '',
    groupType: GroupTypeEnum.CARD,
    nodeType: nodeType || NodeTypeEnum.TECHNOLOGY,
    processId: workFlowStore.defaultConfig?.id,
    fakeId: getSnowFlakeId(),
    parentId: null,
    nodeStatus: StatusEnum.UN_START,
    name: '',
    dutyUser: createEmptyUser(),
    approveUser: createEmptyUser(),
    description: '',
    workDuration: 0,
    preNodeId: null,
    scheduledStartTime: '',
    scheduledEndTime: '',
    scheduledLastStartTime: '',
    scheduledLastEndTime: '',
    actualStartTime: '',
    actualEndTime: '',
    accessStatus: AccessStatusEnum.ACCESS,
    techGroupType: TechGroupTypeEnum.SQUARE,
    children: [],
  }
}

/**
 * 创建group
 */
export interface Group {
  groupType: GroupTypeEnum
  nodeStatus: 1 | 4
  nodeType: NodeTypeEnum
  processId?: string
  fakeId: string
  parentId: string
  preNodeId: string | null
  children: Card[]
  workDuration: number | string
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledLastStartTime: string
  scheduledLastEndTime: string
  id?: string
}
export const createGroup = (card?: Card): Group => {
  const newIns = card || createCard()
  const newGroup: Group = {
    groupType: GroupTypeEnum.GROUP,
    nodeStatus: 1, // 只有两种状态，1 和 4
    nodeType: 1,
    processId: workFlowStore.defaultConfig?.id,
    fakeId: getSnowFlakeId(),
    parentId: '',
    preNodeId: null,
    children: [],
    workDuration: 0,
    scheduledStartTime: '',
    scheduledEndTime: '',
    scheduledLastStartTime: '',
    scheduledLastEndTime: '',
  }
  newIns.parentId = newGroup.fakeId
  newGroup.children.push(newIns)
  return newGroup
}

/**
 * @returns 创建分支
 */
export interface Branch {
  groupType: GroupTypeEnum
  nodeStatus: 1 | 4
  nodeType: 1
  processId?: string
  id: string
  fakeId: string
  parentId: string
  preNodeId?: string | null
  workDuration: number | string
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledLastStartTime: string
  scheduledLastEndTime: string
  children: Group[]
  updateTime?: string
}
export const createBranch = (): Branch => {
  const newBranch: Branch = {
    groupType: GroupTypeEnum.BRANCH,
    nodeStatus: 1, // 只有两种状态，1 和 4
    nodeType: 1,
    processId: workFlowStore.defaultConfig?.id,
    id: '',
    fakeId: getSnowFlakeId(),
    parentId: '',
    workDuration: 0,
    scheduledStartTime: '',
    scheduledEndTime: '',
    scheduledLastStartTime: '',
    scheduledLastEndTime: '',
    children: [],
  }
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    const newGroup = createGroup()
    newGroup.parentId = newBranch.fakeId
    newBranch.children.push(newGroup)
  }
  return newBranch
}

/**
 * 根据已存在card创建分支
 */
export const createBranchByCard = (card: any) => {
  const newBranch: any = {
    groupType: GroupTypeEnum.BRANCH,
    nodeStatus: 1, // 只有两种状态，1 和 4
    nodeType: 1,
    processId: workFlowStore.defaultConfig?.id,
    id: '',
    fakeId: getSnowFlakeId(),
    parentId: '',
    workDuration: 0,
    scheduledStartTime: '',
    scheduledEndTime: '',
    scheduledLastStartTime: '',
    scheduledLastEndTime: '',
    children: [],
  }
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    let newGroup
    if (i === 0) {
      card = cloneDeep(card)
      card.id = null
      newGroup = createGroup(card)
    } else {
      newGroup = createGroup()
    }
    newGroup.parentId = newBranch.fakeId
    newBranch.children.push(newGroup)
  }
  return newBranch
}
