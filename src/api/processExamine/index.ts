import http from '@/utils/request'

import { BasicModel, ProcessAssignListRES } from './types'

/**
 * 审批节点
 */
export function getProcessApplyList(
  data: any
): Promise<BasicModel<ProcessAssignListRES>> {
  return http.post('/processNode/apply', data)
}

/**
 * 我的节点
 */
export function getProcessAssignList(
  data: any
): Promise<BasicModel<ProcessAssignListRES>> {
  return http.post('/processNode/assign', data)
}

/**
 * 我的节点
 */
export function geCompleteNode(): Promise<BasicModel<ProcessAssignListRES>> {
  return http.post('/processNode/complete')
}
