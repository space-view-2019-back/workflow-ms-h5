<template>
  <div class="login-container">
    <el-form
      ref="loginFormRef"
      :model="loginData"
      :rules="loginRules"
      class="login-form"
      auto-complete="on"
      label-position="left"
    >
      <div class="title-container">
        <h3 class="title">千星世界</h3>
      </div>

      <el-form-item prop="mobile">
        <span class="svg-container">
          <el-icon><Iphone /></el-icon>
        </span>
        <el-input
          ref="username"
          v-model="loginData.mobile"
          placeholder="手机号"
          name="mobile"
          type="text"
          tabindex="1"
          auto-complete="on"
        />
      </el-form-item>

      <el-form-item prop="smsCode" class="form-item-code">
        <div class="form-item-code-input">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
          <el-input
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
          size="large"
          :loading="smsCodeLoading"
          @click="getVerificationCode"
          :disabled="isCodeSent"
        >
          <span v-if="isCodeSent">{{ count }}s后重试</span>
          <span v-else>获取验证码</span>
        </el-button>
      </el-form-item>

      <el-form-item prop="username" v-if="false">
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
      </el-tooltip>

      <el-button
        size="default"
        :loading="loading"
        type="primary"
        style="width: 100%; margin-bottom: 30px"
        @click.prevent="handleLogin"
        >登 录
      </el-button>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, toRefs, watch, nextTick } from 'vue';

// 组件依赖
import { ElForm, ElInput, ElMessage } from 'element-plus';
import router from '@/router';
import SvgIcon from '@/components/SvgIcon/index.vue';
import { Iphone } from '@element-plus/icons-vue';

// 状态管理依赖
import { useUserStore } from '@/store/modules/user';

// API依赖
import { useRoute } from 'vue-router';
import { sendSmsCodeApi } from '@/api/auth';

const userStore = useUserStore();
const route = useRoute();

const loginFormRef = ref(ElForm);
const passwordRef = ref(ElInput);

const state = reactive({
  redirect: '',
  loginData: {
    mobile: '18649808621',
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
    console.log(smsCodeLoading.value);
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

      // userStore
      //   .login(state.loginData)
      //   .then(() => {
      //     router.push({ path: state.redirect || '/', query: state.otherQuery });
      //     state.loading = false;
      //   })
      //   .catch(() => {
      //     state.loading = false;
      //   });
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
</script>

<style lang="scss">
$bg: #283443;
$light_gray: #fff;
$cursor: #fff;

/* reset element-ui css */
.login-container {
  .title-container {
    position: relative;

    .title {
      font-size: 26px;
      color: $light_gray;
      margin: 0px auto 40px auto;
      text-align: center;
      font-weight: bold;
    }

    .set-language {
      color: #fff;
      position: absolute;
      top: 3px;
      font-size: 18px;
      right: 0px;
      cursor: pointer;
    }
  }

  .el-input {
    display: inline-block;
    height: 36px;
    width: 85%;
    .el-input__wrapper {
      padding: 0;
      background: transparent;
      box-shadow: none;
      .el-input__inner {
        background: transparent;
        border: 0px;
        -webkit-appearance: none;
        border-radius: 0px;
        color: $light_gray;
        height: 36px;
        caret-color: $cursor;

        &:-webkit-autofill {
          box-shadow: 0 0 0px 1000px $bg inset !important;
          -webkit-text-fill-color: $cursor !important;
        }
      }
    }
  }

  .el-input__inner {
    &:hover {
      border-color: var(--el-input-hover-border, var(--el-border-color-hover));
      box-shadow: none;
    }

    box-shadow: none;
  }

  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    color: #454545;
  }

  .copyright {
    width: 100%;
    position: absolute;
    bottom: 0;
    font-size: 12px;
    text-align: center;
    color: #cccccc;
  }
}
</style>

<style lang="scss" scoped>
$bg: #2d3a4b;
$dark_gray: #889aa4;
$light_gray: #eee;

.login-container {
  min-height: 100%;
  width: 100%;
  background-color: $bg;
  overflow: hidden;

  .login-form {
    position: relative;
    width: 520px;
    max-width: 100%;
    padding: 160px 35px 0;
    margin: 0 auto;
    overflow: hidden;
    :deep(.el-input__wrapper) {
      width: 100% !important;
    }
    .form-item-code {
      border: none;
      background: none;
      border-radius: 0;
      color: transparent;
      .form-item-code-input {
        flex: 1;
        display: flex;
        align-items: center;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(0, 0, 0, 0.1);
        border-radius: 5px;
        color: #454545;
        .svg-container {
          line-height: 30px !important;
          .svg-icon {
            width: 14px !important;
            height: 14px !important;
          }
        }
      }

      .el-button {
        background: #283443;
        border: 1px solid rgba(255, 255, 255, 0.1);
        margin-left: 10px;
        color: #a8abb2;
        height: 44px;
      }
    }
  }

  .svg-container {
    padding: 5px 10px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
    background: none;
  }

  .title-container {
    position: relative;

    .title {
      font-size: 26px;
      color: $light_gray;
      margin: 0px auto 40px auto;
      text-align: center;
      font-weight: bold;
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
}

.thirdparty-button {
  position: absolute;
  right: 40px;
  bottom: 6px;
}

@media only screen and (max-width: 470px) {
  .thirdparty-button {
    display: none;
  }
}
</style>
