import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { MenuQuery, Menu, Resource, MenuForm } from './types';
import { RouteRecordRaw } from 'vue-router';

/**
 * 获取路由列表
 */
export function listRoutes() {
  return request({
    url: '/api/v1/menus/routes',
    method: 'get'
  });
}

export function listConstantRoutes() {
  return new Promise<RouteRecordRaw[]>(resolve => {
    const mockRoutes = [
      {
        path: '/system',
        component: 'Layout',
        redirect: '/system/flow',
        meta: {
          // title: '系统管理',
          icon: 'system',
          hidden: false,
          alwaysShow: false,
          isFirstLevelMenu: false,
          roles: ['sys_manage', 'common_user'],
          keepAlive: true
        },
        children: [
          {
            path: 'flow',
            component: 'flow/index',
            name: 'flow',
            meta: {
              isFirstLevelMenu: true,
              jumpLink: '/system/flow',
              title: '流程管理',
              icon: 'system',
              hidden: false,
              alwaysShow: false,
              roles: ['sys_manage', 'common_user'],
              keepAlive: true
            }
          }
        ]
      },
      {
        path: '/workinghours',
        component: 'Layout',
        redirect: '/workinghours/filling',
        meta: {
          // title: '系统管理',
          icon: 'system',
          hidden: false,
          alwaysShow: false,
          isFirstLevelMenu: false,
          roles: ['sys_manage', 'common_user'],
          keepAlive: true
        },
        children: [
          {
            path: 'filling',
            component: 'workingHoursFilling/index',
            name: 'workinghours',
            meta: {
              isFirstLevelMenu: true,
              jumpLink: '/workinghours/filling',
              title: '工时填报',
              icon: 'system',
              hidden: false,
              alwaysShow: false,
              roles: ['sys_manage', 'common_user'],
              keepAlive: true
            }
          }
        ]
      },
      {
        path: '/user',
        component: 'Layout',
        meta: {
          icon: 'user',
          hidden: false,
          alwaysShow: false,
          roles: ['sys_manage'],
          keepAlive: true,
          isFirstLevelMenu: false
        },
        children: [
          {
            path: '/user',
            component: 'user/index',
            name: 'user',
            meta: {
              title: '用户管理',
              icon: 'menu',
              hidden: false,
              alwaysShow: false,
              roles: ['sys_manage'],
              keepAlive: true,
              isFirstLevelMenu: true,
              jumpLink: '/user'
            }
          }
        ]
      }
    ] as unknown as RouteRecordRaw[];
    resolve(mockRoutes);
  });
}

/**
 * 获取菜单表格列表
 *
 * @param queryParams
 */
export function listMenus(queryParams: MenuQuery): AxiosPromise<Menu[]> {
  return request({
    url: '/api/v1/menus',
    method: 'get',
    params: queryParams
  });
}

/**
 * 获取菜单下拉树形列表
 */
export function listMenuOptions(): AxiosPromise<OptionType[]> {
  return request({
    url: '/api/v1/menus/options',
    method: 'get'
  });
}

/**
 * 获取资源(菜单+权限)树形列表
 */
export function listResources(): AxiosPromise<Resource[]> {
  return request({
    url: '/api/v1/menus/resources',
    method: 'get'
  });
}

/**
 * 获取菜单详情
 * @param id
 */
export function getMenuDetail(id: string): AxiosPromise<MenuForm> {
  return request({
    url: '/api/v1/menus/' + id,
    method: 'get'
  });
}

/**
 * 添加菜单
 *
 * @param data
 */
export function addMenu(data: MenuForm) {
  return request({
    url: '/api/v1/menus',
    method: 'post',
    data: data
  });
}

/**
 * 修改菜单
 *
 * @param id
 * @param data
 */
export function updateMenu(id: string, data: MenuForm) {
  return request({
    url: '/api/v1/menus/' + id,
    method: 'put',
    data: data
  });
}

/**
 * 批量删除菜单
 *
 * @param ids 菜单ID，多个以英文逗号(,)分割
 */
export function deleteMenus(ids: string) {
  return request({
    url: '/api/v1/menus/' + ids,
    method: 'delete'
  });
}
