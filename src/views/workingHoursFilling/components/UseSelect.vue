<template>
  <div></div>
</template>

<script setup lang="ts">
function showYearPicker() {
  var year = new Date().getFullYear(); // 获取当前年份

  for (var i = year - 30; i <= year + 30; i++) {
    // console.log(i);
  }
}

showYearPicker()
</script>

<style scoped lang="scss"></style>
