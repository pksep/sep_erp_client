<template>
  <div
    ref="filterRef"
    class="order-filter order-filter_dropdown"
    :class="{ 'order-filter_active': state.isOpen }"
    :data-testid="`${props.dataTestid}-OrderFilter`"
  >
    <div
      class="order-filter__header"
      :data-testid="`${props.dataTestid}-Header`"
      @click="handleClick"
    >
      <div
        class="order-filter__label"
        :data-testid="`${props.dataTestid}-Label`"
      >
        {{ $t('orderFilter.title') }}
      </div>

      <div class="order-filter__icon-wrapper">
        <YIcon
          class="order-filter__icon order-filter__arrow"
          name="chevronDown"
          :height="16"
          :width="16"
        />
      </div>
    </div>

    <div
      ref="optionsRef"
      class="order-filter__options"
      :style="{ left: `${optionsLeft}px` }"
    >
      <Transition name="fade">
        <OrderFilterSettings
          v-show="state.isOpen"
          v-model="state.typeEnity"
          class="order-filter__settings"
          data-testid="OrderFilterSettings"
          :access-type-entity
          :is-show-vertical-scroll
          :is-single
          :selected-ids
          :subtype-entity
          @unmount-select="unmountSelect"
        />
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IOrderFilterEmit,
  IOrderFilterProps
} from '@/UI/OrderFilter/interface';
import OrderFilterSettings from '@/UI/OrderFilter/OrderFilterSettings.vue';
import { OrderTypeEnum } from '@pksep/zod-shared';
import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';

defineOptions({
  name: 'OrderFilter'
});

const props = withDefaults(defineProps<IOrderFilterProps>(), {
  isShowVerticalScroll: true,
  accessTypeEntity: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad]
});
const emit = defineEmits<IOrderFilterEmit>();

const state = reactive({
  isOpen: false,
  typeEnity: props.typeEntity || OrderTypeEnum.buyer
});

const filterRef = ref<HTMLElement | null>(null);
const optionsRef = ref<HTMLElement | null>(null);
const optionsLeft = ref(0);

/** Удерживает панель заказов в пределах видимой ширины страницы. */
const updateOptionsPosition = (): void => {
  const filter = filterRef.value;
  const options = optionsRef.value;

  // До монтирования измерять фильтр и панель невозможно.
  if (!filter || !options) return;

  const viewportGap = 8;
  const filterLeft = filter.getBoundingClientRect().left;
  const optionsWidth = options.getBoundingClientRect().width;
  const viewportWidth = document.documentElement.clientWidth;

  // Сохраняем выравнивание слева, если панель помещается справа.
  const leftLimit = viewportGap - filterLeft;
  const rightLimit = viewportWidth - viewportGap - optionsWidth - filterLeft;

  optionsLeft.value = Math.max(leftLimit, Math.min(0, rightLimit));
};

/** Следит за положением фильтра при прокрутке и изменении размера окна. */
const startPositionTracking = (): void => {
  // Скрытая панель тоже участвует в расчёте ширины страницы.
  updateOptionsPosition();
  window.addEventListener('resize', updateOptionsPosition);
  document.addEventListener('scroll', updateOptionsPosition, true);
};

/** Освобождает слушатели после удаления фильтра. */
const stopPositionTracking = (): void => {
  // Удаляем те же слушатели, которые были добавлены при монтировании.
  window.removeEventListener('resize', updateOptionsPosition);
  document.removeEventListener('scroll', updateOptionsPosition, true);
};

onMounted(startPositionTracking);
onUnmounted(stopPositionTracking);

/** Передаёт выбранные идентификаторы заказов потребителю фильтра. */
const unmountSelect = (ids: number[]): void => {
  // Сохраняем существующий контракт события выбора.
  emit('unmount-select', ids);
};

/** Переключает панель и сообщает потребителю её состояние. */
const handleClick = (): void => {
  // Перед открытием учитываем возможное изменение положения фильтра.
  updateOptionsPosition();

  // Открываем или закрываем только панель настроек.
  state.isOpen = !state.isOpen;

  // Сохраняем событие для экранов, которые следят за открытием.
  emit('unmount-open', state.isOpen);
};

watch(
  () => state.typeEnity,
  newValue => {
    // Передаём смену типа заказа без изменения правил выбора.
    emit('unmount-type', newValue);
  }
);
</script>

<style scoped>
.order-filter_dropdown {
  position: relative;
  align-self: flex-start;
  justify-self: start;
}

/* У экранов фильтр может наследовать обрезание и отступы от старой панели. */
.order-filter.order-filter_dropdown {
  overflow: visible;
  padding: 0;
  z-index: 10;
}

.order-filter__header {
  padding: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  justify-content: space-between;
  background-color: var(--surface-overlay);
  border: 1px solid var(--border-table);
  border-radius: 10px;
  cursor: pointer;
  user-select: none;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.order-filter__header:hover,
.order-filter_active .order-filter__header {
  border-color: var(--border-hover);
}

.order-filter__label {
  flex-grow: 1;
}

.order-filter__arrow {
  color: var(--text-secondary);
  stroke-width: 1.5px;
  transition: transform 0.3s ease;
}

.order-filter_active .order-filter__arrow {
  transform: rotateX(180deg);
}

.order-filter__options {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  z-index: 10;
  box-sizing: border-box;
  width: 380px;
  max-width: calc(100vw - 40px);
  padding: 10px;
  overflow-x: auto;

  opacity: 0;
  visibility: hidden;
  background-color: var(--surface-overlay);
  border: 1px solid var(--border-hover);
  border-radius: 10px;
  transition:
    opacity 0.3s ease,
    visibility 0.3s ease;
}

.order-filter__options:has(.scroll-wrapper__bar) {
  padding: 10px 4px 10px 10px;
}

.order-filter_active .order-filter__options {
  opacity: 1;
  visibility: visible;
}

.order-filter__settings {
  width: 100%;
}

:deep(.order-filter__arrow g) {
  width: 8px;
  height: 4px;
}

.order-filter__icon-wrapper {
  --w: 24px;

  width: var(--w);
  height: var(--w);

  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
