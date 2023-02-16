import { onMounted, ref, Ref, watch, reactive, Component } from 'vue';
import { getUserList } from '@/api/user/index';

type UserListQuery = {
  role: string;
  Status: string;
  mobile: string;
  username: string;
  nickname: string;
};
export const useUserList = () => {
  const tableLoading = ref<boolean>(false);

  const data = reactive<{
    data: [];
    total: number;
    size?: number;
    current?: number;
    tableLoading: boolean;
  }>({
    data: [],
    total: 0,
    current: 0,
    tableLoading: false
  });

  const getData = async (query: UserListQuery) => {
    tableLoading.value = true;
    const queryData = {};
    Object.keys(query).forEach(key => {
      if (!query[key] && query[key] !== 0) {
        queryData[key] = null;
      } else {
        queryData[key] = query[key];
      }
    });

    const { success, info } = await getUserList(queryData);
    if (success) {
      data.data = info.records;
      data.size = info.size;
      data.total = info.total;
    }
    tableLoading.value = false;
  };

  return {
    data,
    tableLoading,
    getData
  };
};

// 添加用户

export const useAddUser = () => {
  const addUserConfig = reactive({
    visible: false,
    from: {}
  });

  const addUser = async (Component: any) => {
    Component.addEditUser();
  };

  return {
    addUserConfig,
    addUser
  };
};
