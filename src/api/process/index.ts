import request from '@/utils/request';
import qs from 'qs';
import {
  BasicModel,
  saveOrUpdate,
  QueryParams,
  SaveOrUpdateResult,
  CopyProcess,
  RemoveBranch
} from './types';

/**
 * 添加或修改流程
 */
export function saveOrUpdate(
  data: Partial<SaveOrUpdateResult>
): Promise<BasicModel<SaveOrUpdateResult>> {
  return request({
    url: '/process/saveOrUpdate',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    }
  });
}

/**
 * 获取所有流程
 */
export function getListPageApi(data: QueryParams): Promise<BasicModel<any>> {
  return request({
    url: '/process/getListPage',
    method: 'post',
    data: { ...data, current: 1, size: 5000 },
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    }
  });
}

/**
 * 删除流程
 */
export function removeProcessApi(id: string): Promise<BasicModel<any>> {
  return request({
    url: '/process/remove',
    method: 'post',
    data: qs.stringify({ processId: id }, { arrayFormat: 'brackets' }),
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
    }
  });
}

/**
 * 复制流程
 */
export function copyProcess(
  data: Partial<CopyProcess>
): Promise<BasicModel<SaveOrUpdateResult>> {
  return request({
    url: '/process/copy',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    }
  });
}

/**
 * 根据ID获取流程
 */
export function getProcessById(
  processId: string
): Promise<BasicModel<SaveOrUpdateResult>> {
  return request({
    url: '/process/getProcessById',
    method: 'post',
    data: qs.stringify({ processId }, { arrayFormat: 'brackets' }),
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
    }
  });
}

/**
 * 删除分支
 */
export function removeBranch(data: RemoveBranch): Promise<BasicModel<any>> {
  return request({
    url: '/processNode/removeBranch',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    }
  });
}
