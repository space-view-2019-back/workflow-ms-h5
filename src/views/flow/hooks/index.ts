import { getSnowFlakeId } from '@/utils/idUtils';
import { NodeTypeEnum } from '../types';

export const persons = () => {
  return [
    {
      name: '王森',
      id: 'yrz',
      proGroup: 'dianqi'
    },
    {
      name: '王欢',
      id: 'zcy',
      proGroup: 'dongli'
    },
    {
      name: '赖嘉诚',
      id: 'ljc',
      proGroup: 'qianxing'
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
 * 创建指令
 */
export const createCard = (subType?: NodeTypeEnum) => {
  return {
    type: 'card',
    subType: subType || NodeTypeEnum.TECH,
    id: '',
    fakeId: getSnowFlakeId(),
    parentId: '',
    status: 'not-started',
    sort: 1,
    processName: '',
    dutyUser: {
      id: '',
      name: '',
      proGroup: ''
    },
    approver: {
      id: '',
      name: '',
      proGroup: ''
    },
    estimatedDuration: {
      days: 0,
      hours: 0
    },
    times: {
      estimatedEarliestStartTime: '',
      estimatedEarliestEndTime: '',
      estimatedLatestStartTime: '',
      estimatedLatestEndTime: '',
      actualStartTime: '',
      actualEndTime: ''
    },
    children: []
  };
};

/**
 * 创建group
 */
export const createGroup = () => {
  const newIns = createCard();
  const newGroup: any = {
    type: 'group',
    id: '',
    fakeId: getSnowFlakeId(),
    parentId: '',
    sort: 1,
    children: [],
    estimatedDuration: {
      days: 0,
      hours: 0
    },
    times: {
      estimatedEarliestStartTime: '',
      estimatedEarliestEndTime: '',
      estimatedLatestStartTime: '',
      estimatedLatestEndTime: ''
    }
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
    type: 'branch',
    id: '',
    fakeId: getSnowFlakeId(),
    parentId: '',
    sort: 1,
    estimatedDuration: {
      days: 0,
      hours: 0
    },
    times: {
      estimatedEarliestStartTime: '',
      estimatedEarliestEndTime: '',
      estimatedLatestStartTime: '',
      estimatedLatestEndTime: ''
    },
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
