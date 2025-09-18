<template>
  <div data-testid="EmptyCommentsContent" class="center_block">
    <MiniLoader v-if="state.isLoading" />
    <span v-else>Здесь пока ничего нет...</span>
  </div>
</template>

<script setup lang="ts">
import MiniLoader from '@/UI/MiniLoader.vue';
import { useThreadsStore } from '@/stores/threads';
import { computed, reactive } from 'vue';

const threadsStore = useThreadsStore();

const state = reactive({
  isLoading: computed(() => threadsStore.getLoading)
});
</script>

<style scoped>
.center_block {
  font-weight: 400;
  font-size: 14px;
  line-height: 100%;
  letter-spacing: 0;
  color: var(--grey6);
  height: 100%;
  padding-bottom: 100px;
}
</style>
