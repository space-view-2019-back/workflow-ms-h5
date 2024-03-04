<template>
  <div class="flow-editor-node route" v-if="data?.children?.length">
    <div class="top-h-line"></div>
    <el-button
      class="add-branch"
      :disabled="!user.isSYS_MANAGE"
      type="primary"
      plain
      round
      @click="addBranch"
    >
      添加分支
    </el-button>
    <div class="branches">
      <flow-branch
        :data="item"
        v-for="item in data?.children"
        :key="item.fakeId"
      ></flow-branch>
    </div>
    <div class="bottom-h-line"></div>
    <div class="bottom-v-line"></div>
    <el-icon class="add-node-btn bottom-btn" v-if="user.isSYS_MANAGE"
      ><CirclePlus />
      <div class="expand-bottom-btn"></div>
      <div class="add-node-btn-con">
        <div @click="addBranchOrCard(NodeOperateTypeEnum.TECHNOLOGY)">
          <svg-icon icon-class="setting" />
          <span>技术节点</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.QUALITY)">
          <svg-icon icon-class="security2" />
          <span>质量节点</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.MILEPOST)">
          <svg-icon icon-class="milestone" />
          <span>里程碑</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.BRANCH)">
          <svg-icon icon-class="branch" />
          <span>分支</span>
        </div>
      </div>
    </el-icon>
  </div>
</template>
<script setup lang="ts">
import FlowBranch from './FlowBranch.vue';
import { CirclePlus } from '@element-plus/icons-vue';
import SvgIcon from '@/components/SvgIcon/index.vue';
import EvenBus from '@/utils/eventbus';
import { useUserStore } from '@/store/modules/user';
import { NodeOperateTypeEnum } from '../types';

const props = defineProps({
  data: { type: Object }
});

const user = useUserStore();
function addBranch() {
  EvenBus.$emit('addSiblingBranch', props.data);
}
function addBranchOrCard(type: NodeOperateTypeEnum) {
  if (type === NodeOperateTypeEnum.BRANCH) {
    EvenBus.$emit('addBranch', props.data);
  } else {
    EvenBus.$emit('addCard', { propsData: props.data, nodeType: type });
  }
}
</script>
<style lang="scss" scoped>
.add-node-btn {
  z-index: 9;
}
.add-node-btn-con {
  background-color: #fff;
  display: none;
  position: absolute;
  padding: 10px;
  left: 34px;
  top: -12px;
  border-radius: 4px;
  z-index: 9;
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.075);
  div {
    display: flex;
    align-items: center;
    flex-direction: column;
    width: 76px;
    padding: 4px;
    border-radius: 4px;
    span {
      display: block;
      height: 22px;
      padding: 0 4px;
      font-size: 14px;
      font-style: normal;
      color: #5a5b6a;
    }
    .flow-icon {
      width: 1em;
      height: 1em;
      vertical-align: -0.15em;
      fill: #1677ff;
      overflow: hidden;
    }
  }
  & > div:hover {
    background-color: #4d82ff33;
  }
  &:after {
    content: '';
    position: absolute;
    background-color: #fff;
    width: 10px;
    height: 10px;
    border-top: solid 4px #fff;
    border-right: solid 4px #fff;
    transform: rotate(-135deg);
    left: -3px;
    top: 18px;
    z-index: -1;
  }
}
.bottom-btn {
  position: relative;
  &:hover .add-node-btn-con {
    display: flex !important;
    justify-content: space-between;
  }
}
.expand-bottom-btn {
  position: absolute;
  top: 0;
  left: 0;
  width: 35px;
  height: 35px;
  &:hover + .bottom-btn .add-node-btn-con {
    display: flex !important;
    justify-content: space-between;
  }
}
.add-branch {
  padding: 7px 15px;
  width: 80px;
  height: 28px;
}
</style>
