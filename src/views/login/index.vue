<template>
  <div class="login-container">
    <div class="login-header">
      <img :src="logo" alt="" />
    </div>
    <el-form
      ref="loginFormRef"
      :model="loginData"
      :rules="loginRules"
      class="login-form"
      auto-complete="on"
      label-position="left"
    >
      <div class="label">手机号</div>
      <el-form-item prop="mobile">
        <el-input
          :prefix-icon="Iphone"
          ref="username"
          v-model="loginData.mobile"
          placeholder="手机号"
          name="mobile"
          type="text"
          tabindex="1"
          auto-complete="on"
          clearable
        />
      </el-form-item>
      <div class="label">验证码</div>
      <el-form-item prop="smsCode" class="form-item-code">
        <div class="form-item-code-input">
          <el-input
            :prefix-icon="Lock"
            ref="username"
            v-model="loginData.smsCode"
            placeholder="验证码"
            name="smsCode"
            type="text"
            tabindex="2"
            auto-complete="on"
            @keyup.enter="handleLogin"
          />
        </div>
        <el-button
          link
          size="large"
          :loading="smsCodeLoading"
          @click="getVerificationCode"
          :disabled="isCodeSent"
        >
          <span v-if="isCodeSent">{{ count }}s后重试</span>
          <span v-else>获取验证码</span>
        </el-button>
      </el-form-item>

      <div class="app-login">
        <div class="dd" @click="toDDLogin">
          <img src="@/assets/icons/dd.png" alt="钉钉登录" title="钉钉登录" />
          钉钉登录
        </div>
      </div>

      <!-- <el-form-item prop="username" v-if="false">
        <span class="svg-container">
          <svg-icon icon-class="user" />
        </span>
        <el-input
          ref="username"
          v-model="loginData.username"
          placeholder="用户名"
          name="username"
          type="text"
          tabindex="1"
          auto-complete="on"
        />
      </el-form-item>

      <el-tooltip
        :disabled="capslockTooltipDisabled"
        content="Caps lock is On"
        placement="right"
        v-if="false"
      >
        <el-form-item prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
          <el-input
            ref="passwordRef"
            :key="passwordType"
            v-model="loginData.password"
            :type="passwordType"
            placeholder="Password"
            name="password"
            tabindex="2"
            auto-complete="on"
            @keyup="checkCapslock"
            @blur="capslockTooltipDisabled = true"
            @keyup.enter="handleLogin"
          />
          <span class="show-pwd" @click="showPwd">
            <svg-icon
              :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'"
            />
          </span>
        </el-form-item>
      </el-tooltip> -->

      <el-button
        class="login-btn"
        size="default"
        :loading="loading"
        style="width: 100%; margin-bottom: 30px"
        @click.prevent="handleLogin"
        >登 录
      </el-button>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, toRefs, watch, nextTick, onMounted } from 'vue';

// 组件依赖
import { ElForm, ElInput, ElMessage } from 'element-plus';
import router from '@/router';
import { setToken } from '@/utils/auth';
import SvgIcon from '@/components/SvgIcon/index.vue';
import { Iphone, Lock } from '@element-plus/icons-vue';

// 状态管理依赖
import { useUserStore } from '@/store/modules/user';

// API依赖
import { useRoute } from 'vue-router';
import { sendSmsCodeApi } from '@/api/auth';
import { getDingLoginUrl } from '@/api/user/index';

const logo = ref<string>(
  new URL(`@/assets/qxsj_white.png`, import.meta.url).href
);
const userStore = useUserStore();
const route = useRoute();

const loginFormRef = ref(ElForm);
const passwordRef = ref(ElInput);

const state = reactive({
  redirect: '',
  loginData: {
    mobile: '',
    smsCode: '',
    username: 'admin',
    password: '123456'
  },
  loginRules: {
    username: [{ required: true, trigger: 'blur' }],
    smsCode: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
    password: [{ required: true, trigger: 'blur', validator: validatePassword }]
  },
  loading: false,
  passwordType: 'password',
  // 大写提示禁用
  capslockTooltipDisabled: true,
  otherQuery: {},
  clientHeight: document.documentElement.clientHeight,
  showDialog: false
});

function validatePassword(rule: any, value: any, callback: any) {
  if (value.length < 6) {
    callback(new Error('The password can not be less than 6 digits'));
  } else {
    callback();
  }
}

const {
  loginData,
  loginRules,
  loading,
  passwordType,
  capslockTooltipDisabled
} = toRefs(state);

function checkCapslock(e: any) {
  const { key } = e;
  state.capslockTooltipDisabled =
    key && key.length === 1 && key >= 'A' && key <= 'Z';
}

function showPwd() {
  if (passwordType.value === 'password') {
    passwordType.value = '';
  } else {
    passwordType.value = 'password';
  }
  nextTick(() => {
    passwordRef.value.focus();
  });
}

const count = ref(60);
const isCodeSent = ref(false);
const smsCodeLoading = ref(false);
let timer: number | undefined;
const getVerificationCode = async () => {
  const { mobile } = state.loginData;
  if (mobile.length !== 11) {
    ElMessage.error('请输入11位手机号');
    return;
  }
  smsCodeLoading.value = true;
  try {
    const { success, info } = await sendSmsCodeApi({ mobile });
    if (success) {
      ElMessage.success(info || '验证码发送成功');
      if (!timer) {
        count.value = 60;
        isCodeSent.value = true;
        timer = setInterval(() => {
          if (count.value > 0 && count.value <= 60) {
            count.value--;
          } else {
            isCodeSent.value = false;
            clearInterval(timer);
            timer = undefined;
          }
        }, 1000);
      }
    }
  } finally {
    smsCodeLoading.value = false;
  }
};
/**
 *  登录
 */
function handleLogin() {
  loginFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      state.loading = true;
      const { mobile, smsCode } = state.loginData;
      userStore
        .loginByMobile({ mobile, smsCode })
        .then(() => {
          router.push({ path: state.redirect || '/', query: state.otherQuery });
          state.loading = false;
        })
        .catch(() => {
          state.loading = false;
        });
    } else {
      return false;
    }
  });
}

watch(
  route,
  () => {
    const query = route.query;
    if (query) {
      state.redirect = query.redirect as string;
      state.otherQuery = getOtherQuery(query);
    }
  },
  {
    immediate: true
  }
);

function getOtherQuery(query: any) {
  return Object.keys(query).reduce((acc: any, cur: any) => {
    if (cur !== 'redirect') {
      acc[cur] = query[cur];
    }
    return acc;
  }, {});
}

/**
 * 钉钉登录
 */
onMounted(() => {
  const { query } = route;
  if (query.auth) {
    const auth = query.auth as string;
    const authData = decodeURIComponent(auth);
    userStore.token = authData;
    setToken(authData);
    router.push({ path: state.redirect || '/', query: state.otherQuery });
    state.loading = false;
  } else {
    localStorage.removeItem('accessToken');
  }
});
const toDDLogin = async () => {
  const res = await getDingLoginUrl();
  if (res.success) {
    const { href } = location;
    //@ts-ignore
    window.location.href = res.info + encodeURIComponent(href + '&auth=');
  }
};
</script>

<style lang="scss" scoped>
$bg: #07275c;
$dark_gray: #889aa4;
$light_gray: #eee;
.login-container {
  .el-input {
    display: inline-block;
    width: 85%;
    :deep(.el-input__wrapper) {
      padding: 0;
      background: transparent;
      box-shadow: none;
    }
  }
}
.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  width: 100%;
  background-color: $bg;
  overflow: hidden;
  .login-header {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 158px;
    width: 600px;
    padding-bottom: 25px;
    border-bottom: 2px solid #fff;
    margin-bottom: 3%;
    img {
      height: 120px;
    }
    .login-header-right {
      flex: 1;
      height: 100%;
      background-color: #ddd;
    }
  }
  .login-form {
    position: relative;
    width: 520px;
    max-width: 100%;
    overflow: hidden;
    .label {
      font-family: '微软雅黑';
      font-size: 16px;
      color: #e1e1e6;
      margin-bottom: 8px;
    }
    :deep(.el-input) {
      width: 100% !important;
      padding-left: 10px;
      .el-input__wrapper {
        width: calc(100% - 10px);
        .el-input__inner {
          color: #7c7c8a !important;
        }
      }
    }
    .el-form-item {
      height: 34px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: #fff;
      border-radius: 5px;
    }
    .form-item-code {
      border: none;
      background: #fff;
      border-radius: 5px;

      .form-item-code-input {
        height: 100%;
        flex: 1;
        display: flex;
        align-items: center;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }

      .el-button {
        color: #7c7c8a;
        height: 34px;
        margin-right: 12px;
      }
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 7px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }

  .captcha {
    position: absolute;
    right: 0;
    top: 0;

    img {
      height: 42px;
      cursor: pointer;
      vertical-align: middle;
    }
  }
  .login-btn {
    font-family: '黑体';
    margin-top: 6%;
    font-size: 16px;
    font-weight: 600;
    color: #07275c;
  }
}

.app-login {
  div {
    display: flex;
    align-items: center;
    font-size: 2vh;
    cursor: pointer;
    font-weight: normal;
    color: #fff;
  }
  img {
    width: 1.6vw;
    display: block;
    margin-right: 5px;
  }
}
</style>
