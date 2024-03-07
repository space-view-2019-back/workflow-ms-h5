import { defineStore } from 'pinia';

import { getToken, setToken, removeToken } from '@/utils/auth';
import { loginApi, loginByMobileApi, logoutApi } from '@/api/auth';
import { getUserInfos } from '@/api/user';
import { resetRouter } from '@/router';
import { store } from '@/store';
import { LoginData, LoginByMobileData } from '@/api/auth/types';
import { ref } from 'vue';
import { UserInfo } from '@/api/user/types';
import { RoleEnum } from '@/views/flow/types/index';

export const useUserStore = defineStore('user', () => {
  // state
  const token = ref<string>(getToken() || '');
  const createTime = ref<string>('');
  const id = ref<string>('');
  const onLine = ref<boolean>(false);
  const mobile = ref<string>('');
  const nickname = ref<string>('');
  const role = ref<string>('');
  const status = ref<number>();
  const techGroup = ref<string>('');
  const username = ref<string>('');
  const isSYS_MANAGE = ref<boolean>(true);

  // actions

  // 登录
  function login(loginData: LoginData) {
    return new Promise<void>((resolve, reject) => {
      loginApi(loginData)
        .then(response => {
          const { accessToken } = response.data;
          token.value = accessToken;
          setToken(accessToken);
          resolve();
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // 登录
  function loginByMobile(loginData: LoginByMobileData) {
    return new Promise<void>((resolve, reject) => {
      loginByMobileApi(loginData)
        .then(response => {
          const { success, info } = response;
          if (success) {
            token.value = info;
            setToken(info);
            resolve();
          }
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // 获取信息(用户昵称、头像、角色集合、权限集合)
  // function getInfo() {
  //   return new Promise<UserInfo>((resolve, reject) => {
  //     getUserInfo()
  //       .then(({ data }) => {
  //         if (!data) {
  //           return reject('Verification failed, please Login again.');
  //         }
  //         if (!data.roles || data.roles.length <= 0) {
  //           reject('getUserInfo: roles must be a non-null array!');
  //         }
  //         nickname.value = data.nickname;
  //         avatar.value = data.avatar;
  //         roles.value = data.roles;
  //         perms.value = data.perms;
  //         resolve(data);
  //       })
  //       .catch(error => {
  //         reject(error);
  //       });
  //   });
  // }

  // 获取信息(用户昵称、头像、角色集合、权限集合)
  function getInfos() {
    return new Promise<UserInfo>((resolve, reject) => {
      getUserInfos()
        .then(({ success, info }) => {
          if (!success) {
            return reject('验证失败，请重新登录');
          }
          id.value = info.id;
          nickname.value = info.nickname;
          createTime.value = info.createTime;
          onLine.value = info.onLine;
          nickname.value = info.nickname;
          role.value = info.role;
          status.value = info.status;
          techGroup.value = info.techGroup;
          username.value = info.username;
          setRole(role.value);
          resolve(info);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  function setRole(value: string) {
    // isSYS_MANAGE.value = RoleEnum.SYS_MANAGE === value;
  }

  // 注销
  function logout() {
    return new Promise<void>((resolve, reject) => {
      logoutApi()
        .then(() => {
          resetRouter();
          resetToken();
          resolve();
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // 重置
  function resetToken() {
    removeToken();
    token.value = '';
    id.value = '';
    nickname.value = '';
    createTime.value = '';
    onLine.value = false;
    nickname.value = '';
    role.value = '';
    status.value = 0;
    techGroup.value = '';
    username.value = '';
    // isSYS_MANAGE.value = false;
  }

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
    login,
    loginByMobile,
    getInfos,
    logout,
    resetToken
  };
});

// 非setup
export function useUserStoreHook() {
  return useUserStore(store);
}
