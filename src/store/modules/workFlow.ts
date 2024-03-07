import { User } from '@/api/auth/types'
import { HolidayEnum, SaveOrUpdateResult } from '@/api/process/types'
import { store } from '@/store'
import dateUtil from '@/utils/dateUtil'
import { AccessStatusEnum, GroupTypeEnum, StatusEnum } from '@/views/flow/types'
import { defineStore } from 'pinia'

interface State {
  perspectiveMode: boolean
  defaultConfig: SaveOrUpdateResult | null
  flowMainData: any
  endTime: string
  unWageMaps: null | Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend> // 1-法定假日 2-周末
  userGroupList: OptionsType[] // 专业组
  styleList: OptionsType[] // 型号
  roleList: OptionsType[]
  nodeDelayList: OptionsType[]
  dutyUserList: User[] // 责任人
  approverList: User[] // 审核人
  isDrawerOpen: boolean
  userIdInfoMaps: {
    [key: string]: User
  }
}

export const useWorkFlowStore = defineStore({
  id: 'work-flow',
  state: (): State => ({
    perspectiveMode: true, // false-普通模式 true-透视模式
    defaultConfig: null,
    flowMainData: [],
    endTime: '',
    unWageMaps: null,
    userGroupList: [],
    styleList: [],
    roleList: [],
    nodeDelayList: [],
    dutyUserList: [],
    approverList: [],
    isDrawerOpen: false,
    userIdInfoMaps: {},
  }),
  getters: {
    getFlowMainData(): any {
      return this.flowMainData || []
    },
  },
  actions: {
    setInitState() {
      this.isDrawerOpen = false
      this.perspectiveMode = true
      this.defaultConfig = null
      this.flowMainData = []
      this.endTime = ''
    },
    setPerspectiveMode(value: boolean) {
      this.perspectiveMode = value
    },
    setDefaultConfig(value: SaveOrUpdateResult) {
      this.defaultConfig = value
    },
    setFlowMainData(value: any) {
      this.flowMainData = value
    },
    setEndTime(value: string) {
      this.endTime = value
    },
    setUnWageList(
      value: null | Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend>
    ) {
      this.unWageMaps = value
    },
    setUserGroupList(value: OptionsType[]) {
      this.userGroupList = value
    },
    setStyleList(value: OptionsType[]) {
      this.styleList = value
    },
    setRoleList(value: OptionsType[]) {
      this.roleList = value
    },
    setNodeDelayList(value: OptionsType[]) {
      this.nodeDelayList = value
    },
    setDutyUserList(value: User[]) {
      this.dutyUserList = value
    },
    setApproverList(value: User[]) {
      this.approverList = value
    },
    setDrawerOpen(value: boolean) {
      this.isDrawerOpen = value
    },
    setUserIdInfoMaps(value: { [key: string]: User }) {
      this.userIdInfoMaps = value
    },
    /**
     * 计算 预计最早开始时间 和 预计最早结束时间
     * scheduledStartTime 预计最早开始时间
     * scheduledEndTime 预计最早结束时间
     */
    computedTime() {
      if (!this.defaultConfig) return
      const startTime = this.defaultConfig.startTime
      for (let i = 0; i < this.flowMainData.length; i++) {
        const node = this.flowMainData[i]
        if (i === 0) {
          node.scheduledStartTime = startTime
        } else {
          const preNode = this.flowMainData[i - 1]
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
          node.scheduledEndTime = this.calculateEndTime(
            node.scheduledStartTime,
            node.workDuration
          )
        } else {
          this.computedBranchTime(node.scheduledStartTime, node)
        }
        // 如果计算完了最后一个节点，开始反向计算
        if (i === this.flowMainData.length - 1) {
          const endTime = this.flowMainData[i].scheduledEndTime
          this.computedReverseTime(endTime)
        }
      }
    },
    /**
     * 根据startTime和工期计算结束时间
     */
    calculateEndTime(startTime: string, durationHours: string | number) {
      const start = new Date(startTime)
      let hoursRemaining =
        typeof durationHours === 'string'
          ? parseInt(durationHours)
          : durationHours

      // 定义检查是否为工作日的函数
      const isWorkDay = (date: Date) => {
        const day = date.getDay()
        const isWeekend = day === 6 || day === 0 // 0是周日，6是周六
        const currentDate = date.toISOString().split('T')[0]
        const isHoliday = this.unWageMaps![currentDate] === 1
        const isHolidayWork = this.defaultConfig?.holidayCfg?.includes(
          HolidayEnum.Holiday
        )
        const isWeekendWork = this.defaultConfig?.holidayCfg?.includes(
          HolidayEnum.Weekend
        )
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
    },
    // 计算分支的时间，传入开始时间，计算所有分支时间和周期
    computedBranchTime(startTime: string, branch: any) {
      const allGroupDurationArr: number[] = []
      for (let i = 0; i < branch.children.length; i++) {
        let groupDuration = 0
        const group = branch.children[i]
        group.scheduledStartTime = startTime
        for (let j = 0; j < group.children.length; j++) {
          const card = group.children[j]
          // 时间累加
          groupDuration += Number(card.workDuration) || 0
          if (j === 0) {
            card.scheduledStartTime = startTime
          } else {
            const preCard = group.children[j - 1]
            card.scheduledStartTime = preCard.scheduledEndTime
          }
          card.scheduledEndTime = this.calculateEndTime(
            card.scheduledStartTime,
            card.workDuration
          )
        }
        // 每次循环结束之后，将groupDuration的值赋值给estimatedDuration
        group.workDuration = groupDuration
        group.scheduledEndTime = this.calculateEndTime(
          group.scheduledStartTime,
          group.workDuration
        )
        allGroupDurationArr.push(groupDuration)
      }
      // branch 结束之后，计算最大周期
      branch.workDuration = Math.max(...allGroupDurationArr)
      branch.scheduledEndTime = this.calculateEndTime(
        startTime,
        branch.workDuration
      )
    },
    /**
     * 计算 预计最晚开始时间 和 预计最晚结束时间
     * scheduledLastStartTime 预计最晚开始时间
     * scheduledLastEndTime 预计最晚结束时间
     */
    computedReverseTime(endTime: string) {
      const arrLength = this.flowMainData.length
      for (let i = arrLength - 1; i >= 0; i--) {
        const node = this.flowMainData[i]
        if (i === arrLength - 1) {
          node.scheduledLastEndTime = endTime
        } else {
          const preNode = this.flowMainData[i + 1]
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
          node.scheduledLastStartTime = this.calculateStartTime(
            node.scheduledLastEndTime,
            node.workDuration
          )
        } else {
          this.computedBranchReverseTime(node.scheduledLastEndTime, node)
        }
      }
    },
    /**
     * 根据预期结束时间（scheduledLastEndTime）和工期计算预计开始时间（scheduledLastStartTime）
     */
    calculateStartTime(endTime: string, durationHours: string | number) {
      const end = new Date(endTime)
      let hoursRemaining =
        typeof durationHours === 'string'
          ? parseInt(durationHours)
          : durationHours

      // 定义检查是否为工作日的函数
      const isWorkDay = (date: Date) => {
        const day = date.getDay()
        const isWeekend = day === 6 || day === 0 // 0是周日，6是周六
        const currentDate = date.toISOString().split('T')[0]
        const isHoliday = this.unWageMaps![currentDate] === 1
        const isHolidayWork = this.defaultConfig?.holidayCfg?.includes(
          HolidayEnum.Holiday
        )
        const isWeekendWork = this.defaultConfig?.holidayCfg?.includes(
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
    },
    /**
     * 根据endtime计算分支、及分支内部的group、card的预计最晚开始时间（scheduledLastStartTime）
     */
    computedBranchReverseTime(endTime: string, branch: any) {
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
            card.scheduledLastEndTime = preCard.scheduledLastStartTime
          }
          card.scheduledLastStartTime = this.calculateStartTime(
            card.scheduledLastEndTime,
            card.workDuration
          )
        }
        group.scheduledLastStartTime = this.calculateStartTime(
          endTime,
          group.workDuration
        )
      }
      branch.scheduledLastStartTime = this.calculateStartTime(
        endTime,
        branch.workDuration
      )
    },
    // 计算所有分支状态
    computedStatus() {
      for (let i = 0; i < this.flowMainData.length; i++) {
        const node = this.flowMainData[i]
        if (node.groupType === GroupTypeEnum.BRANCH) {
          // 循环group
          for (let j = 0; j < node.children.length; j++) {
            const group = node.children[j]
            const isAllCardCompleted = group.children.every((card: any) => {
              return card.nodeStatus === StatusEnum.COMPLETE
            })
            group.nodeStatus = isAllCardCompleted
              ? StatusEnum.COMPLETE
              : StatusEnum.UN_START
          }
          const isAllGroupCompleted = node.children.every((group: any) => {
            return group.nodeStatus === StatusEnum.COMPLETE
          })
          node.nodeStatus = isAllGroupCompleted
            ? StatusEnum.COMPLETE
            : StatusEnum.UN_START
        }
      }
    },
  },
})

// Need to be used outside the setup
export function useWorkFlowStoreWithOut() {
  return useWorkFlowStore(store)
}
