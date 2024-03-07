import http from '@/utils/request'
import { AccessStatusEnum } from '@/views/flow/types'

import { BasicModel, NodeLogsType, Operation } from './types'

/**
 * 获取流程节点列表
 */
export function getNodeListApi(id: string): Promise<BasicModel<any>> {
  return http.postForm('/processNode/getList', { processId: id })
}

/**
 * 保存或更新节点
 */
export function saveOrUpdateApi(data: any): Promise<BasicModel<any>> {
  return http.post('/processNode/saveOrUpdate', data)
}

/**
 * 添加流程节点
 */
export function saveNodeApi(data: any): Promise<BasicModel<any>> {
  return http.post('/processNode/saveNode', data)
}

/**
 * 删除流程节点
 */
export function removeNodeApi(id: string): Promise<BasicModel<any>> {
  return http.postForm('/processNode/remove', { processNodeId: id })
}

/**
 * 批量保存流程节点
 */
export function updateNodeListApi(data: any): Promise<BasicModel<any>> {
  return http.post('/processNode/updateNodeList', data)
}

/**
 * 批量保存流程节点
 */
export function operationApi(data: Operation): Promise<BasicModel<any>> {
  return http.post('/processNode/operation', data)
}

/**
 * 批量保存流程节点
 */
export function getNodeLogsApi(
  id: string
): Promise<BasicModel<NodeLogsType[]>> {
  return http.postForm('/processNode/getNodeLogs', { processNodeId: id })
}

/**
 * 获取节点更新时间
 */
export function getNodeUpdateTime(id: string): Promise<BasicModel<any>> {
  return http.postForm('/processNode/getDetail', { processNodeId: id })
}

/**
 * 设置节点的接入状态
 */
export function setNodeAccessApi(
  accessStatus: AccessStatusEnum,
  nodeId: string
): Promise<BasicModel<any>> {
  return http.post('/processNode/setNodeAccess', { accessStatus, nodeId })
}
