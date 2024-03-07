<template>
  <div class="CalendarView-main">
    <div class="content" v-if="workingHoursStore.isShowWorkingHours">
      <div class="user-select">
        <el-form-item label="请选择" class="def-el-form-item">
          <el-select
            v-model="queryParams.user"
            placeholder=" "
            filterable
            clearable
          >
            <el-option
              v-for="item in [{ label: 1, name: '11' }]"
              :key="item.label"
              :label="item.label"
              :value="item.label"
            />
          </el-select>
        </el-form-item>

        <div class="working-hours">月均工时: 198</div>

        <UseSelect />
      </div>
      <!-- <CalendarView :events="eventslist" :year="2023" :month="5" height="1000">
      </CalendarView> -->
      <el-calendar v-model="value" id="calendar">
        <template #date-cell="{ data }">
          <div class="calendar-content">
            <div class="calendar-day">
              <div class="day">
                {{ data.day.split('-').slice(2).join('-') }}
              </div>

              <div class="tag">休</div>
            </div>
            <div class="calendar-events">
              <div class="event warn" v-for="(item, index) in 1" :key="index">
                <span v-if="data.type != 'next-month'"
                  >流程名称/太阳电池板太阳电池板太阳电池板太阳电池板...</span
                >
                <span class="hours" v-if="data.type != 'next-month'">5h</span>
              </div>
            </div>
            <div class="calendar-day-footer">
              <span>-</span>
              <span v-if="data.type != 'next-month'">共 6h</span>
            </div>
          </div>
        </template>
      </el-calendar>

      <div class="set-working-hours">
        <SetWorkingHours />
      </div>
    </div>

    <div class="setting" v-else>
      <Classification />
    </div>

    <!-- 设置分类树
    <el-dialog v-model="visible" title="分类管理" width="65%" destroy-on-close>
      <Classification />
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="visible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog> -->
  </div>
</template>

<script setup lang="ts">
import { workTimeRecordTotal } from '@/api/workingHoursFilling/index'
import { useWorkingHours } from '@/store/modules/workingHours'
import DateUtils from '@/utils/dateUtil'
import EvenBus from '@/utils/eventbus'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import Classification from './components/Classification.vue'
import SetWorkingHours from './components/SetWorkingHours.vue'
import UseSelect from './components/UseSelect.vue'

const workingHoursStore = useWorkingHours()

const queryParams = ref({
  user: '',
})
const value = ref(new Date())

const week = {
  0: '周日',
  1: '周一',
  2: '周二',
  3: '周三',
  4: '周四',
  5: '周五',
  6: '周六',
}
const setWeek = () => {
  const weekList = document.querySelectorAll('.el-calendar-table th')
  console.log(weekList, 'weekList')

  if (!weekList.length) {
    return setTimeout(() => {
      setWeek()
    }, 10)
  }

  weekList.forEach((item, index) => {
    item.innerHTML = week[index]
  })
}

onMounted(() => {
  setWeek()
  setDayHeight()
  window.addEventListener('resize', () => {
    setDayHeight()
  })
  document.getElementById('calendar')?.addEventListener('click', () => {
    setDayHeight()
  })

  getWorkTimeRecordTotal()

  // getWorkTimeRecordTotal();
})

watch([() => workingHoursStore.isShowWorkingHours], () => {
  if (workingHoursStore.isShowWorkingHours) {
    setWeek()
    setDayHeight()
  }
})

onBeforeUnmount(() => {
  workingHoursStore.setIsShowWorkingHours(true)
})

/**
 * 获取填报统计(月)
 */
const getWorkTimeRecordTotal = async () => {
  const date = new Date()
  const currentTime = DateUtils.formatByDefault(date).split(' ')[0]
  const res = await workTimeRecordTotal({
    date: currentTime,
  })
  console.log(res)
}

const setDayHeight = () => {
  const mainHeight =
    document.querySelector('.CalendarView-main .content')?.clientHeight || 0

  if (!mainHeight) {
    setTimeout(() => {
      setDayHeight()
    }, 10)
  }

  const length = document.querySelectorAll(
    '.el-calendar-table .el-calendar-table__row'
  ).length

  const boxHeight = (mainHeight - 54 - 90) / length
  document
    .querySelectorAll('.el-calendar__body .el-calendar-day')
    .forEach((item: any) => {
      item.style.height = `${boxHeight}px`
    })
}

/**
 * 设置分类树
 */
EvenBus.$on('showSetClassification', () => {
  visible.value = true
})
EvenBus.$on('backWorkingHours', () => {
  visible.value = false
})

const visible = ref(false)
</script>
<style scoped lang="scss">
.CalendarView-main {
  position: relative;
  height: 100%;

  .user-select {
    position: absolute;
    top: 22px;
    left: 16px;
    display: flex;

    .working-hours {
      width: 114px;
      height: 28px;
      margin-left: 12px;
      font-size: 12px;
      font-style: normal;
      font-weight: 400;
      line-height: 28px;
      color: #18181b;
      text-align: center;
      background-color: #f4f4f5;
      border-radius: 4px;
    }
  }

  .content {
    display: flex;
    align-content: center;
    height: 100%;
  }

  .tiny-calendar-view {
    flex: 1;
  }

  .set-working-hours {
    min-width: 400px;
    height: 100%;
  }

  :deep(.el-dialog__body) {
    padding-bottom: 10px;
  }

  .dialog-footer {
    :deep(.el-button:hover) {
      color: #07275c;
      background-color: #f0f0f0;
      border-color: transparent;
    }
  }
}

:deep(.tiny-calendar-view) {
  .tiny-calendar-view__header {
    flex-direction: row-reverse;
    justify-content: right;
    width: 100%;
    padding: 20px 0 16px;
    margin-bottom: 0;

    .tiny-radio-group,
    .tiny-calendar-view__tool {
      display: none !important;
    }

    button {
      margin-left: 10px;
    }
  }

  // 隐藏箭头
  .tiny-calendar-view-month__header {
    .header-left,
    .header-right {
      display: none;
    }
  }

  .header-main {
    li {
      flex: 1;
      height: auto !important;
      padding-left: 10px;
      border-left: 1px solid #e8e8e8;

      span {
        font-size: 14px;
        font-style: normal;
        font-weight: 400;
        line-height: normal;
        color: #969696;
      }
    }
  }

  .main-container {
    .date {
      font-size: 16px;
      font-style: normal;
      font-weight: 400;
      line-height: normal;
      color: #969696;
    }
  }
}

:deep(.el-calendar) {
  .el-calendar__header {
    height: 66px;
    border-bottom: 0;

    .el-calendar__title,
    .el-calendar__button-group {
      display: none;
    }
  }

  .el-calendar-day {
    padding-bottom: 0 !important;

    .day {
      color: #969696;
    }
  }

  .el-calendar-table__row {
    .prev,
    .next {
      position: relative;

      &::before {
        position: absolute;
        top: 0;
        left: 1px;
        width: calc(100% - 2px);
        height: 100%;
        content: ' ';

        // background-color: #f1f1f196;
      }

      .day {
        color: #e0e0e0;
      }
    }
  }

  .calendar-content {
    display: flex;
    flex-direction: column;
    height: 100%;

    .calendar-day {
      position: relative;
      margin-bottom: 8px;

      .tag {
        position: absolute;
        top: 0;
        right: 0;
        width: 26px;
        height: 26px;
        font-size: 14px;
        font-style: normal;
        font-weight: 400;
        line-height: 24px;
        color: #fff;
        text-align: center;
        background: #0c419a;
        border: 1px solid #0c419a;
        border-radius: 30px;
        border-radius: 50%;
      }
    }

    .calendar-events {
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      align-items: center;
      height: 100%;
      overflow-y: auto;

      .event {
        position: relative;
        width: 92%;
        padding: 4px 6px;
        padding-right: 28px;
        margin-bottom: 2px;
        overflow: hidden; // 溢出隐藏
        font-size: 12px;
        text-overflow: ellipsis; // 省略号
        white-space: nowrap; // 强制文本不换行
        border-radius: 4px;

        .hours {
          position: absolute;
          top: 50%;
          right: 4px;
          transform: translateY(-50%);
        }
      }

      .primary {
        color: #0c419a;
        background-color: #e7ecf5;

        .hours {
          color: #0c419a;
        }
      }

      .info {
        color: #585757;
        background-color: #e8e8e8;

        .hours {
          color: #585757;
        }
      }

      .warn {
        color: #f0b323;
        background-color: #fdf7e9;

        .hours {
          color: #f0b323;
        }
      }
    }

    .calendar-day-footer {
      display: flex;
      justify-content: space-between;
      padding: 0 5px;
      margin-top: 5px;
      font-size: 13px;
      font-style: normal;
      font-weight: 700;
      color: #0c419a;
    }
  }

  .el-calendar-table {
    th {
      padding-left: 10px;
      font-size: 14px;
      color: #898989;
      text-align: left;
      border: 1px solid #e8e8e8;
    }
  }

  .el-calendar__body {
    padding-top: 0;
  }
}

.setting {
  height: 100%;
  padding: 24px 16px 16px;
}

::v-deep(.def-el-form-item) {
  position: relative;

  .el-form-item__label {
    position: absolute;
    top: -2px;
    left: 20px;
    z-index: 1;
    height: 5px;
    padding: 0 10px;
    font-size: 10px;
    line-height: 5px;
    background-color: #fff;
  }

  .el-input__wrapper {
    width: 140px;
    height: 28px;
  }
}
</style>
