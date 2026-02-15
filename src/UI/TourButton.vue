<template>
  <button class="tour-button" @click="startTour" title="Запустить обучение">
    <slot>
      <!-- Default Icon if no slot provided -->
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-help-circle"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
    </slot>
  </button>
</template>

<script setup lang="ts">
import { useOnboardingStore } from '@/stores/onboarding';

const props = defineProps<{
  tourId?: string;
}>();

const store = useOnboardingStore();

const startTour = () => {
  store.runTour(props.tourId);
};
</script>

<style scoped>
.tour-button {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-light-color, #666);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
  border-radius: 50%;
  transition: background-color 0.2s, color 0.2s;
}

.tour-button:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--primary-color, #007bff);
}
</style>
