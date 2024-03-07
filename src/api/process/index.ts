import http from '@/utils/request'

import {
  BasicModel,
  CopyProcess,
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
