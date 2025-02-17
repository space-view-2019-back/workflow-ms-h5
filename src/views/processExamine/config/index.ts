import { computed } from 'vue'

/**
 * 节点按钮
 */
export const statusLabelMaps: { [key: number]: string } = {
  1: '未启动',
  2: '已启动',
  3: '审核中',
  4: '已完成',
  5: '已延迟',
  6: '已驳回',
  7: '已终止',
}

/**
 * 节点状态
 */
export const getClass = computed(() => (nodeStatus: number) => {
  switch (nodeStatus) {
    case 1:
      return 'un_start'
    case 2:
      return 'start'
    case 3:
      return 'apply'
    case 4:
      return 'complete'
    case 5:
      return 'delay'
    case 6:
      return 'reject'
    default:
      break
  }
})
