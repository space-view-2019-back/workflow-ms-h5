import http from '@/utils/request'

import {
  BasicModel,
  UserInfo,
  UserList,
  changeUserStatusQuery,
  saveOrUpdateQuery,
} from './types'

/**
 * 添加用户
 *
 * @param data
 */
export function addUser(data: any) {
  return http.post('/api/v1/users', data)
}

/**
 * 登录成功后获取用户信息
 */
export function getUserInfos(): Promise<BasicModel<UserInfo>> {
  return http.post('/user/getUserInfo')
}

/**
 * 获取用户列表-分页
 */
export function getUserList(data: any): Promise<BasicModel<UserList>> {
  return http.post('/user/getUserList', data)
}

// 添加/编辑用户
export function saveOrUpdate(
  data: saveOrUpdateQuery
): Promise<BasicModel<UserInfo>> {
  return http.post('/user/saveOrUpdate', data)
}

// 修改用户状态
export function changeUserStatus(
  data: changeUserStatusQuery
): Promise<BasicModel<UserInfo>> {
  return http.post('/user/changeUserStatus', data)
}

// 注销用户
export function userLogout(data: any): Promise<BasicModel<UserInfo>> {
  return http.postForm('/user/userLogout', data)
}

/**
 * 钉钉登录
 */
export function getDingLoginUrl(): Promise<BasicModel<any>> {
  return http.get('/user/getDingLoginUrl')
}

/**
 * token登录
 */
export function loginByToken(data: any): Promise<BasicModel<any>> {
  return http.postForm('/user/loginByToken', data)
}
