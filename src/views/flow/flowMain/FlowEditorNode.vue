<template>
  <component :is="getCompName" :data="data"></component>
</template>
<script lang="ts">
import FlowCard from './FlowCard.vue';
import FlowRoute from './FlowRoute.vue';

export default {
  components: {
    FlowCard,
    FlowRoute
  }
};
</script>

<script setup lang="ts">
import { computed } from 'vue';
import { GroupTypeEnum } from '../types';

const props = defineProps({
  data: { type: Object }
});

const getCompName = computed(() => {
  let groupType = props.data?.groupType;
  if (groupType === GroupTypeEnum.CARD) {
    return 'FlowCard';
  } else if (groupType == GroupTypeEnum.BRANCH) {
    /* route内的children是横向排列，data.items至少两个 */
    return 'FlowRoute';
  }
});
</script>
<style lang="scss" scoped></style>
