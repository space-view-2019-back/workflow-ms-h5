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

const props = defineProps({
  data: { type: Object }
});

const getCompName = computed(() => {
  let type = props.data?.type;
  if (type === 'card') {
    return 'FlowCard';
  } else if (type == 'branch') {
    /* route内的children是横向排列，data.items至少两个 */
    return 'FlowRoute';
  }
});
</script>
<style lang="scss" scoped></style>
