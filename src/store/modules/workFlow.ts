import { defineStore } from 'pinia';
import { store } from '@/store';
import dateUtil from '@/utils/dateUtil';
import { User } from '@/api/auth/types';
import { SaveOrUpdateResult } from '@/api/process/types';
import { GroupTypeEnum, StatusEnum } from '@/views/flow/types';

interface State {
  perspectiveMode: boolean;
  defaultConfig: SaveOrUpdateResult | null;
  flowMainData: any;
  endTime: string;
  unWageList: null | object;
  userGroupList: OptionsType[]; // 专业组
  styleList: OptionsType[]; // 型号
  roleList: OptionsType[];
  nodeDelayList: OptionsType[];
  dutyUserList: User[]; // 责任人
  approverList: User[]; // 审核人
  isDrawerOpen: boolean;
  userIdInfoMaps: {
    [key: string]: User;
  };
}

export const useWorkFlowStore = defineStore({
  id: 'work-flow',
  state: (): State => ({
    perspectiveMode: true, // false-普通模式 true-透视模式
    defaultConfig: null,
    flowMainData: [],
    endTime: '',
    unWageList: null,
    userGroupList: [],
    styleList: [],
    roleList: [],
    nodeDelayList: [],
    dutyUserList: [],
    approverList: [],
    isDrawerOpen: false,
    userIdInfoMaps: {}
  }),
  getters: {
    getFlowMainData(): any {
      return this.flowMainData || [];
    }
  },
  actions: {
    setInitState() {
      this.isDrawerOpen = false;
      this.perspectiveMode = true;
      this.defaultConfig = null;
      this.flowMainData = [];
      this.endTime = '';
    },
    setPerspectiveMode(value: boolean) {
      this.perspectiveMode = value;
    },
    setDefaultConfig(value: SaveOrUpdateResult) {
      this.defaultConfig = value;
    },
    setFlowMainData(value: any) {
      this.flowMainData = value;
    },
    setEndTime(value: string) {
      this.endTime = value;
    },
    setUnWageList(value: null | object) {
      this.unWageList = value;
    },
    setUserGroupList(value: OptionsType[]) {
      this.userGroupList = value;
    },
    setStyleList(value: OptionsType[]) {
      this.styleList = value;
    },
    setRoleList(value: OptionsType[]) {
      this.roleList = value;
    },
    setNodeDelayList(value: OptionsType[]) {
      this.nodeDelayList = value;
    },
    setDutyUserList(value: User[]) {
      this.dutyUserList = value;
    },
    setApproverList(value: User[]) {
      this.approverList = value;
    },
    setDrawerOpen(value: boolean) {
      this.isDrawerOpen = value;
    },
    setUserIdInfoMaps(value: { [key: string]: User }) {
      this.userIdInfoMaps = value;
    },
    computedTime() {
      if (!this.defaultConfig) return;
      const startTime = this.defaultConfig.startTime;
      for (let i = 0; i < this.flowMainData.length; i++) {
        const node = this.flowMainData[i];
        if (i === 0) {
          node.scheduledStartTime = startTime;
        } else {
          const preNode = this.flowMainData[i - 1];
          node.scheduledStartTime = preNode.scheduledEndTime;
        }
        if (node.groupType === 'card') {
          const date = node.scheduledStartTime;
          const seconds = node.workDuration * 3600;
          node.scheduledEndTime = dateUtil.plusSecond(date, seconds, 'string');
        } else {
          this.computedBranchTime(node.scheduledStartTime, node);
        }
        // 如果计算完了最后一个节点，开始反向计算
        if (i === this.flowMainData.length - 1) {
          const endTime = this.flowMainData[i].scheduledEndTime;
          this.computedReverseTime(endTime);
        }
      }
    },
    // 计算分支的时间，传入开始时间，计算所有分支时间和周期
    computedBranchTime(startTime: string, branch: any) {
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
    },
    computedReverseTime(endTime: string) {
      const arrLength = this.flowMainData.length;
      for (let i = arrLength - 1; i >= 0; i--) {
        const node = this.flowMainData[i];
        if (i === arrLength - 1) {
          node.scheduledLastEndTime = endTime;
        } else {
          const preNode = this.flowMainData[i + 1];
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
          this.computedBranchReverseTime(node.scheduledLastEndTime, node);
        }
      }
    },
    computedBranchReverseTime(endTime: string, branch: any) {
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
      branch.scheduledLastStartTime = dateUtil.plusSecond(
        date,
        -seconds,
        'string'
      );
    },
    // 计算所有分支状态
    computedStatus() {
      for (let i = 0; i < this.flowMainData.length; i++) {
        const node = this.flowMainData[i];
        if (node.groupType === GroupTypeEnum.BRANCH) {
          // 循环group
          for (let j = 0; j < node.children.length; j++) {
            const group = node.children[j];
            const isAllCardCompleted = group.children.every((card: any) => {
              return card.nodeStatus === StatusEnum.COMPLETE;
            });
            group.nodeStatus = isAllCardCompleted
              ? StatusEnum.COMPLETE
              : StatusEnum.UN_START;
          }
          const isAllGroupCompleted = node.children.every((group: any) => {
            return group.nodeStatus === StatusEnum.COMPLETE;
          });
          node.nodeStatus = isAllGroupCompleted
            ? StatusEnum.COMPLETE
            : StatusEnum.UN_START;
        }
      }
    }
  }
});

// Need to be used outside the setup
export function useWorkFlowStoreWithOut() {
  return useWorkFlowStore(store);
}
