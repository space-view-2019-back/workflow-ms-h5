import http from '@/utils/request'

import { BasicModel } from './types'

/**
 * 获取型号级联选择
 */
export function modeListApi() {
  return http.get<Promise<BasicModel<OptionType[]>>>('/workType/modelList')
}
