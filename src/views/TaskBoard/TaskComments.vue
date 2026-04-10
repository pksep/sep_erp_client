<template>
  <div class="task-comments" :data-testid="dataTestid">
    <!-- Комментарии -->
    <div class="task-comments__content">
      <div class="task-comments__input-area">
        <input
          class="task-comments__input"
          placeholder="Начните печатать..."
          :data-testid="`${dataTestid}-Input`"
        />
        <div class="task-comments__input-actions">
          <button class="task-comments__action-btn">
            <YIcon color="#b8b8b8" name="paper-clip" :height="16" :width="16" />
          </button>
          <button class="task-comments__action-btn">
            <YIcon color="#b8b8b8" name="smile" :height="16" :width="16" />
          </button>
          <button class="task-comments__action-btn">
            <YIcon color="#b8b8b8" name="at-sign" :height="16" :width="16" />
          </button>
          <button class="task-comments__send-btn">
            <YIcon
              color="#b8b8b8"
              name="plane-right"
              :height="16"
              :width="16"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'TaskComments' });

withDefaults(
  defineProps<{
    dataTestid?: string;
  }>(),
  {
    dataTestid: 'TaskComments'
  }
);
</script>

<style scoped>
.task-comments {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.task-comments__content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.task-comments__input-area {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: var(--background-light-color, #f8f8f8);
  border-radius: 8px;
  padding: 12px;
}

.task-comments__input {
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--text-black);
}

.task-comments__input::placeholder {
  color: #b8b8b8;
}

.task-comments__input-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.task-comments__action-btn,
.task-comments__send-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  transition: background 0.15s;
}

.task-comments__action-btn:hover,
.task-comments__send-btn:hover {
  background: var(--primary-hoverLight, #f2f7ff);
}

.task-comments__send-btn {
  margin-left: auto;
}
</style>
