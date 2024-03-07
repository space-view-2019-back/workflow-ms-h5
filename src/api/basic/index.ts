import http from '@/utils/request'

import { HolidayEnum } from '../process/types'
import { BasicModel, EnumListModal, UnWageList, typeEnum } from './types'

/**
 * 获取节假日
 */
export function getUnWageListApi(
  data: UnWageList
): Promise<
  BasicModel<Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend>>
> {
  return http.post('/date/getUnWageList', data)
}

/**
 * 获取选择框
 */
export function getSelectListApi(
  type: typeEnum
): Promise<BasicModel<OptionType[]>> {
  return http.postForm('/basic/getSelectList', { type })
}

/**
 * 获取系统时间
 */
export function getServerTimeApi(): Promise<BasicModel<string>> {
  return http.postForm('/basic/getServerTime')
}

/**
 * 获取字典列表
 */
export function getEnumListApi(): Promise<BasicModel<EnumListModal[]>> {
  return http.post('/basic/getEnumList', {
    type: '1',
  })
}

export function updateEnumApi(data: any): Promise<BasicModel<string>> {
  return http.post('/basic/updateEnum', data)
}
