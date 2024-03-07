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
 * 登录用户信息
 */
export interface UserInfo {
  createTime: string;
  id: string;
  mobile: string;
  nickname: string;
  onLine: boolean;
  password: string;
  role: string;
  status: number;
  techGroup: string;
  username: string;
}

export interface ShowConfig {
  hide: boolean;
  idList: any[];
}

export interface WorkTypeSave {
  id: number;
  name: string;
  parentId: number;
}

export interface WorkTypeSwap {
  swapId: number | string;
  topId: number | string;
}

interface WorkTimeUpdateRecord {
  recordType: 1 | 2;
  signKey: string;
  typeId: number;
  workDate: string;
  workTime: number;
}

interface IChildren {
  id: string;
  parentId: string;
  name: string;
  createUser: string;
  createTime: string;
  sort: number;
  level: number;
  show: any;
  path: string;
  children: IChildren[];
}

export interface WorkTypeList {
  id: string;
  parentId: string;
  name: string;
  createUser: string;
  createTime: string;
  sort: number;
  level: number;
  show: any;
  path: string;
  children: IChildren[];
  removeLoading?: boolean;
}


interface WorkTimeRecordDetail {
  groupName: string;
  model: boolean;
  detailList: DetailList2[];
}

interface DetailList2 {
  mainName: string;
  subName?: null | string | string;
  workTime?: number;
  reqId?: string;
  styleId: string;
  delete: boolean;
  signKey?: string;
  recordType: number;
  detailList: DetailList[];
}

interface DetailList {
  mainName: string;
  subName: string;
  workTime: number;
  reqId: string;
  styleId: string;
  delete: boolean;
  signKey: string;
  recordType: number;
  detailList?: any;
}

export interface WorkTimeAddStyleRecord {
  description?: string;
  styleId?: number;
  typeId?: number;
  workDate?: string;
}
