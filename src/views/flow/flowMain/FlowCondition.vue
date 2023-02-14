<template>
  <div class="flow-editor-node condition">
    <div class="flow-editor-node-container">
      <div class="larkflowpath node-condition">
        <div class="larkflow-filter-container" @click="handleCard">
          <el-icon
            class="filter-close"
            v-if="user.isSYS_MANAGE"
            @click.stop="delBranch"
            ><Close
          /></el-icon>
          <div class="node-condition-con">
            <span style="font-weight: bold">条件设置</span>
            <div class="condition-content">
              <span>222</span>
            </div>
          </div>
        </div>
        <!-- 删除分支时的蒙版 -->
        <div v-if="isShowMask" :class="{ 'condition-mask': isShowMask }">
          <el-button @click="isShowMask = false" size="small">取消</el-button>
          <el-button @click="confirmDelBranch" size="small">删除</el-button>
        </div>
      </div>
    </div>
    <div class="bottom-v-line"></div>
    <i class="el-icon-circle-plus-outline add-node-btn" @click="addCard"></i>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { Close } from '@element-plus/icons-vue';
import SvgIcon from '@/components/SvgIcon/index.vue';
import EvenBus from '@/utils/eventbus';

const props = defineProps({
  data: { type: Object }
});

const isShowMask = ref<boolean>(false);

function handleCard() {
  // this.$EventBus.$emit('showApplicationFault', this.data)
}
function addCard() {
  EvenBus.$emit('addCard', props.data);
}
/**
 * 删除分支（条件）
 */
function delBranch() {
  isShowMask.value = true;
}
function confirmDelBranch() {
  EvenBus.$emit('delBranch', props.data);
  isShowMask.value = false;
}
</script>
<style lang="scss" scoped>
.condition-content {
  height: 42px;
  overflow-y: scroll;
}
.condition-mask {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  height: 102px;
  width: 310px;
  left: 0;
  top: 0;
  border-radius: 8px;
  background-color: rgba(0, 0, 0, 0.8);
  .el-button:nth-child(1) {
    background-color: transparent;
    color: #fff;
  }
}
</style>
