<template>
  <div class="base-accordion">
    <div class="base-accordion__header">
      <AccordionButton
        :is-open="state.isOpen"
        type="white"
        class="base-accordion__accordion-button"
        @click="handleToggle"
      />

      <div class="base-accordion__label">
        <slot name="title" />
      </div>
    </div>

    <template v-if="state.isOpen">
      <div class="base-accordion__delimetr" />

      <slot name="default" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { IBaseAccordionProps } from '@/UI/Accordion/interface';
import AccordionButton from '@/UI/AccordionButton.vue';
import { reactive } from 'vue';

defineOptions({
  name: 'BaseAccordion'
});

const props = withDefaults(defineProps<IBaseAccordionProps>(), {
  isOpen: false
});

const state = reactive<{
  isOpen: boolean;
}>({
  isOpen: props.isOpen
});

const handleToggle = (): void => {
  state.isOpen = !state.isOpen;
};
</script>

<style scoped>
.base-accordion {
  padding: 15px;

  display: flex;
  flex-direction: column;
  gap: 20px;

  border-radius: 5px;

  background-color: var(--blue15);
}
.base-accordion__header {
  display: flex;
  align-items: center;
  gap: 15px;
}

.base-accordion__accordion-button {
}

.base-accordion__label {
}

.base-accordion__delimetr {
  width: 100%;
  height: 1px;
  background-color: var(--grey13);
}
</style>
