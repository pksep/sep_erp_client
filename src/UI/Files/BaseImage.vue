<template>
  <img
    v-if="state.src"
    :key="imageKey"
    class="base-image"
    :alt="alt"
    :data-testid="`${props.dataTestid}`"
    :src="state.src"
    @error="handleError"
  />

  <img
    v-else
    key="empty"
    class="base-image"
    src="@/assets/img/not_fount_img.jpg"
    :alt="alt"
    :data-testid="`${props.dataTestid}`"
  />
</template>

<script setup lang="ts">
import { IBaseImageProps } from '@/UI/Files/interface';
import { getImageSource } from '@/utils/image-source';
import { computed, onMounted, onUnmounted, reactive, useId, watch } from 'vue';

const props = withDefaults(defineProps<IBaseImageProps>(), {
  alt: 'image',
  dataTestid: 'baseImage',
  revokeObjectUrl: true
});

const state = reactive<{
  src: string;
  key: string;
}>({
  src: '',
  key: useId()
});

// файл передан через blob ссылку или взят из input:file
const isLocalFile = computed(
  () =>
    props.src &&
    (props.src.split(':')[0] === 'blob' || props.src.split(':')[0] === 'data')
);

const imageKey = computed(() => {
  if (props.src) return props.src;

  return state.key;
});

/** Сохраняет прежнюю немедленную загрузку локального или серверного изображения. */
const init = (): void => {
  // если файл передан локально

  if (isLocalFile.value) {
    state.src = props.src;
  } else {
    // Грузим файл
    loadFile();
  }
};

/**
 * Подгружает файл
 *
 * TODO когда будут скелетоны, можно добавить loader
 */
const loadFile = async (): Promise<void> => {
  // Документ без изображения сбрасывает превью прежнего файла в переиспользованной карточке.
  state.src = getImageSource(props.src) ?? '';
};

const handleError = (): void => {
  state.src = '';
};

// Отслеживаем изменения путя файла
watch(
  () => props.src,
  () => {
    // очищаем ссылку из памяти, если поменялся путь
    if (props.revokeObjectUrl) URL.revokeObjectURL(state.src);
    // перезапускаем инициализацию файла
    init();
  }
);

onMounted((): void => {
  // Видимость кешируемых превью обрабатывает FileImagePreview.
  init();
});

onUnmounted(() => {
  // Очищаем из памяти ссылку
  if (props.revokeObjectUrl) URL.revokeObjectURL(state.src);
});
</script>

<style scoped>
.base-image {
  width: var(--width, auto);
  height: var(--height, auto);
}
</style>
