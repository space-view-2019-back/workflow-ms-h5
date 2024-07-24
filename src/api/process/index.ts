import http from '@/utils/request'
import { StatusEnum } from '@/views/flow/types'

import {
  BasicModel,
  CopyProcess,
  ProcessInfo,
  QueryParams,
  RemoveBranch,
  SaveOrUpdateResult,
} from './types'

/**
 * 添加或修改流程
 */
export function saveOrUpdate(
  data: Partial<SaveOrUpdateResult>
): Promise<BasicModel<SaveOrUpdateResult>> {
  return http.post('/process/saveOrUpdate', data)
}

/**
 * 获取所有流程
 */
export function getListPageApi(data: QueryParams): Promise<BasicModel<any>> {
  return http.post('/process/getListPage', {
    ...data,
    current: 1,
    size: 5000,
  })
}

/**
 * 删除流程
 */
export function removeProcessApi(id: string): Promise<BasicModel<any>> {
  return http.postForm('/process/remove', {
    processId: id,
  })
}

/**
 * 复制流程
 */
export function copyProcess(
  data: Partial<CopyProcess>
): Promise<BasicModel<SaveOrUpdateResult>> {
  return http.post('/process/copy', data)
}

/**
 * 根据ID获取流程
 */
export function getProcessById(
  processId: string
): Promise<BasicModel<SaveOrUpdateResult>> {
  return http.postForm('/process/getProcessById', {
    processId,
  })
}

/**
 * 删除分支
 */
export function removeBranch(data: RemoveBranch): Promise<BasicModel<any>> {
  return http.post('/processNode/removeBranch', data)
}

/**
 * 更新计算时间
 */
export function updateCalcTimeApi(
  calcHour: number,
  nodeId: string
): Promise<BasicModel<any>> {
  return http.post('/processNode/updateCalcTime', {
    calcHour,
    nodeId,
  })
}

/**
 * 获取流程更新时间
 */
export function getProcessTimeApi(
  processId: string
): Promise<BasicModel<ProcessInfo>> {
  return http.postForm('/process/getProcessTime', {
    processId,
  })
}

/**
 * 修改流程状态
 * @param dataId 流程id
 */
export function changeStatusApi(
  dataId: string,
  status: StatusEnum
): Promise<BasicModel<any>> {
  return http.post('/process/changeStatus', {
    dataId,
    status,
  })
}
