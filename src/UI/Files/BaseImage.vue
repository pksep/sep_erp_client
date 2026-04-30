<template>
  <YSkeleton v-if="!state.isShow" ref="skeleton" class="base-image" />

  <img
    v-else-if="state.src"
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
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { Skeleton } from '@pksep/yui';
import { isImage } from '@pksep/zod-shared';
import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  useId,
  useTemplateRef,
  watch
} from 'vue';

const props = withDefaults(defineProps<IBaseImageProps>(), {
  alt: 'image',
  dataTestid: 'baseImage'
});

const state = reactive<{
  src: string;
  key: string;
  isShow: boolean;
  observer: IntersectionObserver;
}>({
  src: '',
  key: useId(),
  // Понадобится observer -- ставить false
  isShow: true,
  observer: null
});

const skeleton = useTemplateRef<InstanceType<typeof Skeleton>>('skeleton');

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

const getObserver = (): IntersectionObserver => {
  const observer = new IntersectionObserver(
    entiries => {
      entiries.forEach(entry => {
        if (entry.isIntersecting) {
          state.isShow = true;
          observer.unobserve(entry.target);
        }
      });
    },
    {
      root: props.scrolledElement,
      rootMargin: '0px 0px 300px 0px'
    }
  );

  return observer;
};

const init = (): void => {
  // если файл передан локально

  if (skeleton.value) {
    state.observer.observe(skeleton.value.$el);
  }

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
  if (!isImage(props.src)) return;

  state.src = PATH_TO_FILE_CDN + props.src;
};

const handleError = (): void => {
  state.src = '';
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

watch(
  () => props.scrolledElement,
  () => {
    // Прекращаем слежение за объектом
    state.observer.disconnect();

    // Получаем новый observer с иницилазированным root = props.scrolledElement
    state.observer = getObserver();
    if (!state.isShow) state.observer.observe(skeleton.value.$el);
  }
);

onMounted(() => {
  // Получаем observer
  state.observer = getObserver();
  init();
});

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
