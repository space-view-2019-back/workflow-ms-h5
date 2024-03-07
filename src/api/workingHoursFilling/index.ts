import http from '@/utils/request'

import {
  ShowConfig,
  UserInfo,
  WorkTimeAddStyleRecord,
  WorkTimeRecordDetail,
  WorkTimeUpdateRecord,
  WorkTypeList,
  WorkTypeSave,
  WorkTypeSwap,
} from './types'

interface BaseRES<T> {
  success: boolean
  code?: any
  msg?: any
  info: T
}

/**
 * 工作分类列表查询
 */
export function workTypeList(
  showHide = false
): Promise<BaseRES<WorkTypeList[]>> {
  return http.post('/workType/list', {
    showHide,
  })
}

/**
 * 工作分类型号列表
 */
export function workTypeModelList(): Promise<UserInfo> {
  return http.get('/workType/modelList')
}

/**
 * 工作分类型号新增
 */
export function workTypeSave(data: WorkTypeSave): Promise<BaseRES> {
  return http.post('/workType/save', data)
}

/**
 * 工作分类-删除
 */
export function workTypeRemove(id: number | string): Promise<UserInfo> {
  return http.post('/workType/remove?id=' + id)
}

/**
 * 显示/隐藏(批量)
 */
export function showConfig(data: ShowConfig): Promise<BaseRES> {
  return http.post('/workType/showConfig', data)
}

/**
 * 交换工作类型位置
 */
export function workTypeSwap(data: WorkTypeSwap): Promise<BaseRES> {
  return http.post('/workType/sortSwap', data)
}

/**
 * 获取填报统计(月)
 */
export function workTimeRecordTotal(data: {
  date: string
  userId: number | undefined
}): Promise<BaseRES> {
  return http.post('/workTime/recordTotal', data)
}

/**
 * 获取填报详情（日）
 */
export function workTimeRecordDetail(data: {
  date: string | number
  userId?: number | undefined
}): Promise<BaseRES<WorkTimeRecordDetail>> {
  return http.post('/workTime/recordDetail', data)
}

/**
 * 修改填报记录
 */
export function workTimeUpdateRecord(
  data: WorkTimeUpdateRecord
): Promise<BaseRES<WorkTimeRecordDetail>> {
  return http.post('/workTime/updateRecord', data)
}

/**
 * 新增型号填报记录
 */
export function workTimeAddStyleRecord(
  data: WorkTimeAddStyleRecord
): Promise<BaseRES<WorkTimeRecordDetail>> {
  return http.post('/workTime/addStyleRecord', data)
}
