<template>
  <div class="user-search">
    <el-form ref="ruleFormRef" :model="query" :inline="true">
      <el-form-item label="手机号" class="def-el-form-item">
        <el-input v-model="query.mobile" placeholder="输入手机号" clearable />
      </el-form-item>

      <el-form-item label="昵称" class="def-el-form-item">
        <el-input v-model="query.nickname" placeholder="输入昵称" clearable />
      </el-form-item>

      <el-form-item label="角色" class="def-el-form-item">
        <el-select
          v-model="query.role"
          class="m-2"
          placeholder="选择角色"
          size="large"
          clearable
        >
          <el-option
            v-for="item in workFlow.roleList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="状态" class="def-el-form-item">
        <el-select
          v-model="query.status"
          class="m-2"
          placeholder="选择状态"
          size="large"
          clearable
        >
          <el-option
            v-for="item in statusList"
            :key="item.label"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="total">
      <el-button @click="showDictionaryDialog = true">字典配置</el-button>
      <el-button @click="showAddUserDialog">添加用户</el-button>
    </div>
  </div>

  <!-- 新增|编辑弹窗 -->
  <el-dialog
    v-model="addUserConfig.visible"
    :title="type === 'add' ? '添加用户' : '修改用户'"
    width="30%"
  >
    <AddEditForm
      ref="AddEditUserRef"
      :user="user"
      :type="type"
      :visible="addUserConfig.visible"
      @success="userAddEditSuccess"
    />
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="addUserConfig.visible = false">取消</el-button>
        <el-button @click="addUser(AddEditUserRef)" type="primary">{{
          type === 'add' ? '确定' : '修改'
        }}</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 字典弹窗 -->
  <el-dialog v-model="showDictionaryDialog" title="字典配置" width="60%">
    <DictionaryTable
      :enumList="enumList"
      :update="update"
      :showClear="showClear"
      :setShowClear="setShowClear"
    />

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showDictionaryDialog = false">取消</el-button>
        <el-button @click="showDictionaryDialog = false" type="primary"
          >确定</el-button
        >
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive, onMounted } from 'vue';
import EvenBus from '@/utils/eventbus';
import { useAddUser } from '../hooks/index';
import { useEnumList } from '../hooks/useEnumList';
import { OptionsEnum } from '../enum/index';
import { useOptions } from '@/views/flow/hooks/useOptionsList';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import AddEditForm from './AddEditForm.vue';
import DictionaryTable from './DictionaryTable.vue';



const query = reactive({
  role: null,
  status: null,
  mobile: null,
  username: null,
  nickname: null,
  isQueryDetail: true,
  size: localStorage.getItem('userListSize') || 10
});

const workFlow = useWorkFlowStore();
// 字典
const { showDictionaryDialog, enumList, update, showClear, setShowClear } =
  useEnumList();

const AddEditUserRef = ref();

const statusList = [
  {
    label: '禁用',
    value: 0
  },
  {
    label: '启用',
    value: 1
  }
];

watch(
  [() => query],
  () => {
    EvenBus.$emit('changeUserList', query);
  },
  {
    // 首次渲染组件就触发一次
    immediate: true,
    deep: true
  }
);

onMounted(() => {
  EvenBus.$emit('changeUserList', query);
});

// 获取角色下拉框
const { getOptions } = useOptions();
getOptions(OptionsEnum.ROLE_LIST);
getOptions(OptionsEnum.USER_GROUP_LIST);

// 添加用户弹窗
const { addUser, addUserConfig } = useAddUser();
const showAddUserDialog = () => {
  type.value = 'add';
  addUserConfig.visible = true;
};

// 编辑用户
const type = ref('add');
const user = ref();
EvenBus.$on('editUser', (data: any) => {
  addUserConfig.visible = true;
  type.value = 'edit';
  user.value = JSON.parse(JSON.stringify(data));
});

const userAddEditSuccess = () => {
  addUserConfig.visible = false;
  EvenBus.$emit('changeUserList', query);
};
</script>

<style lang="scss" scoped>
.user-search {
  display: flex;
  flex-wrap: wrap;
  margin: 20px 0 0;
  .el-form {
    ::v-deep(.el-form-item__label) {
      height: 52px;
      line-height: 52px;
    }
  }

  .total {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    flex: 1;
  }
}
</style>
