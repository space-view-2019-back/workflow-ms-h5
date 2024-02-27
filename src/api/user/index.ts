import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import {
  UserForm,
  UserInfo,
  UserPageResult,
  UserQuery,
  BasicModel,
  UserList,
  saveOrUpdateQuery,
  changeUserStatusQuery
} from './types';

/**
 * 登录成功后获取用户信息（昵称、头像、权限集合和角色集合）
 */
export function getUserInfo(): AxiosPromise<UserInfo> {
  return request({
    url: '/api/v1/users/me',
    method: 'get'
  });
}

/**
 * 获取用户分页列表
 *
 * @param queryParams
 */
export function listUserPages(
  queryParams: UserQuery
): AxiosPromise<UserPageResult> {
  return request({
    url: '/api/v1/users/pages',
    method: 'get',
    params: queryParams
  });
}

/**
 * 获取用户表单详情
 *
 * @param userId
 */
export function getUserForm(userId: number): AxiosPromise<UserForm> {
  return request({
    url: '/api/v1/users/' + userId + '/form',
    method: 'get'
  });
}

/**
 * 添加用户
 *
 * @param data
 */
export function addUser(data: any) {
  return request({
    url: '/api/v1/users',
    method: 'post',
    data: data
  });
}

/**
 * 修改用户
 *
 * @param id
 * @param data
 */
export function updateUser(id: number, data: UserForm) {
  return request({
    url: '/api/v1/users/' + id,
    method: 'put',
    data: data
  });
}

/**
 * 修改用户状态
 *
 * @param id
 * @param status
 */
export function updateUserStatus(id: number, status: number) {
  return request({
    url: '/api/v1/users/' + id + '/status',
    method: 'patch',
    params: { status: status }
  });
}

/**
 * 修改用户密码
 *
 * @param id
 * @param password
 */
export function updateUserPassword(id: number, password: string) {
  return request({
    url: '/api/v1/users/' + id + '/password',
    method: 'patch',
    params: { password: password }
  });
}

/**
 * 删除用户
 *
 * @param ids
 */
export function deleteUsers(ids: string) {
  return request({
    url: '/api/v1/users/' + ids,
    method: 'delete'
  });
}

/**
 * 下载用户导入模板
 *
 * @returns
 */
export function downloadTemplate() {
  return request({
    url: '/api/v1/users/template',
    method: 'get',
    responseType: 'arraybuffer'
  });
}

/**
 * 导出用户
 *
 * @param queryParams
 * @returns
 */
export function exportUser(queryParams: UserQuery) {
  return request({
    url: '/api/v1/users/_export',
    method: 'get',
    params: queryParams,
    responseType: 'arraybuffer'
  });
}

/**
 * 导入用户
 *
 * @param file
 */
export function importUser(deptId: number, roleIds: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('deptId', deptId.toString());
  formData.append('roleIds', roleIds);
  return request({
    url: '/api/v1/users/_import',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

/**
 * 登录成功后获取用户信息
 */
export function getUserInfos(): Promise<BasicModel<UserInfo>> {
  return request({
    url: '/user/getUserInfo',
    method: 'POST',
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    }
  });
}

/**
 * 获取用户列表-分页
 */
export function getUserList(data: any): Promise<BasicModel<UserList>> {
  return request({
    url: '/user/getUserList',
    method: 'POST',
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    },
    data
  });
}

// 添加/编辑用户
export function saveOrUpdate(
  data: saveOrUpdateQuery
): Promise<BasicModel<UserInfo>> {
  return request({
    url: '/user/saveOrUpdate',
    method: 'POST',
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    },
    data
  });
}

// 修改用户状态
export function changeUserStatus(
  data: changeUserStatusQuery
): Promise<BasicModel<UserInfo>> {
  return request({
    url: '/user/changeUserStatus',
    method: 'POST',
    headers: {
      'content-type': 'application/json;charset=UTF-8'
    },
    data
  });
}

// 注销用户
export function userLogout(data: any): Promise<BasicModel<UserInfo>> {
  return request({
    url: '/user/userLogout',
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
    },
    data
  });
}

/**
 * 钉钉登录
 */
export function getDingLoginUrl(): Promise<BasicModel<any[]>> {
  return request({
    url: "/user/getDingLoginUrl",
    method: "GET",
  })
}
