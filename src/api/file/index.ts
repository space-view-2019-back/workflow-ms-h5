import http from '@/utils/request'
import { AxiosPromise } from 'axios'

import { FileInfo } from './types'

/**
 * 上传文件
 *
 * @param file
 */
export function uploadFileApi(file: File): AxiosPromise<FileInfo> {
  return http.upload('/api/v1/files', file, null)
}

/**
 * 删除文件
 *
 * @param filePath 文件完整路径
 */
export function deleteFileApi(filePath?: string) {
  return Promise.resolve(filePath)
}
