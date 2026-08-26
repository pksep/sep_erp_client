<template>
  <YModal
    class="modal-right right-menu-modal"
    v-bind="props"
    :data-testid="`${props.dataTestid}`"
    @close="$emit('unmount-close')"
    @end-animation="$emit('unmount-end-animation')"
    @unmounted="$emit('unmount-unmounted')"
  >
    <div
      v-if="isLoaderVisible"
      class="modal-right__loader-wrapper"
      :data-testid="`${props.dataTestid}-LoaderWrapper`"
    >
      <div
        class="modal-right__loader-background"
        :data-testid="`${props.dataTestid}-LoaderWrapper-LoaderBackground`"
      >
        <YLoader
          class="modal-right__loader"
          :data-testid="`${props.dataTestid}-LoaderWrapper-LoaderBackground-Loader`"
        />
      </div>
    </div>

    <div
      v-else-if="props.isError"
      class="modal-right__error-content modal-right__content_with-bottom"
    >
      <div class="modal-right__error-close"></div>

      <div class="modal-right__error-main">
        <div class="modal-right__error-info">
          <YIcon
            class="modal-right__error-icon"
            height="30"
            name="warning"
            width="30"
          />

          <div class="modal-right__error-title">
            Модальное окно не загрузилось
          </div>

          <div class="modal-right__error-text">
            Не удалось получить данные. Проверьте соединение с интернетом или
            попробуйте обновить модальное окно
          </div>
        </div>

        <YButton
          class="modal-right__error-button"
          size="small"
          @click="$emit('unmount-refresh')"
        >
          <template #left-icon>
            <div class="modal-right__wrapper">
              <YIcon name="rearrange" :height="16" :width="16" />
            </div>
          </template>

          <template #default> Обновить модальное окно </template>
        </YButton>
      </div>

      <div class="modal-right__bottom">
        <YButton
          class="modal-right__button"
          type="outline"
          @click="$emit('unmount-close')"
        >
          Закрыть
        </YButton>
      </div>
    </div>

    <div
      v-else
      class="modal-right__content"
      :class="classContent"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <div
        class="modal-right__main"
        :class="classMain"
        :data-testid="`${props.dataTestid}-Main`"
      >
        <div v-if="$slots['title']" class="modal-right__header">
          <BaseTitle
            v-if="$slots['title']"
            class="modal-right__title"
            :data-testid="`${props.dataTestid}-Main-Title`"
            @unmount-support="props.onUnmountSupport"
          >
            <slot name="title"></slot>
          </BaseTitle>
          <YButton
            v-if="props.displayCloseBtn"
            class="modal-right__button"
            size="small"
            type="ghost"
            :data-testid="`${props.dataTestid}-Main-CloseButton`"
            @click="closeModal"
          >
            <YIcon name="cross-small" />
          </YButton>
        </div>

        <slot></slot>
      </div>

      <div
        v-if="$slots['bottom']"
        class="modal-right__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <slot name="bottom"></slot>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  useSlots,
  watch
} from 'vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { subscribeForbiddenAccess } from '@/utils/api/forbidden-interceptor';
import { IDataTestidProp } from '@/utils/types/types';
import type { IYModal } from '@/UI/interfaces/interfaces';

defineOptions({
  name: 'ModalRight'
});
let unsubscribeForbiddenAccess: (() => void) | null = null;
const slots = useSlots();
const props = withDefaults(
  defineProps<IYModal & { loader?: boolean } & IDataTestidProp>(),
  {
    height: '100%',
    loader: false,
    isError: false,
    dataTestid: 'ModalRight',
    displayCloseBtn: false
  }
);
const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-unmounted'): void;
  (e: 'unmount-end-animation'): void;
  (e: 'unmount-support'): void;
  (e: 'unmount-refresh'): void;
}>();

const state = reactive<{
  openModal: boolean;
}>({
  openModal: false
});

const isLoaderVisible = computed(
  () => props.loader && !state.hasForbiddenError
);

const classMain = computed(() => [
  {
    'modal-right__main_with-bottom': Boolean(slots.bottom)
  }
]);

const classContent = computed(() => [
  {
    'modal-right__content_with-bottom': Boolean(slots.bottom)
  }
]);

const closeModal = () => {
  state.openModal = false;

  emit('unmount-close');
};

/** Закрывает модалку, данные которой сервер запретил загружать текущей роли. */
const handleForbiddenAccess = (): void => {
  // Фоновый 403 не должен закрывать уже загруженное окно.
  if (!props.loader || state.hasForbiddenError) return;

  // Сначала скрываем loader, затем запускаем штатное закрытие потребителя.
  state.hasForbiddenError = true;
  closeModal();
};

watch(
  () => props.open,
  isOpen => {
    // Новое открытие начинает независимый цикл загрузки.
    if (isOpen) state.hasForbiddenError = false;
  }
);

watch(
  () => props.loader,
  isLoading => {
    // Успешное завершение очищает состояние предыдущей ошибки.
    if (!isLoading) state.hasForbiddenError = false;
  }
);

onUnmounted(() => {
  // Удалённая модалка больше не реагирует на глобальные ошибки запросов.
  unsubscribeForbiddenAccess?.();
  closeModal();
});

onMounted(() => {
  state.openModal = true;
  // Каждая открытая модалка самостоятельно оценивает своё состояние loader.
  unsubscribeForbiddenAccess = subscribeForbiddenAccess(handleForbiddenAccess);
});
</script>

<style scoped>
.modal-right {
  --modal-right-vertical-padding: 30px;
  --modal-right-horizontal-padding: 30px;

  border-top-left-radius: 10px;
  border-bottom-left-radius: 10px;
  width: max-content;
  & :deep(.modal-yui-kit__modal-content) {
    width: clamp(587px, 30vw, max-content);
  }
}

.modal-right__error-content,
.modal-right__content,
.modal-right__main {
  display: flex;
  flex-direction: column;
}

.modal-right__error-content,
.modal-right__content {
  padding: var(--modal-right-vertical-padding)
    var(--modal-right-horizontal-padding);

  justify-content: space-between;
  gap: 30px;

  width: 100%;
}

.modal-right__content_with-bottom {
  height: 100%;

  gap: 30px;
}

.modal-right__main {
  gap: 15px;
}

.modal-right__main_with-bottom {
  padding-bottom: var(--modal-right-vertical-padding);
}
.modal-right__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-right__title {
  margin: 0;
  font-weight: 700;
  --base-title-font-size: 20px;
}

.modal-right__bottom {
  position: sticky;
  z-index: 10;
  padding: 15px;
  width: 100%;
  bottom: var(--modal-right-vertical-padding);

  background-color: var(--surface-input-primary);
  border: 0.5px solid var(--border-table);

  border-radius: 10px;
  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.07);
}

.modal-right__loader-wrapper {
  z-index: 11;
  position: sticky;
  top: 0;
  left: 0;
  width: 100%;
  height: 0;
}

.modal-right__loader-background {
  position: absolute;
  top: 0;
  height: 100vh;
  width: 100%;

  display: flex;
  justify-content: center;
  align-items: center;

  background-color: rgba(0, 0, 0, 0.4);
}

.modal-right .modal-right__loader {
  --width: 185px;

  width: var(--width);
  height: var(--width);
  justify-content: center;
  border-radius: 16px;

  background-color: var(--surface-overlay);
}

.modal-right__error-main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 20px;
}

.modal-right__error-content {
  align-items: center;
}

.modal-right__error-icon {
  color: var(--status-error, #ff6868);
}

.modal-right__error-title {
  font-size: 16px;
  font-weight: 700;
}

.modal-right__error-text {
  color: var(--text-disabled, #b8b8b8);
}

.modal-right__error-button {
}

.modal-right__error-content .modal-right__bottom {
  display: flex;
  justify-content: center;
}

.modal-right__error-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.modal-right__wrapper {
  display: flex;
  justify-content: center;
}
</style>
