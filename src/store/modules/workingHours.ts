import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useWorkingHours = defineStore('workingHours', () => {
  // state
  // 展示工时 | 填报配置
  const isShowWorkingHours = ref<boolean>(false)
  // 展示导出
  const isShowExport = ref<boolean>(false)
  // 展示分类配置
  const isShowClassifySetting = ref<boolean>(false)

  // actions
  const setIsShowWorkingHours = (isShow: boolean) => {
    isShowWorkingHours.value = isShow
  }

  const setIsShowExport = (isShow: boolean) => {
    isShowExport.value = isShow
  }

  const setClassifySetting = (isShow: boolean) => {
    isShowClassifySetting.value = isShow
  }

  return {
    isShowWorkingHours,
    setIsShowWorkingHours,
    isShowExport,
    setIsShowExport,
    isShowClassifySetting,
    setClassifySetting,
  }
})
