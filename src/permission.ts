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

function isMobileDevice(): boolean {
  // 假设屏幕宽度小于等于 768px 的设备为移动端
  if (window && window.innerWidth <= 768) {
    return true
  }

  if (navigator && navigator.userAgent) {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    )
  }
  return false
}

async function nextMobileWorking(to, from, next) {
  const userStore = useUserStoreHook()
  // 手机端登录
  if (userStore.token) {
    if (to.path.indexOf('/mobileWorking') !== -1) {
      next()
    }
    next({ path: `/mobileWorking/${userStore.token}` })
  } else if (to.params && to.params.token) {
    const res = await loginByToken({ authCode: to.params.token })
    if (res.success) {
      setToken(res.info)
      userStore.token = res.info
      await userStore.getInfos()
      // 登录成功，跳转到首页
      if (to.path === '/login') {
        next({ path: `/mobileWorking/${userStore.token}` })
        NProgress.done()
      }
      next({ path: `/mobileWorking/${userStore.token}` })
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

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  const userStore = useUserStoreHook()
  if (isMobileDevice()) {
    return nextMobileWorking(to, from, next)
  }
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
