<template>
  <div>
    <vxe-table
      align="center"
      border="inner"
      show-overflow
      :column-config="{ resizable: true }"
      max-height="400"
      :data="props.enumList"
      :edit-config="{ trigger: 'dblclick', mode: 'cell' }"
      :row-config="{ isHover: true }"
    >
      <vxe-column type="seq" width="60" title="序号"></vxe-column>
      <vxe-column field="name" title="名称" width="250"> </vxe-column>
      <vxe-column field="name" title="配置详情">
        <template #default="{ row }">
          <div class="techGroup">
            <el-tag
              v-for="(item, index) in row.value"
              :key="index"
              style="margin: 5px"
            >
              <EditTxt :value="item.label" :row="row" @on-change="editEnum" />
              <span
                class="clear"
                v-if="showClear"
                @click="clearEnum(row, index)"
              >
                ×
              </span>
            </el-tag>
          </div>
        </template>
        <template #edit="{ row }">
          <vxe-input v-model="row.name" type="text"></vxe-input>
        </template>
      </vxe-column>

      <vxe-column title="操作" width="180">
        <template #default="{ row }">
          <div class="operate">
            <el-button type="primary" @click="showAddEnum(row)">添加</el-button>
            <el-button
              type="danger"
              v-if="!showClear"
              @click="setShowClear(true)"
              >删除</el-button
            >
            <el-button v-else @click="setShowClear(false)" type="primary"
              >完成</el-button
            >
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>

  <!-- 字典弹窗 -->
  <el-dialog v-model="addDialogVisible" title="字典列表" width="30%">
    <div>
      <el-input
        ref="ipt"
        v-model="addEnumTxt"
        type="text"
        style="width: 80%"
        @keyup.enter="addEnum(currentRow)"
      ></el-input>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button @click="addEnum(currentRow)" type="primary">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { defineProps, onMounted, ref, watch, withDefaults } from 'vue'

import EditTxt from './EditTxt.vue'

type PropsType = {
  enumList: []
  update: (data: any, type: string) => void
  showClear: boolean
  setShowClear: (show: boolean) => void
}
const props = withDefaults(defineProps<PropsType>(), {
  enumList: () => [],
  showClear: false,
  update: () => {},
  setShowClear: () => {},
})

const addDialogVisible = ref<boolean>(false)
const addEnumTxt = ref('')
const currentRow = ref()
const showAddEnum = (row: any) => {
  addDialogVisible.value = true
  currentRow.value = row
}

// 新增
const addEnum = (row: any) => {
  if (!addEnumTxt.value) {
    return
  }
  const obj = {
    label: addEnumTxt.value,
    value: addEnumTxt.value,
  }

  row.value.unshift(obj)
  const query = JSON.parse(JSON.stringify(row))
  query.value = JSON.stringify(query.value)
  props.update(query, '新增')
  addEnumTxt.value = ''
  addDialogVisible.value = false
}

// 删除
const clearEnum = (row: any, index: number) => {
  row.value.splice(index, 1)
  const query = JSON.parse(JSON.stringify(row))
  query.value = JSON.stringify(query.value)
  props.update(query, '删除')
}

// 编辑
const editEnum = async (n: string, before: string, row: any) => {
  row.value.forEach((item: any) => {
    if (item.label === before) {
      item.label = n
      item.value = n
    }
  })
  const query = JSON.parse(JSON.stringify(row))
  query.value = JSON.stringify(query.value)
  props.update(query, '更新')
}

const ipt = ref()
onMounted(() => {
  setTimeout(() => {
    ipt.value?.input.focus()
  }, 0)
})
watch([() => addDialogVisible.value], () => {
  if (addDialogVisible.value) {
    console.log(ipt.value?.input)

    setTimeout(() => {
      ipt.value?.input.focus()
    }, 0)
  }
})
</script>

<style lang="scss" scoped>
:deep(.techGroup) {
  display: flex;
  flex-wrap: wrap;
  justify-content: left;
  max-height: 200px;
  padding: 10px 0;
  overflow-y: auto;

  .el-tag {
    --el-tag-bg-color: '#fff';
    --el-tag-border-color: '#0c419a';
  }
}

:deep(.vxe-cell) {
  padding: 0;
  height: auto !important;
}

:deep(.clear) {
  color: #f56c6c;
  cursor: pointer;
}

:deep(.operate) {
  button {
    width: 50px;
    height: 22px;
    font-size: 12px;
  }

  .el-button--primary {
    color: #0c419a !important;
    background-color: #fff !important;
    border: 1px solid #0c419a !important;

    &:hover {
      background-color: #ecf5ff !important;
    }
  }

  .el-button--danger {
    color: #a60202 !important;
    background-color: #fff !important;
    border: 1px solid #a60202 !important;

    &:hover {
      background-color: #f5eeee !important;
    }
  }
}

:deep(.vxe-body--column) {
  font-size: 12px;
}

:deep(.vxe-header--column) {
  background: none !important;
  background-color: #fff !important;
}

:deep(.vxe-cell--title) {
  font-size: 12px;
  color: #646466;
}

:deep(.vxe-table--body-wrapper) {
  tbody {
    .vxe-body--column {
      height: auto !important;

      &:nth-child(3) {
        .vxe-cell {
          max-height: 200px;
        }
      }
    }
  }
}
</style>
