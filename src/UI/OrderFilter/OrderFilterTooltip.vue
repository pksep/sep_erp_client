<template>
  <slot />

  <Teleport v-if="product && buyer" to="body">
    <Transition name="order-tooltip" @enter="handleOnEnterAnimate">
      <table
        v-if="state.isShow"
        ref="hint"
        class="order-filter-tooltip table-yui-kit"
      >
        <tbody class="order-filter-tooltip__body">
          <tr
            class="order-filter-tooltip__row order-filter-tooltip__row_header"
          >
            <th class="order-filter-tooltip__cell">
              {{ $t('orderFilterTable.tooltip.table.headers.product') }}
            </th>

            <th class="order-filter-tooltip__cell">
              {{ $t('orderFilterTable.tooltip.table.headers.buyer') }}
            </th>
          </tr>

          <tr class="order-filter-tooltip__row">
            <td class="order-filter-tooltip__cell">{{ buyer }}</td>

            <td class="order-filter-tooltip__cell">{{ product }}</td>
          </tr>
        </tbody>
      </table>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  IOrderFilterTooltipProps,
  IOrderFilterTooltipState
} from '@/UI/OrderFilter/interface';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { reactive, useTemplateRef } from 'vue';

defineOptions({
  name: 'OrderFilterTooltip'
});

const hintRef = useTemplateRef<HTMLElement>('hint');
defineProps<IOrderFilterTooltipProps>();

const state = reactive<IOrderFilterTooltipState>({
  isShow: false,
  isMouseEnter: false,
  timeout: null,
  element: null
});

const handleMouseEnter = (element: HTMLElement): void => {
  state.element = element;
  state.isMouseEnter = true;

  // очищаем таймер если он уже есть, чтобы не было гонки
  if (state.timeout) {
    clearTimeout(state.timeout);
    state.timeout = null;
  }

  state.timeout = setTimeout(() => {
    // только если мышь ещё внутри — показываем подсказку
    if (state.isMouseEnter) {
      setPosition();
      state.isShow = true;
    }

    state.timeout = null;
  }, 500);
};

const handleMouseLeave = (): void => {
  if (state.timeout) {
    clearTimeout(state.timeout);
    state.timeout = null;
  }

  state.isMouseEnter = false;
  state.isShow = false;
};

const handleOnEnterAnimate = (): void => {
  setPosition();
};

const setPosition = (): void => {
  if (state.element && hintRef.value) {
    const elementRect = state.element.getBoundingClientRect();
    const hintRect = hintRef.value.getBoundingClientRect();

    const top = elementRect.top + window.scrollY - hintRect.height - 26;
    const left =
      elementRect.left +
      window.scrollX +
      elementRect.width / 2 -
      hintRect.width / 2;

    changeStyleProperties(
      {
        '--tooltip-left': `${left}px`,
        '--tooltip-top': `${top}px`
      },
      hintRef.value
    );
  }
};

defineExpose({
  handleMouseEnter,
  handleMouseLeave
});
</script>

<style scoped>
.order-filter-tooltip {
  position: absolute;
  z-index: 20;
  left: var(--tooltip-left);
  top: var(--tooltip-top);
  font-family: 'Inter Variable', Avenir, Helvetica, Arial, sans-serif;

  background-color: var(--black2);
  color: var(--white);

  border-radius: 10px;
  border: none;
  border-collapse: separate;

  font-size: 14px;
}

.order-filter-tooltip::after {
  content: '';
  position: absolute;
  z-index: 10;

  top: 100%;
  left: 50%;
  transform: translateX(-50%);

  width: 18px;
  height: 16px;

  clip-path: polygon(0 0, 100% 0, 50% 100%);

  background-color: var(--black2);
}

.order-filter-tooltip__row {
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  grid-template-columns: repeat(2, 1fr);
}
.order-filter-tooltip__row_header {
  font-weight: 700;
}

.order-filter-tooltip__cell {
  max-width: 400px;
  padding: 11.5px 8px;
  text-align: center;
  border: none;
}

.order-filter-tooltip__cell:last-child {
  border-left: 0.5px solid var(--white);
}

th.order-filter-tooltip__cell {
  background-color: #373d51;
}

th.order-filter-tooltip__cell:first-child {
  border-top-left-radius: 10px;
}

th.order-filter-tooltip__cell:last-child {
  border-top-right-radius: 10px;
}

.order-filter-tooltip_header .order-filter-tooltip__cell {
  padding: 13px 8px;
}

.order-tooltip-enter-active,
.order-tooltip-leave-active {
  transition: opacity 0.2s ease;
}
.order-tooltip-enter-from,
.order-tooltip-leave-to {
  opacity: 0;
}
.order-tooltip-enter-to,
.order-tooltip-leave-from {
  opacity: 1;
}
</style>
