import request from '@/utils/request'

import { HolidayEnum } from '../process/types'
import { BasicModel, EnumListModal, typeEnum, UnWageList } from './types'

/**
 * 获取节假日
 */
export function getUnWageListApi(
  data: UnWageList
): Promise<
  BasicModel<Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend>>
> {
  return request({
    url: '/date/getUnWageList',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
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
      type,
    },
  })
}

/**
 * 获取系统时间
 */
export function getServerTimeApi(): Promise<BasicModel<string>> {
  return request({
    url: '/basic/getServerTime',
    method: 'post',
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
  })
}

/**
 * 获取字典列表
 */
export function getEnumListApi(): Promise<BasicModel<EnumListModal[]>> {
  return request({
    url: '/basic/getEnumList',
    method: 'post',
    data: {
      type: '1',
    },
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}

//
export function updateEnumApi(data: any): Promise<BasicModel<string>> {
  return request({
    url: '/basic/updateEnum',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}
