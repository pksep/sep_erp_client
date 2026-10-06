<template>
  <ProductionIsometricCanvas
    v-if="fallback"
    v-bind="props"
    @add="emit('add', $event)"
    @expand="emit('expand', $event)"
    @move="(id, point) => emit('move', id, point)"
    @place="emit('place', $event)"
    @remove="emit('remove', $event)"
    @rotate="emit('rotate', $event)"
    @select="emit('select', $event)"
  />
  <ProductionSceneCanvas
    v-else
    v-bind="props"
    @add="emit('add', $event)"
    @expand="emit('expand', $event)"
    @move="(id, point) => emit('move', id, point)"
    @place="emit('place', $event)"
    @remove="emit('remove', $event)"
    @rotate="emit('rotate', $event)"
    @select="emit('select', $event)"
    @unavailable="fallback = true"
  />
</template>

<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue';
import type {
  ProductionCanvasEmits,
  ProductionCanvasProps
} from '../interface';
import ProductionIsometricCanvas from './ProductionIsometricCanvas.vue';

const props = defineProps<ProductionCanvasProps>();
const emit = defineEmits<ProductionCanvasEmits>();
const fallback = ref(false);
// Отдельный chunk загружается только в «Симуляции», не замедляя остальные страницы ERP.
const ProductionSceneCanvas = defineAsyncComponent({
  loader: () => import('./ProductionSceneCanvas.vue'),
  /** Сбой загрузки 3D не должен оставлять пользователя без карты и его черновика. */
  onError: (_error, _retry, fail): void => {
    fallback.value = true;
    fail();
  }
});
</script>
