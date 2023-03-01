import { useWorkFlowStore } from '@/store/modules/workFlow';
import dateUtil from '@/utils/dateUtil';
import { GroupTypeEnum } from '@/views/flow/types';
import { getProcessById } from '@/api/process';

const workFlowStore = useWorkFlowStore();

export function useProcess() {
  function updateFlowTime(flowMainData: any) {
    return computedTime(flowMainData);
  }
  async function isProcessLatest(
    processId: string
  ): Promise<boolean | undefined> {
    const { success, info } = await getProcessById(processId);
    if (success) {
      const newCreateTime = info.createTime;
      const oldCreateTime = workFlowStore.defaultConfig?.createTime;
      if (newCreateTime && oldCreateTime) {
        return newCreateTime === oldCreateTime;
      }
    }
  }
  return {
    updateFlowTime,
    isProcessLatest,
    updateBranchUpdateTime,
    updateAllNodeUpdateTime
  };
}

/**
 * 遍历分支，刷新updateTime
 * @param branch 流程
 * @param info fakeId和时间映射
 */
function updateBranchUpdateTime(branch: any, info: any) {
  if (!branch || !info) return;
  if (info[branch.fakeId]) {
    branch.updateTime = info[branch.fakeId].updateTime;
    if (branch.children?.length) {
      for (let j = 0; j < branch.children.length; j++) {
        const group = branch.children[j];
        if (info[group.fakeId]) {
          group.updateTime = info[group.fakeId].updateTime;
          for (let k = 0; k < group.children.length; k++) {
            const card = group.children[k];
            if (info[card.fakeId]) {
              card.updateTime = info[card.fakeId].updateTime;
            }
          }
        }
      }
    }
  }
}

/**
 * 遍历所有节点，刷新updateTime
 * @param flowMainData 流程
 * @param info fakeId和时间映射
 */
function updateAllNodeUpdateTime(flowMainData: any, info: any) {
  if (!flowMainData || !info) return;
  for (let i = 0; i < flowMainData.length; i++) {
    const node = flowMainData[i];
    if (info[node.fakeId]) {
      node.updateTime = info[node.fakeId].updateTime;
      if (node.children?.length) {
        for (let j = 0; j < node.children.length; j++) {
          const group = node.children[j];
          if (info[group.fakeId]) {
            group.updateTime = info[group.fakeId].updateTime;
            for (let k = 0; k < group.children.length; k++) {
              const card = group.children[k];
              if (info[card.fakeId]) {
                card.updateTime = info[card.fakeId].updateTime;
              }
            }
          }
        }
      }
    }
  }
}

function computedTime(flowMainData: any) {
  const defaultConfig = workFlowStore.defaultConfig;
  if (!defaultConfig) return;
  const startTime = defaultConfig.startTime;
  for (let i = 0; i < flowMainData.length; i++) {
    const node = flowMainData[i];
    if (i === 0) {
      node.scheduledStartTime = startTime;
    } else {
      const preNode = flowMainData[i - 1];
      node.scheduledStartTime = preNode.scheduledEndTime;
    }
    if (node.groupType === 'card') {
      const date = node.scheduledStartTime;
      const seconds = node.workDuration * 3600;
      node.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
    } else {
      computedBranchTime(node.scheduledStartTime, node);
    }
    // 如果计算完了最后一个节点，开始反向计算
    if (i === flowMainData.length - 1) {
      const endTime = flowMainData[i].scheduledEndTime;
      computedReverseTime(endTime, flowMainData);
    }
  }
  return flowMainData;
}

// 计算分支的时间，传入开始时间，计算所有分支时间和周期
function computedBranchTime(startTime: string, branch: any) {
  const allGroupDurationArr = [];
  for (let i = 0; i < branch.children.length; i++) {
    let groupDuration = 0;
    const group = branch.children[i];
    group.scheduledStartTime = startTime;
    for (let j = 0; j < group.children.length; j++) {
      const card = group.children[j];
      // 时间累加
      groupDuration += Number(card.workDuration) || 0;
      if (j === 0) {
        card.scheduledStartTime = startTime;
      } else {
        const preCard = group.children[j - 1];
        card.scheduledStartTime = preCard.scheduledEndTime;
      }
      const date = card.scheduledStartTime;
      const seconds = card.workDuration * 3600;
      card.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
    }
    // 每次循环结束之后，将groupDuration的值赋值给estimatedDuration
    group.workDuration = groupDuration;
    const date = startTime;
    const seconds = group.workDuration * 3600;
    group.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
    allGroupDurationArr.push(groupDuration);
  }
  // branch 结束之后，计算最大周期
  branch.workDuration = Math.max(...allGroupDurationArr);
  const date = startTime;
  const seconds = branch.workDuration * 3600;
  branch.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
}

function computedReverseTime(endTime: string, flowMainData: any) {
  const arrLength = flowMainData.length;
  for (let i = arrLength - 1; i >= 0; i--) {
    const node = flowMainData[i];
    if (i === arrLength - 1) {
      node.scheduledLastEndTime = endTime;
    } else {
      const preNode = flowMainData[i + 1];
      node.scheduledLastEndTime = preNode.scheduledLastStartTime;
    }
    if (node.groupType === GroupTypeEnum.CARD) {
      const date = node.scheduledLastEndTime;
      const seconds = node.workDuration * 3600;
      node.scheduledLastStartTime = dateUtil.plusSecond(
        date,
        -seconds,
        'string'
      );
    } else {
      computedBranchReverseTime(node.scheduledLastEndTime, node);
    }
  }
}

function computedBranchReverseTime(endTime: string, branch: any) {
  for (let i = 0; i < branch.children.length; i++) {
    const group = branch.children[i];
    group.scheduledLastEndTime = endTime;
    const groupLength = group.children.length;
    for (let j = groupLength - 1; j >= 0; j--) {
      const card = group.children[j];
      if (j === groupLength - 1) {
        card.scheduledLastEndTime = endTime;
      } else {
        const preCard = group.children[j + 1];
        card.scheduledLastEndTime = preCard.scheduledLastStartTime;
      }
      const date = card.scheduledLastEndTime;
      const seconds = card.workDuration * 3600;
      card.scheduledLastStartTime = dateUtil.plusSecond(
        date,
        -seconds,
        'string'
      );
    }
    const date = endTime;
    const seconds = group.workDuration * 3600;
    group.scheduledLastStartTime = dateUtil.plusSecond(
      date,
      -seconds,
      'string'
    );
  }
  const date = endTime;
  const seconds = branch.workDuration * 3600;
  branch.scheduledLastStartTime = dateUtil.plusSecond(date, -seconds, 'string');
}
