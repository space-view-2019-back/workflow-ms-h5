import http from '@/utils/request'

import {
  BasicModel,
  LoginByMobile,
  LoginByMobileApiResult,
  SendSmsCode,
  SendSmsCodeResult,
  UserCascaderList,
  UserList,
  UserListResult,
} from './types'

/**
 * 注销
 */
export function logoutApi() {
  return http.post('/user/logout')
}

/**
 * 获取手机验证码
 */
export function sendSmsCodeApi(data: SendSmsCode): Promise<SendSmsCodeResult> {
  return http.postForm('/user/sendSmsCode', data)
}

/**
 * 手机验证码登录
 */
export function loginByMobileApi(
  data: LoginByMobile
): Promise<LoginByMobileApiResult> {
  return http.post('/user/loginByMobile', data)
}

/**
 * 获取用户列表
 */
export function getUserListApi(
  data: UserList
): Promise<BasicModel<UserListResult>> {
  return http.post('/user/getUserList', data)
}

/**
 * 获取部门用户列表
 */
export function getUserCascaderListApi(): Promise<
  BasicModel<UserCascaderList[]>
> {
  return http.postForm('/dept/selectList')
}
