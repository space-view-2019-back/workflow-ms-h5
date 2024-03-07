/**
 * 节点操作类型
 */
export enum StatusEnum {
  UN_START = 1, // 未启动
  START = 2, // 已启动
  APPLY = 3, // 审核中
  COMPLETE = 4, // 完成
  DELAY = 5, // 延误
  REJECT = 6, // 拒绝
}

/**
 * 节点操作类型
 */
export enum AccessStatusEnum {
  NO_ACCESS, // 不接入
  ACCESS, // 接入
}

/**
 * 节点操作类型
 */
export enum NodeOperateTypeEnum {
  TECHNOLOGY = 1,
  QUALITY = 2,
  MILEPOST = 3,
  BRANCH = 'branch',
}

export type statusKeys = 1 | 2 | 3 | 4 | 5 | 6

export type statusWarningKeys = 1 | 2 | 3 | 4

/**
 * 节点类型枚举
 */
export enum NodeTypeEnum {
  DEFAULT = -1,
  TECHNOLOGY = 1,
  QUALITY = 2,
  MILEPOST = 3,
}

/**
 * 专业组类型枚举
 */
export enum TechGroupTypeEnum {
  TRIANGLE = 'triangle',
  STAR = 'star',
  SQUARE = 'square',
}

/**
 * 分组类型枚举
 */
export enum GroupTypeEnum {
  GROUP = 'group',
  BRANCH = 'branch',
  CARD = 'card',
}

export enum RoleEnum {
  SYS_MANAGE = 'sys_manage', // 配管人员
  PROCESS_PREVIEW = 'process_preview', // 监控人
  NODE_APPROVE = 'node_approve', // 节点审核人
  NODE_DUTY = 'node_duty', // 节点责任人
  COMMON = 'common_user', //
}
