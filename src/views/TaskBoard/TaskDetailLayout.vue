<template>
  <ModalRight
    class="task-modal short-information__modal"
    :class="{ 'task-modal--expanded': expanded }"
    :data-testid="dataTestid"
    :open="open"
    @unmount-close="emit('unmount-close')"
    @unmount-support="emit('unmount-support')"
  >
    <div
      class="task-modal__body"
      :class="{ 'task-modal__body--expanded': expanded }"
    >
      <slot name="header" />
      <hr class="task-modal__divider" />
      <div
        class="task-modal__columns"
        :class="{ 'task-modal__columns--expanded': expanded }"
      >
        <div class="task-modal__left"><slot /></div>
        <div v-show="expanded" class="task-modal__right">
          <slot name="right" />
        </div>
        <slot name="portals" />
      </div>
    </div>
    <template v-if="$slots.bottom" #bottom><slot name="bottom" /></template>
  </ModalRight>
</template>
<script setup lang="ts">
import ModalRight from '@/UI/ModalRight.vue';
import type { ITaskDetailLayoutProps } from './interface/task-detail-layout';

withDefaults(defineProps<ITaskDetailLayoutProps>(), {
  expanded: false,
  dataTestid: 'ModalTask'
});

const emit = defineEmits<{ 'unmount-close': []; 'unmount-support': [] }>();
</script>
<style scoped>
/* Нижняя панель создания общая для задачи и сделки. */
:deep(.task-modal__bottom-buttons) {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.task-modal :deep(.modal-right__bottom) {
  z-index: 1000;
  flex: 0 0 auto;
  isolation: isolate;
  background-color: var(--surface-overlay, #fff);
}

.task-modal {
  --task-modal-main-content-width: 750px;
  --task-modal-expanded-comments-width: clamp(420px, calc(35vw - 30px), 570px);
  --task-modal-date-control-width: 140px;
  /* Нативное окно не растягивает строку сетки по высоте длинного описания. */
  grid-template-rows: minmax(0, 1fr);
}

/* === Ширина модала (как у доски) === */
.task-modal :deep(.modal-yui-kit__modal-content) {
  width: min(calc(var(--task-modal-main-content-width) + 30px + 30px), 100vw);
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.task-modal :deep(.modal-right__content) {
  box-sizing: border-box;
  height: 100%;
  min-height: 0;
}

.task-modal :deep(.modal-right__main) {
  flex: 1;
  min-height: 0;
}

/* === Расширенный модал === */
.task-modal.task-modal--expanded :deep(.modal-yui-kit__modal-content) {
  width: min(
    calc(
      var(--task-modal-main-content-width) + 20px +
        var(--task-modal-expanded-comments-width) + 30px + 30px
    ),
    100vw
  );
}

/* === Body === */
.task-modal__body {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

/* === Columns wrapper === */
.task-modal__columns {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.task-modal__columns--expanded {
  flex-direction: row;
  margin-top: 20px;
}

.task-modal__left {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
}

.task-modal__columns--expanded .task-modal__left {
  box-sizing: border-box;
  flex: 0 1 calc(var(--task-modal-main-content-width) + 20px);
  padding-right: 20px;
}

/* В expanded убираем нижний border у описания */
:deep(.task-modal__description) {
  padding: 16px 0;
  border-bottom: 1px solid var(--border-table);
  flex: 1 0 auto;
  min-height: 180px;
  position: relative;
  z-index: 2;
}

:deep(.task-modal__description:has(.content-editor-slash-menu)),
:deep(.task-modal__description:has(.formatting-toolbar)),
:deep(.task-modal__description:has(.tiptap-editor__table-toolbar)) {
  z-index: 300;
}

.task-modal__columns--expanded :deep(.task-modal__description) {
  border-bottom: none;
}

.task-modal__right {
  box-sizing: border-box;
  width: auto;
  flex: 0 1 var(--task-modal-expanded-comments-width);
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border-table);
  padding-left: 20px;
  padding-top: 20px;
  overflow-y: hidden;
  overflow-x: hidden;
  min-width: 0;
}

.task-modal__right :deep(.task-comments__content) {
  /* Переключатель остаётся над прокруткой при смене длинных и коротких вкладок. */
  overflow-y: auto;
  overflow-x: hidden;
}

.task-modal__divider {
  border: none;
  border-top: 1px solid var(--border-table);
  margin: 0;
}
.task-modal__right :deep(.center_block) {
  height: auto;
  padding-bottom: 0;
}
.task-modal__right :deep(.comments-container) {
  height: 100%;
  min-height: 0;
}
:deep(.task-modal__title-input) {
  width: 100%;
  border: none;
  outline: none;
  font-size: 20px;
  font-weight: 400;
  color: var(--text-primary);
  padding: 0;
  margin-bottom: 12px;
  background: transparent;
  box-sizing: border-box;
}

:deep(.task-modal__title-input)::placeholder {
  color: var(--text-disabled);
}
:deep(.task-modal__custom-input) {
  --radius: 10px;
  flex: 0 0 var(--task-modal-date-control-width);
  width: var(--task-modal-date-control-width);
  height: 34px;
  margin-left: auto;
  box-sizing: border-box;
}

:deep(.task-modal__custom-input .input-yui-kit__input) {
  height: 100%;
  padding: 7px 10px;
}
/* === Общий компактный фильтр для атрибутов === */
:deep(.task-modal__compact-filter) {
  --filter-padding: 7px 10px;
  --board-user-filter-options-left: auto;
  --board-user-filter-options-right: 0;
  margin-left: auto;
  width: fit-content;
}

:deep(.task-modal__compact-filter .select-list-yui-kit) {
  --width: fit-content;
  position: relative;
}

:deep(.task-modal__compact-filter .filter__header) {
  height: 34px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
}

:deep(.task-modal__compact-filter .filter__header-title:empty) {
  display: none;
}

:deep(.task-modal__compact-filter .filter__header:hover) {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: transparent;
}

:deep(
    .task-modal__compact-filter
      .filter__options-badge.default-yui-kit
      span.badges-text
  ) {
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
}

:deep(.task-modal__compact-filter .filter__values) {
  right: 0;
  left: auto;
}

/* === Фильтр утверждения (YFilterTag компактный) === */
:deep(.task-modal__approval-tag) {
  margin-left: auto;
  width: fit-content;
}

:deep(.task-modal__approval-tag .filter-yui-kit__wrapper) {
  height: 34px;
  padding: 7px 10px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  gap: 5px;
}

:deep(.task-modal__approval-tag .filter-yui-kit__wrapper:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}

:deep(.task-modal__approval-tag .filter-yui-kit__select-wrapper) {
  right: 0;
  left: auto;
  min-width: 120px;
  width: auto;
}

/* Скрываем дивидер когда ничего не выбрано */
:deep(
    .task-modal__approval-tag
      .filter-yui-kit__select-list.selected-yui-kit:not(
        :has(.green-yui-kit, .red-yui-kit)
      )
      + .filter-yui-kit__select__divider
  ) {
  display: none;
}

/* Скрываем иконку фильтра */
:deep(.task-modal__approval-tag .filter-yui-kit__wrapper > .icon-yui-kit) {
  display: none;
}

/* Скрываем badge «Все» (класс default-yui-kit) */
:deep(.task-modal__approval-tag .base-yui-kit.default-yui-kit) {
  display: none;
}

/* Когда тег выбран: скрываем title «Не выбрано» */
:deep(
    .task-modal__approval-tag
      .filter-yui-kit__wrapper:has(.green-yui-kit, .red-yui-kit)
      > span
  ) {
  display: none;
}

/* Стиль span «Не выбрано»: точно как badge default-yui-kit */
:deep(.task-modal__approval-tag .filter-yui-kit__wrapper > span) {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  line-height: normal;
}

/* === Системные даты и атрибут даты (компактные) === */
:deep(.task-modal__due-date) {
  flex: 0 0 var(--task-modal-date-control-width);
  margin-left: auto;
  width: var(--task-modal-date-control-width);
}

:deep(.task-modal__due-date .date-picker-yui-kit__wrapper),
:deep(.task-modal__due-date .popover-wrapper),
:deep(.task-modal__due-date .popover-trigger),
:deep(.task-modal__due-date .data-picker-choose) {
  width: 100%;
}

:deep(.task-modal__due-date .date-picker-yui-kit__header-btn) {
  --header-padding: 7px 10px;
  --border: var(--border-table);
  flex-wrap: nowrap;
  width: 100%;
  padding-left: 10px;
  height: 34px;
  box-sizing: border-box;
  white-space: nowrap;
}

:deep(.task-modal__due-date .date-picker-yui-kit__header-btn > span) {
  min-width: 0;
  white-space: nowrap;
}

:deep(
    .task-modal__due-date
      .date-picker-yui-kit__header-btn
      > .icon-yui-kit:first-child
  ) {
  display: none;
}

:deep(.task-modal__custom-number) {
  --radius: 10px;
  flex: 0 0 var(--task-modal-date-control-width);
  width: var(--task-modal-date-control-width);
  min-width: 0;
  max-width: var(--task-modal-date-control-width);
  height: 34px;
  margin-left: auto;
  box-sizing: border-box;
}

:deep(.task-modal__custom-number .input-yui-kit__input) {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 7px 10px;
}

:deep(.task-modal__custom-number .input-yui-kit__buttons) {
  margin-right: 6px;
}

:deep(.task-modal__custom-number .input-yui-kit__buttons button) {
  width: 20px !important;
  height: 13px !important;
}

:deep(.task-modal__custom-number .input-yui-kit__buttons .icon-yui-kit) {
  width: 11px;
  height: 11px;
}

:deep(.task-modal__due-date .date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}

:deep(.task-modal__due-date .date-picker-yui-kit__wrapper) {
  position: relative;
  z-index: 100;
}

:deep(.task-modal__due-date .date-picker-close-yui-kit) {
  padding: 0;
  min-height: auto;
  min-width: auto;
}

:deep(.task-modal__comments-section) {
  padding-top: 16px;
  min-width: 0;
}
:deep(.task-modal__left .comments-container) {
  height: auto;
}
:deep(.task-modal__comments-section .center_block) {
  height: auto;
  padding-bottom: 0;
}
</style>
