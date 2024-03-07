<template>
  <div class="SetWorkingHours">
    <div class="config">
      <div class="left">
        <span class="garden"></span>
        <span class="garden"></span>
        <span class="garden"></span>
        <span class="garden"></span>
      </div>
      <div class="right">
        <el-button
          type="primary"
          class="config-button"
          :icon="Select"
          color="#e6f7f4"
          @click="showSetClassification"
        >
          分类配置
        </el-button>
      </div>
    </div>
    <div class="day">
      <div class="time">
        <span class="garden"></span>
        今天 2024-03-04
      </div>
      <div
        class="checkout-set"
        v-if="showInput"
        @click="showInput = !showInput"
      >
        填报
      </div>
      <div class="checkout-set" v-else @click="showInput = !showInput">
        <el-icon><Edit color="#60480e" /></el-icon>
        <span class="ml-1"> 工时共{{ dayHours }}小时</span>
      </div>
    </div>
    <div class="working-hours">
      <div class="item" v-for="(item, index) in detailList" :key="index">
        <!-- 型号 -->
        <div class="model" v-if="isModel(item)">
          <div class="title">
            {{ item.groupName }}
            <img src="@/assets/icons/plus.svg" @click="showAddDialog" />
          </div>

          <div
            class="item-list model-item-list"
            v-for="children in item.detailList"
            :key="children.reqId"
          >
            <div class="header">
              <img
                src="@/assets/icons/satellite-solid.svg"
                @click="showAddDialog"
                v-if="isModel(item)"
              />
              <div class="children-title">
                {{ children.mainName }} / {{ children.subName }}
              </div>
            </div>

            <div
              class="children-node"
              v-for="childrenNode in children.detailList"
              :key="childrenNode.signKey"
            >
              <div class="label">
                {{ childrenNode.subName }} >>
                {{ childrenNode.mainName }}
              </div>
              <div class="ipt">
                <el-input
                  v-if="showInput"
                  v-model="childrenNode.workTime"
                  class="w-50 m-2"
                  placeholder=" "
                  clearable
                  type="number"
                  @blur="setWorkTimeUpdateRecord(childrenNode, item)"
                />
                <span v-else class="hours">
                  {{ childrenNode.workTime }} 时
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="other" v-else>
          <div class="title">
            {{ item.groupName }}
          </div>
          <div
            class="item-list"
            v-for="children in item.detailList"
            :key="children.reqId"
          >
            <div class="label">
              {{ children.subName }} >>
              {{ children.mainName }}
            </div>
            <div class="ipt">
              <el-input
                v-if="showInput"
                v-model="children.workTime"
                class="w-50 m-2"
                placeholder=" "
                clearable
                type="number"
                @blur="setWorkTimeUpdateRecord(children, item)"
              />

              <span v-else class="hours"> {{ children.workTime }} 时 </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="addVisible" title="创建其他" width="480" class="dialog">
      <el-form
        label-position="left"
        :model="form"
        :rules="rules"
        label-width="100"
        style="max-width: 600px"
      >
        <el-form-item label="型号: " prop="styleId">
          <el-cascader
            :show-all-levels="false"
            v-model="form.styleId"
            :options="options"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="流程名称: " prop="typeId">
          <el-cascader
            :show-all-levels="false"
            v-model="form.typeId"
            :options="options"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="描述: " prop="description">
          <el-input v-model="form.description" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addVisible = false">取消</el-button>
          <el-button color="#0c419a">确认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Select, Edit } from '@element-plus/icons-vue';

import { useWorkingHours } from '@/store/modules/workingHours';

import {
  workTimeRecordDetail,
  workTimeUpdateRecord
} from '@/api/workingHoursFilling/index';
import { WorkTimeRecordDetail } from '@/api/workingHoursFilling/types';

import DateUtils from '@/utils/dateUtil';

const workingHoursStore = useWorkingHours();

/**
 * 当前时间
 */
const currentTime = ref('');

/**
 * 是否展示选择框
 */
const showInput = ref(false);

/**
 * 添加型号
 */
const addVisible = ref(false);
const form = reactive({
  description: '',
  styleId: 0,
  typeId: 0,
  workDate: ''
});
const options = [
  {
    value: 'resource',
    label: 'Resource',
    children: [
      {
        value: 'axure',
        label: 'Axure Components'
      },
      {
        value: 'sketch',
        label: 'Sketch Templates'
      },
      {
        value: 'docs',
        label: 'Design Documentation'
      }
    ]
  }
];
const rules = reactive({
  description: [{ required: true, message: ' ', trigger: 'blur' }],
  typeId: [{ required: true, message: ' ', trigger: 'blur' }],
  styleId: [{ required: true, message: ' ', trigger: 'blur' }]
});
const showAddDialog = () => {
  addVisible.value = true;
};

const showSetClassification = () => {
  workingHoursStore.setIsShowWorkingHours(false);
};

/**
 * 判断是否是型号项目
 */
const isModel = (row: WorkTimeRecordDetail): boolean => {
  if (row.groupName == '型号项目' && row.model) {
    return true;
  }
  return false;
};

/**
 * 获取填报详情（日）
 */
const detailList = ref<WorkTimeRecordDetail[]>([]);
const dayHours = ref(0);
const getHours = (data: WorkTimeRecordDetail[]) => {
  data.forEach(item => {
    if (item.detailList && item.detailList.length) {
      getHours(item.detailList);
    } else {
      dayHours.value = dayHours.value + (item.workTime || 0);
    }
  });
};

const getWorkTimeRecordDetail = async () => {
  const res = await workTimeRecordDetail({
    date: currentTime.value
  });

  getHours(res.info);
  detailList.value = res.info;
};

/**
 * 更新数据
 */
const setWorkTimeUpdateRecord = async (data: any, parentNode: any) => {
  if (!data.workTime) {
    return;
  }
  const query = {
    ...data,
    workDate: currentTime.value,
    typeId: data.reqId,
    recordType: parentNode.model ? 1 : 2
  };
  const res = await workTimeUpdateRecord(query);
  console.log("🚀 ~ setWorkTimeUpdateRecord ~ res:", res)
  dayHours.value = 0
  getWorkTimeRecordDetail()
};

onMounted(() => {
  const date = new Date();
  currentTime.value = DateUtils.formatByDefault(date).split(' ')[0];
  getWorkTimeRecordDetail();
});
</script>

<style scoped lang="scss">
.SetWorkingHours {
  height: 100%;
  padding: 16px;
  padding-right: 0;
  box-shadow: 20px 0px 30px 0px rgba(0, 0, 0, 0.5);

  .config {
    display: flex;
    .left {
      flex: 1;
      .garden {
        display: inline-block;
        margin-right: 8px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: #047857;

        &:nth-child(2) {
          background-color: #b33f2e;
        }

        &:nth-child(3) {
          background-color: #0c419a;
        }

        &:nth-child(4) {
          background-color: #585757;
        }
      }
    }
    .right {
      flex: 1;
      text-align: right;
      padding-right: 16px;
      .config-button {
        font-size: 10px;
        height: 24px;
        line-height: 24px;
        border-radius: 100px;
        border: 1px solid #66cdbb;
        background: #e6f7f4;
      }
    }
  }
  .day {
    margin-top: 16px;
    margin-bottom: 10px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-right: 16px;
    color: #0c419a;
    font-family: 'Microsoft YaHei';
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 20px; /* 153.846% */

    .garden {
      display: inline-block;
      margin-right: 8px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #585757;
    }

    .checkout-set {
      display: flex;
      align-items: center;
      padding: 0 10px;
      font-size: 12px;
      border-radius: 100px;
      background-color: #fef7e9;
      border: 1px solid #f6d17b;
      color: #60480e;
      cursor: pointer;
      user-select: none;
    }
  }
  .working-hours {
    padding-right: 16px;
    height: calc(100% - 65px);
    overflow-y: auto;
    scrollbar-width: auto !important;
    &::-webkit-scrollbar {
      display: block;
      width: 6px !important;
      height: 6px !important;
      background-color: #ffffff !important;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 6px;
      background: rgb(231, 231, 231) !important;
    }

    &::-webkit-scrollbar-track {
      border-radius: 6px;
    }
    .item {
      margin-bottom: 20px;
      .title {
        display: inline-block;
        margin-bottom: 8px;
        background: #8b5cf6;
        border-radius: 6px;
        color: #fff;
        padding: 0 10px;
        font-size: 12px;
        height: 20px;
        line-height: 20px;
        img {
          display: inline-block;
          cursor: pointer;
        }
      }
      .item-list,
      .children-node {
        padding-left: 8px;
        line-height: 20px;
        color: #000;
        font-family: 'Microsoft YaHei';
        font-size: 12px;
        font-style: normal;
        margin-bottom: 8px;

        display: flex;
        align-items: center;
        .label {
          width: 65%;
          max-width: 210px;
          line-height: 28px;
          text-overflow: -o-ellipsis-lastline;
          overflow: hidden; //溢出内容隐藏
          text-overflow: ellipsis; //文本溢出部分用省略号表示
          display: -webkit-box; //特别显示模式
          -webkit-line-clamp: 2; //行数
          line-clamp: 2;
          -webkit-box-orient: vertical; //盒子中内容竖直排列
        }
        .ipt {
          flex: 1;
          margin-left: 20px;
          :deep(.el-input__wrapper) {
            height: 28px;
            width: 140px;
          }
          .el-input {
            margin: 0;
          }
        }

        .hours {
          display: block;
          text-align: right;
          color: #0c419a;
          font-family: 'Microsoft YaHei';
          font-size: 12px;
          font-style: normal;
          font-weight: 700;
          line-height: normal;
          letter-spacing: 4px;
        }
      }

      .model-item-list {
        display: block;
        .header {
          display: flex;
        }
        .children-title {
          margin-left: 10px;
          color: #212121;
          font-family: 'Microsoft YaHei';
          font-size: 12px;
          font-style: normal;
          font-weight: 700;
        }
      }
    }
  }
}

:deep(.dialog) {
  .el-dialog__title {
    font-size: 14px;
    font-weight: 700;
  }
}
</style>
