import { loginByMobileApi, logoutApi } from '@/api/auth'
import { LoginByMobileData } from '@/api/auth/types'
import { getUserInfos } from '@/api/user'
import { UserInfo } from '@/api/user/types'
import { DeptListRES } from '@/api/workingHoursFilling/types'
import { resetRouter } from '@/router'
import { store } from '@/store'
import { getToken, removeToken, setToken } from '@/utils/auth'
import { RoleEnum } from '@/views/flow/types/index'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // state
  const token = ref<string>(getToken() || '')
  const createTime = ref<string>('')
  const id = ref<string>('')
  const onLine = ref<boolean>(false)
  const mobile = ref<string>('')
  const nickname = ref<string>('')
  const role = ref<string>('')
  const status = ref<number>()
  const techGroup = ref<string>('')
  const username = ref<string>('')
  const deptInfo = ref<string>('')
  const isSYS_MANAGE = ref<boolean>(false)
  const avatar = ref<string>('')
  const deptList = ref<DeptListRES[]>([])
  const deptSelect = ref<DeptListRES[]>([])
  const positionList = ref<OptionType[]>([])

  // actions
  // 登录
  function loginByMobile(loginData: LoginByMobileData) {
    return new Promise<void>((resolve, reject) => {
      loginByMobileApi(loginData)
        .then((response) => {
          const { success, info } = response
          if (success) {
            token.value = info
            setToken(info)
            resolve()
          }
        })
        .catch((error) => {
          reject(error)
        })
    })
  }

  // 获取信息(用户昵称、头像、角色集合、权限集合)
  function getInfos() {
    return new Promise<UserInfo>((resolve, reject) => {
      getUserInfos()
        .then(({ success, info }) => {
          if (!success) {
            return reject('验证失败，请重新登录')
          }
          id.value = info.id
          nickname.value = info.nickname
          createTime.value = info.createTime
          onLine.value = info.onLine
          nickname.value = info.nickname
          role.value = info.role
          status.value = info.status
          techGroup.value = info.techGroup
          username.value = info.username
          avatar.value = info.avatar
          deptInfo.value = info.deptInfo
          setRole(role.value)
          resolve(info)
        })
        .catch((error) => {
          reject(error)
        })
    })
  }

  function setRole(value: string) {
    isSYS_MANAGE.value = RoleEnum.SYS_MANAGE === value
  }

  // 注销
  function logout() {
    return new Promise<void>((resolve, reject) => {
      logoutApi()
        .then(() => {
          resetRouter()
          resetToken()
          resolve()
        })
        .catch((error) => {
          reject(error)
        })
    })
  }

  // 重置
  function resetToken() {
    removeToken()
    token.value = ''
    id.value = ''
    nickname.value = ''
    createTime.value = ''
    onLine.value = false
    nickname.value = ''
    role.value = ''
    status.value = 0
    techGroup.value = ''
    username.value = ''
    deptInfo.value = ''
    avatar.value = ''
    isSYS_MANAGE.value = false
  }

  // 部门列表
  function setDeptList(params: DeptListRES[]) {
    deptList.value = []
    const deep = (list, data) => {
      list.forEach((item) => {
        const _data: any = {
          label: item.deptName,
          value: item.id,
          children: null,
        }
        if (item.children && item.children.length) {
          _data.children = []
          deep(item.children, _data.children)
        }
        data.push(_data)
      })
    }
    deep(params, deptList.value)
  }

  // 部门可选择列表
  function setDeptSelect(params: DeptListRES[]) {
    deptSelect.value = []
    const deep = (list, data) => {
      list.forEach((item) => {
        const _data: any = {
          label: item.deptName,
          value: item.id,
          children: null,
        }
        if (item.children && item.children.length) {
          _data.children = []
          deep(item.children, _data.children)
        }
        data.push(_data)
      })
    }
    deep(params, deptSelect.value)
  }

  function setUserPositionList(value: OptionsType[]) {
    positionList.value = value
    console.log(positionList.value)
  }

  //

  return {
    token,
    nickname,
    createTime,
    id,
    mobile,
    role,
    status,
    techGroup,
    username,
    isSYS_MANAGE,
    deptInfo,
    avatar,
    deptList,
    deptSelect,
    positionList,
    setDeptList,
    loginByMobile,
    getInfos,
    setDeptSelect,
    logout,
    resetToken,
    setUserPositionList,
  }
})

// 非setup
export function useUserStoreHook() {
  return useUserStore(store)
}
