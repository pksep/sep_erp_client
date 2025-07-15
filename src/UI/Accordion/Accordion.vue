<template>
  <div class="accordion" :data-testid="`${props.dataTestid}-Accordion`">
    <div
      class="accordion__summary"
      @click="opened = !opened"
      :data-testid="`${props.dataTestid}-Accordion-Summary`"
    >
      <AccordionButton
        class="accordion__summary__button"
        :is-open="opened"
        :data-testid="`${props.dataTestid}-Accordion-Button`"
      />
      <h3 :data-testid="`${props.dataTestid}-Title`">{{ props.title }}</h3>
    </div>
    <transition name="fade">
      <div
        v-if="opened"
        class="accordion__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <hr :data-testid="`${props.dataTestid}-Accordion-Hr`" />
        <slot />
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue';
import AccordionButton from '@/UI/AccordionButton.vue';
import { checlMinusTd } from '@/workers';
import { BadAccordionProps } from './interfaces/interfaces';

const props = withDefaults(defineProps<BadAccordionProps>(), {
  dataTestid: 'AccordionNoNative'
});

const opened = ref(false);

watch(opened, async val => {
  if (val) {
    await nextTick();
    checlMinusTd();
  }
});

onMounted(() => {
  opened.value = !!props.open;
});
</script>

<style scoped>
.accordion {
  background-color: var(--blue18);
  padding: 15px;
  border-radius: 5px;
}

.accordion__summary {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;

  & h3 {
    color: var(--blue1);
    margin: 0;
    font-size: 18px;
    font-weight: 700;
  }

  & .accordion__summary__button {
    width: 45px;
    height: 45px;
    border-radius: 50%;
    background-color: white;
    padding: 0;
    justify-content: center;
  }
}

hr {
  height: 1px;
  background-color: var(--grey3);
  border: none;
  margin: 15px 0;
}

.accordion__content {
  margin-top: 10px;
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
