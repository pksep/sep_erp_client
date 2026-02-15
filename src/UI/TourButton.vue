<template>
  <button class="tour-button" title="Запустить обучение" @click="startTour">
    <slot>
      <!-- Default Icon if no slot provided -->
      <svg
        fill="none"
        height="24"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        viewBox="0 0 24 24"
        stroke-linejoin="round"
        width="24"
        class="feather feather-help-circle"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" x2="12.01" y1="17" y2="17" />
      </svg>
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
  transition:
    background-color 0.2s,
    color 0.2s;
}

.tour-button:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--primary-color, #007bff);
}
</style>
