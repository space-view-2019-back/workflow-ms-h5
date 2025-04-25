import { getProcessById } from '@/api/process'
import { HolidayEnum } from '@/api/process/types'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import dateUtil from '@/utils/dateUtil'
import {
  AccessStatusEnum,
  GroupTypeEnum,
  NodeTypeEnum,
} from '@/views/flow/types'

import { Branch, Card } from '.'
import { useNodeUtil } from './useNode'

const workFlowStore = useWorkFlowStore()

export function useProcess() {
  function updateFlowTime(flowMainData: any) {
    return computedTime(flowMainData)
  }
  async function isProcessLatest(
    processId: string
  ): Promise<boolean | undefined> {
    const { success, info } = await getProcessById(processId)
    if (success) {
      const newCreateTime = info.createTime
      const oldCreateTime = workFlowStore.getConfig?.createTime
      if (newCreateTime && oldCreateTime) {
        return newCreateTime === oldCreateTime
      }
    }
  }
  return {
    updateFlowTime,
    isProcessLatest,
    updateBranchUpdateTime,
    updateAllNodeUpdateTime,
    computedAccessTime,
  }
}

/**
 * 传入流程和节点targetId（targetId为null时为根节点），返回startTime和endTime
 */
function computedAccessTime(flow: any, targetId: string | null) {
  let startTime = ''
  let endTime = ''
  if (!targetId) {
    // 根节点添加时
    startTime = workFlowStore.getConfig?.startTime
    endTime = startTime
    // const findFirstAccessNode = flow.find(
    //   (node: Card | Branch) => node.accessStatus === AccessStatusEnum.ACCESS
    // )
    // if (findFirstAccessNode) {
    //   endTime = (findFirstAccessNode as Card | Branch).scheduledLastStartTime
    // }
  } else {
    // 非根节点添加时
    const { getCardAndBranchByCardId } = useNodeUtil()
    const { branch, card } = getCardAndBranchByCardId(flow, targetId)
    if (branch) {
      //如果是分支内部添加
      if (branch.accessStatus === AccessStatusEnum.ACCESS) {
        // 分支是接入状态时
        const times = computedBranchInnerNodeTime(branch!, card!)
        startTime = times.startTime
        endTime = times.endTime
      } else {
        // 分支是未接入状态时，相当于求上一个节点的startTime和endTime
        const findIndex = flow.findIndex((e) => e.id === branch.id)
        const preTargetId = findIndex > 0 ? flow[findIndex - 1].id : null
        const times = computedAccessTime(flow, preTargetId)
        startTime = times.startTime
        endTime = times.endTime
      }
    } else {
      // 分支外部
      const findIndex = flow.findIndex((e) => e.id === targetId)
      const findPreFirstAccessNode = flow
        .slice(0, findIndex + 1)
        .findLast((e) => {
          return (
            e.accessStatus === AccessStatusEnum.ACCESS &&
            e.nodeType !== NodeTypeEnum.MILEPOST
          )
        })
      if (findPreFirstAccessNode) {
        startTime = (findPreFirstAccessNode as Card | Branch).scheduledEndTime
      } else {
        // 没有找到说明前边节点都是未接入，使用流程开始时间
        startTime = workFlowStore.getConfig?.startTime
      }
      endTime = startTime
      // const findPostFirstAccessNode = flow.slice(findIndex + 1).find((e) => {
      //   return e.accessStatus === AccessStatusEnum.ACCESS
      // })
      // if (findPostFirstAccessNode) {
      //   endTime = (findPostFirstAccessNode as Card | Branch)
      //     .scheduledLastStartTime
      // } else {
      //   // 没有找到说明后边没有节点或全部是未接入节点，结束时间跟开始时间一样
      //   endTime = startTime
      // }
    }
  }

  if (!endTime) {
    endTime = startTime
  }
  return {
    startTime,
    endTime,
  }
}

/**
 * 分支内部添加节点时，获取新节点的开始时间和结束时间
 */
function computedBranchInnerNodeTime(branch: Branch, card: Card) {
  const findGroup = branch!.children.find(
    (group) => group.id === card?.parentId
  )
  const findCardIndex = findGroup!.children.findIndex((e) => e.id === card.id)
  let startTime = ''
  let endTime = ''
  const preAccessNode = findGroup!.children
    .slice(0, findCardIndex + 1)
    .findLast((e) => {
      return (
        e.accessStatus === AccessStatusEnum.ACCESS &&
        e.nodeType !== NodeTypeEnum.MILEPOST
      )
    })
  if (preAccessNode) {
    startTime = preAccessNode.scheduledLastEndTime
  } else {
    startTime = branch.scheduledStartTime
  }
  const postAccessNode = findGroup!.children
    .slice(findCardIndex + 1)
    .find((e) => {
      return (
        e.accessStatus === AccessStatusEnum.ACCESS &&
        e.nodeType !== NodeTypeEnum.MILEPOST
      )
    })

  if (postAccessNode) {
    endTime = postAccessNode.scheduledLastStartTime
  } else {
    endTime = branch.scheduledLastEndTime
  }
  return {
    startTime,
    endTime,
  }
}

/**
 * 遍历分支，刷新updateTime
 * @param branch 流程
 * @param info fakeId和时间映射
 */
function updateBranchUpdateTime(branch: any, info: any) {
  if (!branch || !info) return
  if (info[branch.fakeId]) {
    branch.updateTime = info[branch.fakeId].updateTime
    if (branch.children?.length) {
      for (let j = 0; j < branch.children.length; j++) {
        const group = branch.children[j]
        if (info[group.fakeId]) {
          group.updateTime = info[group.fakeId].updateTime
          for (let k = 0; k < group.children.length; k++) {
            const card = group.children[k]
            if (info[card.fakeId]) {
              card.updateTime = info[card.fakeId].updateTime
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
  if (!flowMainData || !info) return
  for (let i = 0; i < flowMainData.length; i++) {
    const node = flowMainData[i]
    if (info[node.fakeId]) {
      node.updateTime = info[node.fakeId].updateTime
      if (node.children?.length) {
        for (let j = 0; j < node.children.length; j++) {
          const group = node.children[j]
          if (info[group.fakeId]) {
            group.updateTime = info[group.fakeId].updateTime
            for (let k = 0; k < group.children.length; k++) {
              const card = group.children[k]
              if (info[card.fakeId]) {
                card.updateTime = info[card.fakeId].updateTime
              }
            }
          }
        }
      }
    }
  }
}
/**
 * 计算 预计最早开始时间 和 预计最早结束时间
 * scheduledStartTime 预计最早开始时间
 * scheduledEndTime 预计最早结束时间
 */
function computedTime(flowMainData: any) {
  const startTime = workFlowStore.getConfig?.startTime
  if (!startTime) return
  for (let i = 0; i < flowMainData.length; i++) {
    const node = flowMainData[i]
    if (i === 0) {
      node.scheduledStartTime = startTime
    } else {
      const preNode = flowMainData[i - 1]
      // 如果preNode是card且是不接入状态，则后一个的开始时间和前一个的开始时间一样
      if (
        preNode.groupType === GroupTypeEnum.CARD &&
        preNode.accessStatus === AccessStatusEnum.NO_ACCESS
      ) {
        node.scheduledStartTime = preNode.scheduledStartTime
      } else {
        // 否则后一个开始时间是前一个的结束时间
        node.scheduledStartTime = preNode.scheduledEndTime
      }
    }

    if (node.groupType === GroupTypeEnum.CARD) {
      // const date = node.scheduledStartTime;
      // const seconds = node.workDuration * 3600;
      // node.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
      node.scheduledEndTime = calculateEndTime(
        node.scheduledStartTime,
        node.workDuration
      )
    } else {
      computedBranchTime(node.scheduledStartTime, node)
    }

    // 如果计算完了最后一个节点，开始反向计算
    if (i === flowMainData.length - 1) {
      const endTime = flowMainData[i].scheduledEndTime
      computedReverseTime(endTime, flowMainData)
    }
  }
  return flowMainData
}

/**
 * startTime和工期计算结束时间
 */
function calculateEndTime(startTime: string, durationHours: string | number) {
  const start = new Date(startTime)
  let hoursRemaining =
    typeof durationHours === 'string' ? parseInt(durationHours) : durationHours

  // 定义检查是否为工作日的函数
  function isWorkDay(date: Date) {
    const isHolidayWork = workFlowStore.getConfig?.holidayCfg?.includes(
      HolidayEnum.Holiday
    )
    const isWeekendWork = workFlowStore.getConfig?.holidayCfg?.includes(
      HolidayEnum.Weekend
    )

    const day = date.getDay()
    const isWeekend = day === 6 || day === 0 // 0是周日，6是周六
    const currentDate = date.toISOString().split('T')[0]
    const isHoliday = workFlowStore.unWageMaps![currentDate] === 1
    return (!isWeekend || isWeekendWork) && (!isHoliday || isHolidayWork)
  }

  while (hoursRemaining > 0) {
    if (isWorkDay(start)) {
      hoursRemaining -= 24 // 减去一天的工时，因为假设每天都是工作日
    }
    // 如果还有剩余工时，即使当前是工作日，也需要进入下一天
    if (hoursRemaining >= 0) {
      start.setDate(start.getDate() + 1)
    }
  }

  // 调整小时数以反映实际结束时间
  if (hoursRemaining < 0) {
    start.setHours(start.getHours() + hoursRemaining + 24)
  }

  // 确保结束时间是工作日
  while (!isWorkDay(start)) {
    start.setDate(start.getDate() + 1)
  }
  return dateUtil.formatByDefault(start)
}

// 计算分支的时间，传入开始时间，计算所有分支时间和周期
function computedBranchTime(startTime: string, branch: any) {
  const allGroupDurationArr: number[] = []
  for (let i = 0; i < branch.children.length; i++) {
    let groupDuration = 0
    const group = branch.children[i]
    group.scheduledStartTime = startTime
    for (let j = 0; j < group.children.length; j++) {
      const card = group.children[j]
      // 时间累加,只有接入的节点需要累加
      if (card.accessStatus === AccessStatusEnum.ACCESS) {
        groupDuration += Number(card.workDuration) || 0
      }
      if (j === 0) {
        card.scheduledStartTime = startTime
      } else {
        const preCard = group.children[j - 1]
        // 判断前一个card是否是不接入状态，如果是不接入，则后一个的开始时间和前一个的开始时间一样
        if (preCard.accessStatus === AccessStatusEnum.NO_ACCESS) {
          card.scheduledStartTime = preCard.scheduledStartTime
        } else {
          card.scheduledStartTime = preCard.scheduledEndTime
        }
      }
      // const date = card.scheduledStartTime;
      // const seconds = card.workDuration * 3600;
      // card.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
      card.scheduledEndTime = calculateEndTime(
        card.scheduledStartTime,
        card.workDuration
      )
    }
    // 每次循环结束之后，将groupDuration的值赋值给estimatedDuration
    group.workDuration = groupDuration
    // const date = startTime;
    // const seconds = group.workDuration * 3600;
    // group.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
    group.scheduledEndTime = calculateEndTime(
      group.scheduledStartTime,
      group.workDuration
    )
    allGroupDurationArr.push(groupDuration)
  }
  // branch 结束之后，计算最大周期
  branch.workDuration = Math.max(...allGroupDurationArr)
  // const date = startTime;
  // const seconds = branch.workDuration * 3600;
  // branch.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
  branch.scheduledEndTime = calculateEndTime(startTime, branch.workDuration)
}
/**
 * 计算 预计最晚开始时间 和 预计最晚结束时间
 * scheduledLastStartTime 预计最晚开始时间
 * scheduledLastEndTime 预计最晚结束时间
 */
function computedReverseTime(endTime: string, flowMainData: any) {
  const arrLength = flowMainData.length
  for (let i = arrLength - 1; i >= 0; i--) {
    const node = flowMainData[i]
    if (i === arrLength - 1) {
      node.scheduledLastEndTime = endTime
    } else {
      const preNode = flowMainData[i + 1]
      // 如果preNode是card且是不接入状态，则后一个的结束时间和前一个的结束时间一样
      if (
        preNode.groupType === GroupTypeEnum.CARD &&
        preNode.accessStatus === AccessStatusEnum.NO_ACCESS
      ) {
        node.scheduledLastEndTime = preNode.scheduledLastEndTime
      } else {
        // 否则后一个开始时间是前一个的结束时间
        node.scheduledLastEndTime = preNode.scheduledLastStartTime
      }
    }
    if (node.groupType === GroupTypeEnum.CARD) {
      // const date = node.scheduledLastEndTime;
      // const seconds = node.workDuration * 3600;
      // node.scheduledLastStartTime = dateUtil.plusSecond(
      //   date,
      //   -seconds,
      //   'string'
      // );
      node.scheduledLastStartTime = calculateStartTime(
        node.scheduledLastEndTime,
        node.workDuration
      )
    } else {
      computedBranchReverseTime(node.scheduledLastEndTime, node)
    }
  }
}

/**
 * 根据预期结束时间（scheduledLastEndTime）和工期计算预计开始时间（scheduledLastStartTime）
 */
function calculateStartTime(endTime: string, durationHours: string | number) {
  const end = new Date(endTime)
  let hoursRemaining =
    typeof durationHours === 'string' ? parseInt(durationHours) : durationHours

  // 定义检查是否为工作日的函数
  function isWorkDay(date: Date) {
    const day = date.getDay()
    const isWeekend = day === 6 || day === 0 // 0是周日，6是周六
    const currentDate = date.toISOString().split('T')[0]
    const isHoliday = workFlowStore.unWageMaps![currentDate] === 1
    const isHolidayWork = workFlowStore.getConfig?.holidayCfg?.includes(
      HolidayEnum.Holiday
    )
    const isWeekendWork = workFlowStore.getConfig?.holidayCfg?.includes(
      HolidayEnum.Weekend
    )
    return (!isWeekend || isWeekendWork) && (!isHoliday || isHolidayWork)
  }

  while (hoursRemaining > 0) {
    if (isWorkDay(end)) {
      hoursRemaining -= 24 // 假设每天可工作24小时
    }
    if (hoursRemaining >= 0) {
      end.setDate(end.getDate() - 1)
    }
  }

  if (hoursRemaining < 0) {
    end.setHours(end.getHours() - hoursRemaining - 24) // 调整小时数以反映实际结束时间
  }

  // 确保开始时间是工作日
  while (!isWorkDay(end)) {
    end.setDate(end.getDate() - 1)
  }

  return dateUtil.formatByDefault(end)
}

function computedBranchReverseTime(endTime: string, branch: any) {
  for (let i = 0; i < branch.children.length; i++) {
    const group = branch.children[i]
    group.scheduledLastEndTime = endTime
    const groupLength = group.children.length
    for (let j = groupLength - 1; j >= 0; j--) {
      const card = group.children[j]
      if (j === groupLength - 1) {
        card.scheduledLastEndTime = endTime
      } else {
        const preCard = group.children[j + 1]
        // 判断前一个card是否是不接入状态，如果是不接入，则后一个的结束时间和前一个的结束时间一样
        if (preCard.accessStatus === AccessStatusEnum.NO_ACCESS) {
          card.scheduledLastEndTime = preCard.scheduledLastEndTime
        } else {
          card.scheduledLastEndTime = preCard.scheduledLastStartTime
        }
      }
      // const date = card.scheduledLastEndTime;
      // const seconds = card.workDuration * 3600;
      // card.scheduledLastStartTime = dateUtil.plusSecond(
      //   date,
      //   -seconds,
      //   'string'
      // );
      card.scheduledLastStartTime = calculateStartTime(
        card.scheduledLastEndTime,
        card.workDuration
      )
    }
    // const date = endTime;
    // const seconds = group.workDuration * 3600;
    // group.scheduledLastStartTime = dateUtil.plusSecond(
    //   date,
    //   -seconds,
    //   'string'
    // );
    group.scheduledLastStartTime = calculateStartTime(
      endTime,
      group.workDuration
    )
  }
  // const date = endTime;
  // const seconds = branch.workDuration * 3600;
  // branch.scheduledLastStartTime = dateUtil.plusSecond(date, -seconds, 'string');
  branch.scheduledLastStartTime = calculateStartTime(
    endTime,
    branch.workDuration
  )
}
