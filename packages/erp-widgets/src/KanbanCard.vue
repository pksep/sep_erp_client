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

/* Прежние строки карточки проекта; CRM подставляет собственные данные. */
.task-card :deep(.task-card__top) {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.task-card :deep(.task-card__number) {
  font-size: 12px;
  color: var(--text-secondary);
}

.task-card :deep(.task-card__title) {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary, #1a1a1a);
  margin-top: 10px;
  line-height: 1.4;
  word-break: break-word;
}

.task-card :deep(.task-card__bottom) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 10px;
  gap: 6px;
}

.task-card :deep(.task-card__bottom-left) {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
</style>
