<template>
  <img
    v-if="state.src"
    class="base-image"
    :src="state.src"
    :alt="alt"
    :data-testid="`${props.dataTestid}`"
  />

  <img
    v-else
    src="@/assets/img/not_fount_img.jpg"
    class="base-image"
    :alt="alt"
    :data-testid="`${props.dataTestid}`"
  />
</template>

<script setup lang="ts">
import useFile from '@/extensions/file/use-file';
import { IBaseImageProps } from '@/UI/Files/interface';
import { isImage } from '@sep-erp-server/zod-shared';
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';

const { getFilePath } = useFile();

const props = withDefaults(defineProps<IBaseImageProps>(), {
  alt: 'image',
  dataTestid: 'baseImage'
});

const state = reactive<{ src: string; preSrc: string }>({
  src: '',
  // preSrc нужен, чтобы не запускать 2 раза подгрузку файла
  // 1. при вставке в src начнет грузить автоматом из тега img
  // 2. при запуске функции loadFile
  preSrc: ''
});

// файл передан через blob ссылку или взят из input:file
const isLocalFile = computed(
  () =>
    props.src &&
    (props.src.split(':')[0] === 'blob' || props.src.split(':')[0] === 'data')
);

const init = (): void => {
  // если файл передан локально
  if (isLocalFile.value) {
    state.src = props.src;
  } else {
    // Получаем полный путь до файла на сервере
    state.preSrc = getFilePath(props.src);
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
  if (!state.preSrc) return;

  if (!isImage(props.src)) return;

  // Получаем файл
  const response = await fetch(state.preSrc);

  // если нет, то ставим пустой путь
  if (!response.ok) {
    state.src = '';
    return;
  }

  // Генерируем blob
  const blob = await response.blob();
  // генерируем ссылку на файл
  state.src = URL.createObjectURL(blob);
};

// Отслеживаем изменения путя файла
watch(
  () => props.src,
  () => {
    // очищаем ссылку из памяти, если поменялся путь
    URL.revokeObjectURL(state.src);
    // перезапускаем инициализацию файла
    init();
  }
);

onMounted(() => init());

onUnmounted(() => {
  // Очищаем из памяти ссылку
  URL.revokeObjectURL(state.src);
});
</script>

<style scoped>
.base-image {
  width: var(--width, auto);
  height: var(--height, auto);
}
</style>
