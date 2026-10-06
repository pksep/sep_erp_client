<template>
  <div class="task-card"><slot /></div>
</template>
<style scoped>
.task-card {
  width: 100%;
  min-height: 102px;
  background: var(--surface-overlay, #fff);
  padding: 10px;
  border-radius: 5px;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: box-shadow 0.15s;
  box-sizing: border-box;
  position: relative;
}
.task-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
</style>
