<template>
  <Transition name="shift">
    <slot></slot>
  </Transition>
</template>

<script setup lang="ts">
import { IShiftTransitionProps } from '@/UI/Transitions/interface';
import { TransitionHooks } from 'vue';

defineOptions({
  name: 'DefaultTransition'
});
defineProps<IShiftTransitionProps>();
defineEmits<TransitionHooks>();
</script>

<style>
.shift-leave-active,
.shift-enter-active {
  transition: all 0.2s ease;
}

.shift-enter-from,
.shift-leave-to {
  opacity: 0;
}

.shift-enter-to,
.shift-leave-from {
  opacity: 1;
}
</style>
