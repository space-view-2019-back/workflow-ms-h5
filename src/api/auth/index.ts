import request from '@/utils/request'
import { AxiosPromise } from 'axios'
import {
  BasicModel,
  LoginByMobile,
  LoginByMobileApiResult,
  LoginData,
  SendSmsCode,
  SendSmsCodeResult,
  TokenResult,
  UserList,
  UserListResult,
  VerifyCode,
} from './types'

/**
 *
 * @param data {LoginForm}
 * @returns
 */
export function loginApi(data: LoginData): AxiosPromise<TokenResult> {
  return request({
    url: '/api/v1/auth/login',
    method: 'post',
    params: data,
  })
}

/**
 * 注销
 */
export function logoutApi() {
  return request({
    url: '/user/logout',
    method: 'POST',
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}

/**
 * 获取图片验证码
 */
export function getCaptcha(): AxiosPromise<VerifyCode> {
  return request({
    url: '/captcha?t=' + new Date().getTime().toString(),
    method: 'get',
  })
}

/**
 * 获取手机验证码
 */
export function sendSmsCodeApi(data: SendSmsCode): Promise<SendSmsCodeResult> {
  return request({
    url: '/user/sendSmsCode',
    method: 'post',
    data,
    headers: {
      'Content-type': 'multipart/form-data;charset=UTF-8',
    },
  })
}

/**
 * 手机验证码登录
 */
export function loginByMobileApi(
  data: LoginByMobile
): Promise<LoginByMobileApiResult> {
  return request({
    url: '/user/loginByMobile',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}

/**
 * 获取用户列表
 */
export function getUserListApi(
  data: UserList
): Promise<BasicModel<UserListResult>> {
  return request({
    url: '/user/getUserList',
    method: 'post',
    data,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
    },
  })
}
