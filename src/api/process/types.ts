/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean;
  info: T;
  msg?: string;
  code?: string;
}

/**
 * 保存或更新流程
 */
export interface saveOrUpdate {
  defApplyUserId: string;
  id?: string;
  name: string;
  startTime: string;
  style: string | Array<string>;
  techGroup: string;
  starDesc: string;
  squareDesc: string;
  triangleDesc: string;
}

/**
 * 保存或更新流程结果
 */
export interface SaveOrUpdateResult extends saveOrUpdate {
  createUserId: string;
  createTime: string;
  updateUserId: string;
  updateTime: string;
  delLoading?: boolean;
  handleLoading?: boolean;
}

/**
 * 获取流程列表
 */
export interface QueryParams {
  style: string | null;
  techGroup: string | null;
  name: string | null;
  status: string | null;
}

export interface CopyProcess extends SaveOrUpdateResult {
  sourceId: string;
}

export interface RemoveBranch {
  branchId: string;
  saveCardIds: string[];
}
