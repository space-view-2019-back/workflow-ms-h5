import request from '@/utils/request';
import {
  UserInfo,
  ShowConfig,
  WorkTypeSave,
  WorkTypeSwap,
  WorkTimeUpdateRecord,
  WorkTypeList,
  WorkTimeRecordDetail,
  WorkTimeAddStyleRecord
} from './types';
interface BaseRES<T> {
  success: boolean;
  code?: any;
  msg?: any;
  info: T;
}

/**
 * 工作分类列表查询
 */
export function workTypeList(showHide = false): Promise<BaseRES<WorkTypeList []>> {
  return request({
    url: '/workType/list',
    method: 'POST',
    data: {
      showHide
    }
  });
}

/**
 * 工作分类型号列表
 */
export function workTypeModelList(): Promise<UserInfo> {
  return request({
    url: '/workType/modelList',
    method: 'GET'
  });
}

/**
 * 工作分类型号新增
 */
export function workTypeSave(data: WorkTypeSave): Promise<BaseRES> {
  return request({
    url: '/workType/save',
    method: 'POST',
    data
  });
}

/**
 * 工作分类-删除
 */
export function workTypeRemove(id: number | string): Promise<UserInfo> {
  return request({
    url: '/workType/remove?id=' + id,
    method: 'POST'
  });
}

/**
 * 显示/隐藏(批量)
 */
export function showConfig(data: ShowConfig): Promise<BaseRES> {
  return request({
    url: '/workType/showConfig',
    method: 'POST',
    data
  });
}

/**
 * 交换工作类型位置
 */
export function workTypeSwap(data: WorkTypeSwap): Promise<BaseRES> {
  return request({
    url: '/workType/sortSwap',
    method: 'POST',
    data
  });
}

/**
 * 获取填报统计(月)
 */
export function workTimeRecordTotal(data: {
  date: string;
  userId: number | undefined;
}): Promise<BaseRES> {
  return request({
    url: '/workTime/recordTotal',
    method: 'POST',
    data
  });
}

/**
 * 获取填报详情（日）
 */
export function workTimeRecordDetail(data: {
  date: string | number;
  userId?: number | undefined;
}): Promise<BaseRES<WorkTimeRecordDetail>> {
  return request({
    url: '/workTime/recordDetail',
    method: 'POST',
    data
  });
}

/**
 * 修改填报记录
 */
export function workTimeUpdateRecord(
  data: WorkTimeUpdateRecord
): Promise<BaseRES<WorkTimeRecordDetail>> {
  return request({
    url: '/workTime/updateRecord',
    method: 'POST',
    data
  });
}



/**
 * 新增型号填报记录
 */
export function workTimeAddStyleRecord(
  data: WorkTimeAddStyleRecord
): Promise<BaseRES<WorkTimeRecordDetail>> {
  return request({
    url: '/workTime/addStyleRecord',
    method: 'POST',
    data
  });
}


