<template>
  <slot
    :handle-mouse-enter="handleMouseEnter"
    :handle-mouse-leave="handleMouseLeave"
    :handle-mouse-down="handleMouseDown"
  />

  <Teleport ref="teleport" v-if="isTeleport" to="body">
    <Transition name="base-tooltip" @enter="handleOnEnterAnimate">
      <div ref="hint" class="base-tooltip__hint" v-if="state.isShow">
        <slot name="hint" />
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { IBaseTooltipProps, IBaseTooltipState } from '@/UI/Tooltip/interface';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { reactive, useTemplateRef } from 'vue';

defineOptions({
  name: 'BaseTooltip'
});

const props = withDefaults(defineProps<IBaseTooltipProps>(), {
  isTeleport: true
});

const state = reactive<IBaseTooltipState>({
  isShow: false,
  isMouseEnter: false,
  timeout: null,
  element: null
});

const hintRef = useTemplateRef<HTMLElement | null>('hint');

const handleMouseEnter = (element: HTMLElement | Event): void => {
  if (element instanceof Event) {
    if (element.target) {
      state.element = element.target as HTMLElement;
    } else {
      return;
    }
  } else {
    state.element = element;
  }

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

const handleMouseDown = (element: HTMLElement | Event): void => {
  if (element instanceof Event) {
    if (element.target) {
      state.element = element.target as HTMLElement;
    } else {
      return;
    }
  } else {
    state.element = element;
  }

  setPosition();
  state.isShow = true;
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

    const scrolledElement = getScrolledParent(state.element);

    const scrolledElementRect = scrolledElement
      ? scrolledElement.getBoundingClientRect()
      : null;

    const top = elementRect.top + window.scrollY - hintRect.height - 26;
    const left =
      (scrolledElementRect?.left || elementRect.left) +
      window.scrollX +
      (scrolledElementRect?.width || elementRect.width) / 2 -
      hintRect.width / 2;

    const settedStyles: Record<string, string> = {
      '--tooltip-left': `${left}px`,
      '--tooltip-top': `${top}px`
    };

    if (props.translateCss?.x)
      settedStyles['--tooltip-translate-x'] = props.translateCss.x;

    if (props.translateCss?.y)
      settedStyles['--tooltip-translate-y'] = props.translateCss.y;

    changeStyleProperties(settedStyles, hintRef.value);
  }
};

const getScrolledParent = (element: HTMLElement | null): HTMLElement | null => {
  if (element === document.body) return null;

  const parent = element.parentElement;
  if (parent) {
    if (parent && parent.scrollWidth > parent.clientWidth) {
      return parent;
    }
    return getScrolledParent(parent);
  }

  return null;
};

defineExpose({
  handleMouseEnter,
  handleMouseLeave,
  handleMouseDown
});
</script>

<style scoped>
.base-tooltip__hint {
  position: absolute;
  z-index: 20;
  left: var(--tooltip-left);
  top: var(--tooltip-top);
  font-family: 'Inter Variable', Avenir, Helvetica, Arial, sans-serif;
  transform: translate(
    var(--tooltip-translate-x, 0),
    var(--tooltip-translate-y, 0)
  );
}

.base-tooltip__hint::after {
  content: '';
  position: absolute;
  z-index: 10;

  top: 100%;
  left: 50%;
  transform: translateX(-50%);

  width: 18px;
  height: 16px;

  clip-path: polygon(0 0, 100% 0, 50% 100%);

  background-color: var(--tooltip-background-color, var(--black2));
}

.base-tooltip-enter-active,
.base-tooltip-leave-active {
  transition: opacity 0.2s ease;
}
.base-tooltip-enter-from,
.base-tooltip-leave-to {
  opacity: 0;
}
.base-tooltip-enter-to,
.base-tooltip-leave-from {
  opacity: 1;
}
</style>
