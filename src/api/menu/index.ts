import { RouteRecordRaw } from 'vue-router'

export function listConstantRoutes() {
  return new Promise<RouteRecordRaw[]>((resolve) => {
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
          keepAlive: true,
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
              keepAlive: true,
            },
          },
        ],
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
          keepAlive: true,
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
              keepAlive: true,
            },
          },
        ],
      },
      {
        path: '/processExamine',
        component: 'Layout',
        redirect: '/processExamine/index',
        meta: {
          icon: 'system',
          hidden: false,
          alwaysShow: false,
          isFirstLevelMenu: false,
          roles: ['sys_manage', 'common_user'],
          keepAlive: true,
        },
        children: [
          {
            path: '/processExamine',
            component: 'processExamine/index',
            name: 'processExamine',
            meta: {
              isFirstLevelMenu: true,
              jumpLink: '/processExamine',
              title: '流程审批',
              icon: 'system',
              hidden: false,
              alwaysShow: false,
              roles: ['sys_manage', 'common_user'],
              keepAlive: true,
            },
          },
        ],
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
          isFirstLevelMenu: false,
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
              jumpLink: '/user',
            },
          },
        ],
      },
    ] as unknown as RouteRecordRaw[]
    resolve(mockRoutes)
  })
}
