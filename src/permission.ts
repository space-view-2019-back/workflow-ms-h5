import { loginByToken } from '@/api/user/index'
import router from '@/router'
import { usePermissionStoreHook } from '@/store/modules/permission'
import { useUserStoreHook } from '@/store/modules/user'
import { setToken } from '@/utils/auth'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { RouteRecordRaw } from 'vue-router'

NProgress.configure({ showSpinner: false }) // 进度条

const permissionStore = usePermissionStoreHook()

// 白名单路由
const whiteList = ['/login']

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  const userStore = useUserStoreHook()
  if (userStore.token) {
    // 登录成功，跳转到首页
    if (to.path === '/login') {
      next({ path: '/' })
      NProgress.done()
    } else {
      if (userStore.role) {
        if (to.matched.length === 0) {
          from.name ? next({ name: from.name as any }) : next('/401')
        } else {
          next()
        }
      } else {
        try {
          const { role } = await userStore.getInfos()
          const accessRoutes: RouteRecordRaw[] =
            await permissionStore.generateRoutes([role])
          accessRoutes.forEach((route: any) => {
            router.addRoute(route)
          })
          next({ ...to, replace: true })
        } catch (error) {
          // 移除 token 并跳转登录页
          await userStore.resetToken()
          next(`/login?redirect=${to.path}`)
          NProgress.done()
        }
      }
    }
  } else {
    if (location.href.indexOf('authCode=') > -1) {
      const code = location.href.split('authCode=')[1]
      const res = await loginByToken({ authCode: code })
      if (res.success) {
        setToken(res.info)
        userStore.token = res.info
        await userStore.getInfos()
        // 登录成功，跳转到首页
        if (to.path === '/login') {
          next({ path: '/' })
          NProgress.done()
        }
        next()
      }
    }
    // 未登录可以访问白名单页面
    if (whiteList.indexOf(to.path) !== -1) {
      next()
    } else {
      next(`/login?redirect=${to.path}`)
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})
