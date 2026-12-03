<template>
  <div
    class="accordion"
    :class="accordionClass"
    :data-testid="`${props.dataTestid}-Accordion`"
  >
    <div
      class="accordion__summary"
      :data-testid="`${props.dataTestid}-Accordion-Summary`"
      @click="handleToggle"
    >
      <AccordionButton
        class="accordion__summary-button"
        :data-testid="`${props.dataTestid}-Accordion-Button`"
        :is-open="opened"
      />
      <slot name="title">
        <h3 v-if="title" :data-testid="`${props.dataTestid}-Title`">
          {{ props.title }}
        </h3>
      </slot>
    </div>
    <transition name="fade">
      <div
        v-if="opened || props.keepMounted"
        class="accordion__content"
        :hidden="props.keepMounted && !opened"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <slot />
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import AccordionButton from '@/UI/AccordionButton.vue';
import {
  BadAccordionProps,
  IAccordionEmit
} from '@/UI/Accordion/interfaces/interfaces';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

const props = withDefaults(defineProps<BadAccordionProps>(), {
  dataTestid: 'AccordionNoNative',
  type: AccordionTypeEnum.default,
  open: false
});

const emit = defineEmits<IAccordionEmit>();

const accordionClass = computed(() => [
  {
    accordion_white: props.type === AccordionTypeEnum.white,
    accordion_minor: props.type === AccordionTypeEnum.minor,
    accordion_open: opened.value
  }
]);
const opened = ref(props.open);

const unmountToggle = (): void => {
  emit('unmount-toggle', opened.value);
};

watch(
  () => props.open,
  () => {
    opened.value = props.open;
  }
);

watch(opened, async val => {
  if (val) {
    await nextTick();
  }
});

const handleToggle = () => {
  opened.value = !opened.value;
  unmountToggle();
};

onMounted(() => {
  opened.value = !!props.open;
});
</script>

<style scoped>
.accordion {
  --size-accordion-button: 25px;
  --accordion-button-background-color: var(--action-secondary-bg);
  background-color: var(--surface-overlay);
  padding: var(--accordion-padding, 15px);
  border-radius: 5px;
}

.accordion__summary {
  display: flex;
  align-items: center;
  gap: var(--accordion-gap, 10px);
  cursor: pointer;

  & h3 {
    color: var(--text-primary);
    margin: 0;
    font-size: 18px;
    font-weight: var(--accordion-title-font-weight, 700);
  }
}

.accordion_white {
  background-color: var(--surface-overlay);
  --accordion-button-background-color: var(--action-secondary-bg);
}

.accordion_minor {
  background-color: var(--surface-input-secondary);
  --accordion-button-background-color: var(--surface-overlay);
}

.accordion_white h3 {
  color: var(--text-primary);
}

.accordion_minor h3 {
  color: var(--text-primary);
  font-weight: 400;
}

.accordion__content {
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.accordion__content[hidden] {
  display: none;
}

.fade-enter-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
