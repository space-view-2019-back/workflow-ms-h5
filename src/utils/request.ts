import { useUserStoreHook } from '@/store/modules/user'
import { getToken } from '@/utils/auth'
import axios, {
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import qs from 'qs'

const user = useUserStoreHook()

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 50000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' },
})

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (!config.headers) {
      throw new Error(
        `Expected 'config' and 'config.headers' not to be undefined`
      )
    }
    if (user.token) {
      ;(config.headers as any).WfmsAuthorization = getToken()
    }
    return config
  },
  (error: any) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const { success, msg, code } = response.data
    if (success) {
      return response.data
    } else {
      // 响应数据为二进制流处理(Excel导出)
      if (response.data instanceof ArrayBuffer) {
        return response
      }
      if (code === '20011') {
        ElMessage({
          message: msg || 'token失效',
          type: 'error',
        })
        localStorage.clear()
        user.resetToken()
        window.location.href = window.location.origin + '/#/login'
        return
      } else if (code === '90003') {
        // 如果是节点延迟或拒绝
        return response.data
      } else {
        ElMessage({
          message: msg || '系统出错',
          type: 'error',
        })
        return Promise.reject(new Error(msg || 'Error'))
      }
    }
  },
  (error: any) => {
    if (error.response?.data) {
      const { code, msg } = error.response.data
      // token 过期,重新登录
      if (code === 'A0230') {
        ElMessageBox.confirm('当前页面已失效，请重新登录', '提示', {
          confirmButtonText: 'OK',
          type: 'warning',
        }).then(() => {
          localStorage.clear()
          user.resetToken()
          window.location.href = window.location.origin + '/#/login'
        })
      } else {
        ElMessage({
          message: msg || '系统出错',
          type: 'error',
        })
      }
    }
    ElMessage({
      message: error.message || '系统出错',
      type: 'error',
    })
    return Promise.reject(error.message)
  }
)

interface Http {
  get<T>(url: string, params?: object, config?: AxiosRequestConfig): Promise<T>
  post<T>(url: string, data?: object, config?: AxiosRequestConfig): Promise<T>
  postForm<T>(
    url: string,
    data?: object,
    config?: AxiosRequestConfig
  ): Promise<T>
  upload<T>(url: string, data: FormData, paramsMap?: object | null): Promise<T>
}

const http: Http = {
  get(url, params = {}, config = {}) {
    return new Promise((resolve, reject) => {
      service
        .get(url, { params, ...config })
        .then((res) => {
          resolve(res as any)
        })
        .catch((err) => {
          reject(err)
        })
    })
  },
  post(url, params = {}, config = {}) {
    return new Promise((resolve, reject) => {
      service
        .post(url, JSON.stringify(params), {
          ...config,
          headers: { 'Content-Type': 'application/json;charset=UTF-8' },
        })
        .then((res) => {
          resolve(res as any)
        })
        .catch((err) => {
          reject(err)
        })
    })
  },
  postForm(url, params = {}, config = {}) {
    return new Promise((resolve, reject) => {
      service
        .post(url, qs.stringify(params, { arrayFormat: 'repeat' }), {
          ...config,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          },
        })
        .then((res) => {
          resolve(res as any)
        })
        .catch((err) => {
          reject(err)
        })
    })
  },
  upload(url: string, file, paramsMap = null) {
    /* 上传时可携带参数 */
    if (paramsMap) {
      url = url + '?'
      Object.keys(paramsMap).forEach((key: string) => {
        url += `${encodeURIComponent(key)}=${encodeURIComponent(
          paramsMap[key]
        )}&`
      })
      url = url.substring(0, url.length - 1)
    }

    return new Promise((resolve, reject) => {
      service
        .post(url, file, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then((res) => {
          resolve(res as any)
        })
        .catch((err) => {
          reject(err)
        })
    })
  },
}

// 导出 axios 实例
export default http
