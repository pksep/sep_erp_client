<template>
  <div class="board-loading-column" aria-hidden="true">
    <YSkeleton class="board-loading-column__header" />
    <div class="board-loading-column__cards">
      <YSkeleton
        v-for="index in 4"
        :key="index"
        class="board-loading-column__card"
      />
    </div>
  </div>
</template>

<style scoped>
.board-loading-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
}

.board-loading-column__header {
  height: 50px;
  flex-shrink: 0;
  border-radius: 5px;
}

.board-loading-column__cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  padding: 0 2px;
  overflow: hidden;
}

.board-loading-column__card {
  min-height: 112px;
  flex-shrink: 0;
  border-radius: 5px;
}

@media (prefers-reduced-motion: reduce) {
  .board-loading-column :deep(*) {
    animation: none !important;
  }
}
</style>
