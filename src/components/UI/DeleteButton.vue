<template>
  <!--
    TODO: [LIB-CANDIDATE] Вынести в sep-yui как YDeleteButton.
    Переиспользуемая кнопка удаления с семантическим красным цветом.
    Props:
      - label: текст кнопки (default: 'Удалить')
    Emits:
      - click: пользователь нажал кнопку
  -->
  <button
    class="delete-button"
    type="button"
    :data-testid="dataTestid"
    @click.stop="emit('click')"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<script setup lang="ts">
defineOptions({ name: 'DeleteButton' });

withDefaults(
  defineProps<{
    label?: string;
    dataTestid?: string;
  }>(),
  {
    label: 'Удалить',
    dataTestid: 'DeleteButton'
  }
);

const emit = defineEmits<{
  (e: 'click'): void;
}>();
</script>

<style scoped>
.delete-button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: var(--semantic-error, #ff6868);
  padding: 5px;
  border-radius: 5px;
  text-align: left;
  transition:
    background 0.15s,
    color 0.15s;
  width: 100%;
}

.delete-button:hover {
  background: var(--table-surface-hover, #f2f7ff);
  color: var(--semantic-error, #ff6868);
}
</style>
