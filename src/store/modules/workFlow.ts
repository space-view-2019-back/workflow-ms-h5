import { UserCascaderList } from '@/api/auth/types'
import {
  HolidayEnum,
  ProcessInfo,
  SaveOrUpdateResult,
} from '@/api/process/types'
import { store } from '@/store'
import EventBus from '@/utils/eventbus'
import { getSnowFlakeId } from '@/utils/idUtils'
import { Card } from '@/views/flow/hooks'
import { defineStore } from 'pinia'

type UserMap = Record<
  string,
  {
    label: string
    value: string
    techGroup: string
    ids: string[]
  }
>

interface State {
  randomKey: string
  perspectiveMode: boolean
  defaultConfig: SaveOrUpdateResult | null
  defaultChildConfig: SaveOrUpdateResult | null // 只有在FlowNodeData模式的查看模式情况下，设置为null
  currentFlow: 'flowMainData' | 'flowChildData' | 'FlowNodeData' // 主流程 | 节点关联流程 | 节点关联节点
  currentNode: Card | null // 用于记录主分支在关联流程或节点展示时的节点
  currentJoinNodeId: string // FlowNodeData 模式下，存储关联节点的joinNodeId, 点击的节点
  currentJoinNodeIds: Array<string> // 查看节点关联节点信息时，把当前所有关联的节点id都带过去
  flowMainData: any
  flowChildData: any
  endTime: string
  endTimeChild: string
  processInfo: ProcessInfo | null
  childProcessInfo: ProcessInfo | null
  unWageMaps: null | Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend> // 1-法定假日 2-周末
  userGroupList: OptionsType[] // 专业组
  systemGroupList: OptionsType[] // 分系统
  styleList: OptionsType[] // 型号
  roleList: OptionsType[]
  nodeDelayList: OptionsType[]
  userList: UserCascaderList[] // 用户列表
  isDrawerOpen: boolean
  userIdInfoMaps: UserMap
}

export const useWorkFlowStore = defineStore({
  id: 'work-flow',
  state: (): State => ({
    randomKey: '', // 随机的key值，用于拖拽时，数据不变时强制刷新dom
    perspectiveMode: true, // false-普通模式 true-透视模式
    defaultConfig: null,
    defaultChildConfig: null,
    currentFlow: 'flowMainData',
    currentNode: null,
    currentJoinNodeId: '',
    currentJoinNodeIds: [],
    flowMainData: [],
    flowChildData: [],
    endTime: '',
    endTimeChild: '',
    processInfo: null,
    childProcessInfo: null,
    unWageMaps: null,
    userGroupList: [],
    systemGroupList: [],
    styleList: [],
    roleList: [],
    nodeDelayList: [],
    userList: [],
    isDrawerOpen: false,
    userIdInfoMaps: {},
  }),
  getters: {
    // 节点关联另一个流程的节点，则被关联的节点所在的流程不能编辑
    isJoinNodeWatchOnly(): boolean {
      return this.currentFlow === 'FlowNodeData' && !this.defaultChildConfig
    },
    getFlowData(): any {
      if (this.currentFlow === 'flowMainData') {
        return this.flowMainData || []
      } else {
        return this.flowChildData || []
      }
    },
    getFlowName(): string {
      if (this.currentFlow === 'flowMainData') {
        return this.defaultConfig?.name || ''
      } else {
        return `${this.defaultConfig?.name || ''} / ${this.defaultChildConfig?.name}`
      }
    },
    getConfig(): SaveOrUpdateResult {
      if (this.currentFlow === 'flowMainData') {
        return this.defaultConfig!
      } else {
        return this.defaultChildConfig!
      }
    },
    getProcessInfo(): ProcessInfo | null {
      if (this.currentFlow === 'flowMainData') {
        return this.processInfo
      } else {
        return this.childProcessInfo
      }
    },
  },
  actions: {
    setRandomKey(value?: string) {
      this.randomKey = value || getSnowFlakeId()
    },
    setCurrentFlow(value: 'flowMainData' | 'flowChildData' | 'FlowNodeData') {
      this.currentFlow = value
    },
    setInitState() {
      if (this.currentFlow === 'flowMainData') {
        this.isDrawerOpen = false
        this.perspectiveMode = true
        this.defaultConfig = null
        this.flowMainData = []
        this.endTime = ''
      } else {
        this.isDrawerOpen = false
        this.defaultChildConfig = null
        this.flowChildData = []
        this.endTimeChild = ''
      }
    },
    setPerspectiveMode(value: boolean) {
      this.perspectiveMode = value
    },
    setDefaultConfig(value: SaveOrUpdateResult | null) {
      if (this.currentFlow === 'flowMainData') {
        this.defaultConfig = value
      } else {
        this.defaultChildConfig = value
      }
    },
    setCurrentNode(card: Card | null) {
      this.currentNode = card
    },
    setCurrentJoinNodeId(value: string) {
      this.currentJoinNodeId = value
    },
    setCurrentJoinNodeIds(value: string[]) {
      this.currentJoinNodeIds = value
    },
    setFlowMainData(value: any, isInitSort: boolean = true) {
      this.setRandomKey()
      if (this.currentFlow === 'flowMainData') {
        this.flowMainData = value
      } else {
        this.flowChildData = value
      }
      // 重新初始化拖拽事件
      isInitSort && EventBus.$emit('initSortable')
    },
    setProcessInfo(value: ProcessInfo) {
      if (this.currentFlow === 'flowMainData') {
        this.processInfo = value
        // 如果流程结束时间有值，则更新默认配置的结束时间
        if (this.defaultConfig) {
          this.defaultConfig.endTime =
            value?.processEndTime || this.defaultConfig.endTime
          this.defaultConfig.updateTime =
            value?.processUpdateTime || this.defaultConfig.updateTime
        }
      } else {
        this.childProcessInfo = value
        // 如果流程结束时间有值，则更新默认配置的结束时间
        if (this.defaultChildConfig) {
          this.defaultChildConfig.endTime =
            value?.processEndTime || this.defaultChildConfig.endTime
          this.defaultChildConfig.updateTime =
            value?.processUpdateTime || this.defaultChildConfig.updateTime
        }
      }
    },
    setEndTime(value: string) {
      if (this.currentFlow === 'flowMainData') {
        this.endTime = value
      } else {
        this.endTimeChild = value
      }
    },
    setUnWageList(
      value: null | Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend>
    ) {
      this.unWageMaps = value
    },
    setUserGroupList(value: OptionsType[]) {
      this.userGroupList = value
    },
    setSystemGroupList(value: OptionsType[]) {
      this.systemGroupList = value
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
    setUserList(value: UserCascaderList[]) {
      this.userList = value
    },
    setDrawerOpen(value: boolean) {
      this.isDrawerOpen = value
    },
    setUserIdInfoMaps(value: UserMap) {
      this.userIdInfoMaps = value
    },
  },
})

// Need to be used outside the setup
export function useWorkFlowStoreWithOut() {
  return useWorkFlowStore(store)
}
