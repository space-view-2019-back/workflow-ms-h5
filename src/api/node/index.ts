import request from '@/utils/request'
import { AccessStatusEnum } from '@/views/flow/types'
import qs from 'qs'
import { BasicModel, NodeLogsType, Operation } from './types'

/**
 * 获取流程节点列表
 */
export function getNodeListApi(id: string): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/getList',
    method: 'post',
    data: qs.stringify({ processId: id }, { arrayFormat: 'brackets' }),
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
  })
}

/**
 * 保存或更新节点
 */
export function saveOrUpdateApi(data: any): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/saveOrUpdate',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}

/**
 * 添加流程节点
 */
export function saveNodeApi(data: any): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/saveNode',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}

/**
 * 删除流程节点
 */
export function removeNodeApi(id: string): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/remove',
    method: 'post',
    data: qs.stringify({ processNodeId: id }, { arrayFormat: 'repeat' }),
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
  })
}

/**
 * 批量保存流程节点
 */
export function updateNodeListApi(data: any): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/updateNodeList',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}

/**
 * 批量保存流程节点
 */
export function operationApi(data: Operation): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/operation',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}

/**
 * 批量保存流程节点
 */
export function getNodeLogsApi(
  id: string
): Promise<BasicModel<NodeLogsType[]>> {
  return request({
    url: '/processNode/getNodeLogs',
    method: 'post',
    data: qs.stringify({ processNodeId: id }, { arrayFormat: 'repeat' }),
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
  })
}

/**
 * 获取节点更新时间
 */
export function getNodeUpdateTime(id: string): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/getDetail',
    method: 'post',
    data: qs.stringify({ processNodeId: id }, { arrayFormat: 'brackets' }),
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
  })
}

/**
 * 设置节点的接入状态
 */
export function setNodeAccessApi(
  accessStatus: AccessStatusEnum,
  nodeId: string
): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/setNodeAccess',
    method: 'post',
    data: {
      accessStatus,
      nodeId,
    },
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}
