<template>
  <div class="recources-represintation">
    <YSkeleton class="recources-represintation__switch" />
    <YSkeleton class="recources-represintation__switch" />
    <YSkeleton class="recources-represintation__table" />
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'SkeletonResoucesRepresintation'
});
</script>

<style scoped>
.recources-represintation {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  width: calc(100% - 9px);
}
.recources-represintation__switch {
  height: 36px;
  flex-shrink: 0;
}

.recources-represintation__table {
  height: 100%;
}
</style>
