import request from '@/utils/request';

import { BasicModel, UnWageList, UnWageListResult, typeEnum } from './types';

/**
 * 获取节假日
 */
export function getUnWageListApi(
  data: UnWageList
): Promise<BasicModel<UnWageListResult>> {
  return request({
    url: '/date/getUnWageList',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    }
  });
}

/**
 * 获取选择框
 */
export function getSelectListApi(
  type: typeEnum
): Promise<BasicModel<OptionType[]>> {
  return request({
    url: '/basic/getSelectList',
    method: 'post',
    params: {
      type
    }
  });
}

/**
 * 获取系统时间
 */
export function getServerTimeApi(): Promise<BasicModel<string>> {
  return request({
    url: '/basic/getServerTime',
    method: 'post',
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
    }
  });
}
