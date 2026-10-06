<template>
  <div class="board-column__header"><slot /></div>
</template>
<style scoped>
.board-column__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
  height: 50px;
  background: var(--surface-overlay);
  border-radius: 5px;
  padding: 0 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
</style>
