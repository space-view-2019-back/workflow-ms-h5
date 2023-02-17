import { onMounted, ref, Ref, watch, reactive, Component } from 'vue';
import { ElMessage } from 'element-plus';
import { getEnumListApi, updateEnumApi } from '@/api/basic/index';
import { useOptions } from '@/views/flow/hooks/useOptionsList';
import { OptionsEnum } from '../enum/index';

const { getOptions } = useOptions();

export const useEnumList = () => {
  const showDictionaryDialog = ref<boolean>(false);
  const enumList = ref();
  const showClear = ref<boolean>();

  onMounted(() => {
    getEnumList();
  });

  watch([() => showDictionaryDialog.value], () => {
    if (!showDictionaryDialog.value) {
      showClear.value = false
    }
  })

  const setShowClear = (show: boolean) => {
    showClear.value = show;
  };

  const getEnumList = async () => {
    const res = await getEnumListApi();
    if (res.success) {
      res.info.forEach(item => {
        item.value = JSON.parse(item.value) || [];
      });
      enumList.value = res.info;
      console.log(enumList.value, '--0-0--');
    } else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  };

  const update = async (data: any, type: string) => {
    const res = await updateEnumApi(data);
    if (res.success) {
      ElMessage({
        message: `${type}成功!`,
        type: 'success'
      });
      getOptions(OptionsEnum.USER_GROUP_LIST);
    } else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  };

  return {
    enumList,
    showDictionaryDialog,
    update,
    showClear,
    setShowClear
  };
};
