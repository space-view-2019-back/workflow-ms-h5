import { getSnowFlakeId } from '@/utils/idUtils';
import { NodeTypeEnum, GroupTypeEnum, StatusEnum } from '../types';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { useNodeUtil } from '../hooks/useNode';

const workFlowStore = useWorkFlowStore();
const { getCardAndBranchByCardId } = useNodeUtil();
export function useMaps() {
  const statusLabelMaps = {
    1: '未启动',
    2: '已启动',
    3: '审核中',
    4: '已完成',
    5: '已延迟',
    6: '已驳回'
  };
  const statusButtonMaps = {
    // 责任人
    1: '启动节点',
    2: '完成节点',
    // 审核人
    3: '确认节点',
    5: '完成节点',
    6: '完成节点',
    // 管理员，管理员所有都可以点
    4: '重置到未启动状态'
    // 监控人所有的都看不到
  };
  const statusWarningButtonMaps = {
    1: '',
    2: '', //延迟节点
    3: '驳回节点',
    4: ''
  };
  return { statusLabelMaps, statusButtonMaps, statusWarningButtonMaps };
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

export const judgePreviousNodeCompletedOrNot = (
  allNodes: any,
  currentNode: any
) => {
  let preNodeCompleted = null;
  recursionNode(allNodes, currentNode, StatusEnum.COMPLETE);
  return preNodeCompleted;

  function recursionNode(
    tree: any[],
    currentNode: any,
    preNodeStatus: StatusEnum
  ) {
    let size = tree.length;
    for (let i = 0; i < size; i++) {
      let element = tree[i];
      if (element.id === currentNode?.id) {
        // 如果是分支外
        if (i > 0) {
          let preNode = tree[i - 1];
          preNodeCompleted = preNode.nodeStatus;
        } else {
          preNodeCompleted = preNodeStatus;
        }
        break;
      } else if (
        element.children.length &&
        element.groupType === GroupTypeEnum.BRANCH
      ) {
        // 如果是分支内，先找到在哪个分支
        const { branch } = getCardAndBranchByCardId(allNodes, currentNode.id);
        if (branch) {
          recursionNode(tree, branch, StatusEnum.COMPLETE);
        }
        break;
      }
    }
  }
};

export const persons = () => {
  return [
    {
      name: '王森',
      id: 'yrz',
      techGroup: 'dianqi'
    },
    {
      name: '王欢',
      id: 'zcy',
      techGroup: 'dongli'
    },
    {
      name: '赖嘉诚',
      id: 'ljc',
      techGroup: 'qianxing'
    }
  ];
};

// 专业组可选
export const createProGroupOptions = () => {
  return [
    {
      value: 'dongli',
      label: '星务软件和控制软件组'
    },
    {
      value: 'dianqi',
      label: '控制组'
    },
    {
      value: 'qianxing',
      label: '星务组'
    }
  ];
};

// 型号可选
export const createModelOptions = () => {
  return [
    {
      value: 'tianmu',
      label: '天目'
    },
    {
      value: 'hainan',
      label: '海南'
    }
  ];
};

/**
 * 创建空责任人
 */
export const createEmptyUser = () => {
  return {
    createTime: '',
    id: null,
    lastLoginLog: {
      id: '',
      loginIp: '',
      loginTime: '',
      userId: ''
    },
    mobile: '',
    nickname: '',
    onLine: false,
    password: '',
    role: '',
    status: '',
    techGroup: '',
    username: ''
  };
};
/**
 * 创建指令
 */
export const createCard = (nodeType?: NodeTypeEnum): any => {
  return {
    groupType: GroupTypeEnum.CARD,
    nodeType: nodeType || NodeTypeEnum.TECHNOLOGY,
    processId: workFlowStore.defaultConfig?.id,
    fakeId: getSnowFlakeId(),
    parentId: null,
    nodeStatus: 1,
    name: '',
    dutyUser: createEmptyUser(),
    approveUser: createEmptyUser(),
    workDuration: 0,
    preNodeId: null,
    scheduledStartTime: '',
    scheduledEndTime: '',
    scheduledLastStartTime: '',
    scheduledLastEndTime: '',
    actualStartTime: '',
    actualEndTime: '',
    children: []
  };
};

/**
 * 创建group
 */
export const createGroup = () => {
  const newIns = createCard();
  const newGroup: any = {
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
    scheduledLastEndTime: ''
  };
  newIns.parentId = newGroup.fakeId;
  newGroup.children.push(newIns);
  return newGroup;
};

/**
 * @returns 创建分支
 */
export const createBranch = () => {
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
    children: []
  };
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    const newGroup = createGroup();
    newGroup.parentId = newBranch.fakeId;
    newBranch.children.push(newGroup);
  }
  return newBranch;
};
