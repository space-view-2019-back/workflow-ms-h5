import {defineStore} from 'pinia';
import {store} from '@/store';
import dateUtil from '@/utils/dateUtil';

interface State {
    perspectiveMode: boolean;
    defaultConfig: any;
    flowMainData: any;
    endTime: string;
}

export const useWorkFlowStore = defineStore({
    id: 'work-flow',
    state: (): State => ({
        perspectiveMode: false, // false-普通模式 true-透视模式
        defaultConfig: null,
        flowMainData: [],
        endTime: ''
    }),
    getters: {
        getFlowMainData(): any {
            return this.flowMainData || [];
        }
    },
    actions: {
        setInitState() {
            this.perspectiveMode = false;
            this.defaultConfig = null;
            this.flowMainData = [];
            this.endTime = '';
        },
        setPerspectiveMode(value: boolean) {
            this.perspectiveMode = value;
        },
        setDefaultConfig(value: any) {
            this.defaultConfig = value;
        },
        setFlowMainData(value: any) {
            this.flowMainData = value;
        },
        setEndTime(value: string) {
            this.endTime = value;
        },
        computedTime() {
            const startTime = this.defaultConfig.startTime;
            for (let i = 0; i < this.flowMainData.length; i++) {
                const node = this.flowMainData[i];
                if (i === 0) {
                    node.times.estimatedEarliestStartTime = startTime;
                    node.times.estimatedLatestStartTime = startTime; //
                } else {
                    const preNode = this.flowMainData[i - 1];
                    node.times.estimatedEarliestStartTime =
                        preNode.times.estimatedEarliestEndTime;
                    node.times.estimatedLatestStartTime =
                        preNode.times.estimatedEarliestEndTime; //
                }
                if (node.type === 'card') {
                    const date = node.times.estimatedEarliestStartTime;
                    const seconds =
                        node.estimatedDuration.days * 3600 * 24 +
                        node.estimatedDuration.hours * 3600;
                    node.times.estimatedEarliestEndTime = dateUtil.plusSecond(
                        date,
                        seconds,
                        'string'
                    );
                    node.times.estimatedLatestEndTime =
                        node.times.estimatedEarliestEndTime; //
                } else {
                    this.computedBranchTime(node.times.estimatedEarliestStartTime, node);
                }
            }
        },
        // 计算分支的时间，传入开始时间，计算所有分支时间和周期
        computedBranchTime(startTime: string, branch: any) {
            const allGroupDurationArr = [];
            for (let i = 0; i < branch.children.length; i++) {
                let groupDuration = 0;
                const group = branch.children[i];
                group.times.estimatedEarliestStartTime = startTime;
                group.times.estimatedLatestStartTime = startTime; //
                for (let j = 0; j < group.children.length; j++) {
                    const card = group.children[j];
                    groupDuration +=
                        card.estimatedDuration.days * 24 + card.estimatedDuration.hours;
                    if (j === 0) {
                        card.times.estimatedEarliestStartTime = startTime;
                        card.times.estimatedLatestStartTime = startTime; //
                    } else {
                        const preCard = group.children[j - 1];
                        card.times.estimatedEarliestStartTime =
                            preCard.times.estimatedEarliestEndTime;
                        card.times.estimatedLatestStartTime =
                            preCard.times.estimatedEarliestEndTime; //
                    }
                    const date = card.times.estimatedEarliestStartTime;
                    const seconds =
                        card.estimatedDuration.days * 3600 * 24 +
                        card.estimatedDuration.hours * 3600;
                    card.times.estimatedEarliestEndTime = dateUtil.plusSecond(
                        date,
                        seconds,
                        'string'
                    );
                    card.times.estimatedLatestEndTime =
                        card.times.estimatedEarliestEndTime; //
                }
                // 每次循环结束之后，将groupDuration的值赋值给estimatedDuration
                group.estimatedDuration.days = Math.floor(groupDuration / 24);
                group.estimatedDuration.hours = groupDuration % 24;
                const date = startTime;
                const seconds =
                    group.estimatedDuration.days * 3600 * 24 +
                    group.estimatedDuration.hours * 3600;
                group.times.estimatedEarliestEndTime = dateUtil.plusSecond(
                    date,
                    seconds,
                    'string'
                );
                group.times.estimatedLatestEndTime =
                    group.times.estimatedEarliestEndTime; //
                allGroupDurationArr.push(groupDuration);
            }
            // branch 结束之后，计算最大周期
            const maxGroupDuration = Math.max(...allGroupDurationArr);
            branch.estimatedDuration.days = Math.floor(maxGroupDuration / 24);
            branch.estimatedDuration.hours = maxGroupDuration % 24;
            const date = startTime;
            const seconds =
                branch.estimatedDuration.days * 3600 * 24 +
                branch.estimatedDuration.hours * 3600;
            branch.times.estimatedEarliestEndTime = dateUtil.plusSecond(
                date,
                seconds,
                'string'
            );
            branch.times.estimatedLatestEndTime = branch.times.estimatedEarliestEndTime;
        }
    }
});

// Need to be used outside the setup
export function useWorkFlowStoreWithOut() {
    return useWorkFlowStore(store);
}
