import http from '@/utils/request'

import {
  DeptListRES,
  DeptSave,
  DeptSelectListRES,
  GetDingWorkTime,
  GetDingWorkTimeRES,
  ProcessSelectList,
  ShowConfig,
  UserInfo,
  UserWorkTimeReportRES,
  WbsProgressReportData,
  WbsProgressReportRES,
  WbsReportTotal,
  WbsReportTotalRES,
  WorkTimeAddStyleRecord,
  WorkTimeRecordDetail,
  WorkTimeRecordTotal,
  WorkTimeReportTotalRES,
  WorkTimeUpdateRecord,
  WorkTypeList,
  WorkTypeModelList,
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
export function workTypeModelList(): Promise<BaseRES<WorkTypeModelList[]>> {
  return http.get('/workType/modelList')
}

/**
 * wbs进度统计报表
 */
export function wbsProgressReport(
  data: WbsProgressReportData
): Promise<BaseRES<WbsProgressReportRES[]>> {
  return http.post('/workTime/wbsProgressReport', data)
}

/**
 * 工作分类型号编辑
 */
export function workTypeUpdate(data: WorkTypeSave): Promise<BaseRES<null>> {
  return http.post('/workType/update', data)
}

/**
 * 工作分类型号新增
 */
export function workTypeSave(data: WorkTypeSave): Promise<BaseRES<null>> {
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
export function showConfig(data: ShowConfig): Promise<BaseRES<null>> {
  return http.post('/workType/showConfig', data)
}

/**
 * 交换工作类型位置
 */
export function workTypeSwap(data: WorkTypeSwap): Promise<BaseRES<null>> {
  return http.post('/workType/sortSwap', data)
}

/**
 * 获取填报统计(月)
 */
export function workTimeRecordTotal(data: {
  date: string
  userId?: number | undefined
}): Promise<BaseRES<WorkTimeRecordTotal>> {
  return http.post('/workTime/recordTotal', data)
}

/**
 * 获取填报详情（日）
 */
export function workTimeRecordDetail(data: {
  date: string | number
  userId?: number | undefined
}): Promise<BaseRES<WorkTimeRecordDetail[]>> {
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

/**
 * 获取流程选项
 */
export function processSelectList(
  styleId: string | number
): Promise<BaseRES<ProcessSelectList[]>> {
  return http.post('/process/getSelectList?styleId=' + styleId)
}

/**
 * 删除填报记录
 */
export function removeRecord(
  id: string | number
): Promise<BaseRES<ProcessSelectList[]>> {
  return http.post('/workTime/removeRecord?id=' + id)
}

/**
 * wbs工时报表
 */
export function wbsReportTotal(
  data: WbsReportTotal
): Promise<BaseRES<WbsReportTotalRES[]>> {
  return http.post('/workTime/wbsReportTotal', data)
}

/**
 * 工时分类报表
 */
export function workTimeReportTotal(
  endTime: string,
  startDate: string
): Promise<BaseRES<WorkTimeReportTotalRES[]>> {
  return http.post('/workTime/workTimeReportTotal', {
    endDate: endTime,
    startDate,
  })
}

/**
 * 单人工时报表
 */
export function userWorkTimeReport(
  userIds: string[],
  endDate: string,
  startDate: string
): Promise<BaseRES<UserWorkTimeReportRES[]>> {
  return http.post('/workTime/userWorkTimeReport', {
    endDate,
    startDate,
    userIds,
  })
}

/**
 * 保存部门信息
 */
export function deptSave(
  data: DeptSave
): Promise<BaseRES<WorkTimeReportTotalRES[]>> {
  return http.post('/dept/save', data)
}

/**
 * 保存部门信息
 */
export function deptList(): Promise<BaseRES<DeptListRES[]>> {
  return http.post('/dept/list')
}

/**
 * 删除部门
 */
export function deptRemove(
  dataId: string | number
): Promise<BaseRES<DeptListRES[]>> {
  return http.post('/dept/remove?dataId=' + dataId)
}

/**
 * 部门用户列表
 */
export function deptSelectList(): Promise<BaseRES<DeptSelectListRES[]>> {
  return http.post('/dept/selectList')
}

/**
 * 获取dd工时
 */
export function getDingWorkTime(
  data: GetDingWorkTime
): Promise<GetDingWorkTimeRES> {
  return http.post('/workTime/dingWorkTime', data)
}
