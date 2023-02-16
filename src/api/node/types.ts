/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean;
  info: T;
  msg?: string;
  code?: string;
}

export interface Operation {
  description?: string;
  nodeId: string;
  nodeStatus: number;
}

export interface NodeLogsType {
  id: string;
  nodeId: string;
  processId: string;
  logType: number;
  description?: any;
  createUserId: string;
  beforeValue: string;
  nowValue: string;
  createTime: string;
  betweenTime?: any;
}
