<template>
  <div
    class="accordion-button"
    :class="buttonClass"
    :data-testId="`${props.dataTestid}`"
  >
    <YIcon
      name="chevron-right"
      width="18px"
      height="18px"
      class="accordion-button__arrow"
      :data-testId="`${props.dataTestid}-Arrow`"
    />
  </div>
</template>

<script setup lang="ts">
import { IAccordionButton } from '@/UI/interfaces/interfaces';
import { computed } from 'vue';

defineOptions({
  name: 'AccordionButton'
});

const props = withDefaults(defineProps<IAccordionButton>(), {
  isOpen: false,
  type: 'default',
  dataTestid: 'AccordionButton'
});

const buttonClass = computed(() => [
  {
    'accordion-button_open': props.isOpen,
    'accordion-button_default': props.type === 'default',
    'accordion-button_white': props.type === 'white'
  }
]);
</script>

<style scoped>
.accordion-button {
  --accordion-button-background-color: var(--blue15);
  --accordion-button-color: var(--black);
  --accordion-button-hover-background-color: var(--blue10);
  --accordion-button-active-background-color: var(--blue10);
  --accordion-button-active-color: var(--blue1);
  --size: 60px;

  padding: 0px;

  width: var(--size);
  height: var(--size);

  display: flex;
  justify-content: center;
  align-items: center;

  border-radius: 50%;

  color: var(--accordion-button-color);
  background-color: var(--accordion-button-background-color);
  cursor: pointer;

  transition: all 0.2s ease;
}

.accordion-button_white {
  --accordion-button-background-color: var(--white);
}

.accordion-button:hover {
  background-color: var(--accordion-button-hover-background-color);
}
.accordion-button:active {
  color: var(--accordion-button-active-color);
  background-color: var(--accordion-button-active-background-color);
}
.accordion-button__arrow {
  transition: all 0.2s ease;
}
.accordion-button_open .accordion-button__arrow {
  transform: rotate(90deg);
}
</style>
