<template>
  <div class="board-column"><slot /></div>
</template>
<style scoped>
.board-column {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
  min-height: 0;
  transition: opacity 0.15s;
}
</style>
