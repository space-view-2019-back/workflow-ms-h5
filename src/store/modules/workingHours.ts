import { defineStore } from 'pinia';

import { resetRouter } from '@/router';
import { store } from '@/store';
import { ref } from 'vue';

export const useWorkingHours = defineStore('workingHours', () => {
  // state
  const isShowWorkingHours = ref<boolean>(true);

  // actions
  const setIsShowWorkingHours = (isShow: boolean) => {
    isShowWorkingHours.value = isShow;
  };

  return {
    isShowWorkingHours,
    setIsShowWorkingHours
  };
});
