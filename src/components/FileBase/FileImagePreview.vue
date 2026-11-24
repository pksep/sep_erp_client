<template>
  <BaseImage
    v-if="isReady"
    decoding="async"
    :alt="props.alt"
    :data-testid="props.dataTestid"
    :src="imageUrl"
  />
  <YSkeleton v-else ref="placeholder" :data-testid="props.dataTestid" />
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch
} from 'vue';
import type { Skeleton } from '@pksep/yui';
import BaseImage from '@/UI/Files/BaseImage.vue';
import useFile from '@/extensions/file/use-file';
import { useAuthStore } from '@/stores/auth';
import { getImageSource } from '@/utils/image-source';
import type { IFileImagePreviewProps } from './interfaces/file-image-preview';

const props = withDefaults(defineProps<IFileImagePreviewProps>(), {
  dataTestid: 'FileImagePreview',
  version: ''
});
const { getImageBlob } = useFile();
const authStore = useAuthStore();
const source = computed(() => getImageSource(props.src));
const isRemote = computed((): boolean =>
  Boolean(source.value && !/^(blob:|data:)/i.test(source.value))
);
const cacheVersion = computed((): string =>
  JSON.stringify([
    authStore.getAuth?.id,
    authStore._sessionRevision,
    props.version
  ])
);
const isReady = ref(!isRemote.value);
const imageUrl = ref<string | null | undefined>(
  isReady.value ? props.src : null
);
const placeholder =
  useTemplateRef<InstanceType<typeof Skeleton>>('placeholder');
let observer: IntersectionObserver | null = null;
let objectUrl: string | null = null;
let requestId = 0;

/** Освобождает URL этого экземпляра, сохраняя бинарные данные в общем кеше. */
const releaseImage = (): void => {
  if (objectUrl) URL.revokeObjectURL(objectUrl);

  objectUrl = null;
};

/** Загружает изображение только после приближения карточки к экрану. */
const loadImage = async (): Promise<void> => {
  const request = requestId;
  const path = source.value;

  if (!path) return;

  const blob = await getImageBlob(path, cacheVersion.value);

  // Смена документа или уход со страницы не создаёт лишний object URL.
  if (request !== requestId) return;

  objectUrl = blob ? URL.createObjectURL(blob) : null;
  // Внешний CDN может разрешать img, но запрещать fetch через CORS.
  imageUrl.value = objectUrl ?? props.src;
  isReady.value = true;
};

/** Сбрасывает превью при смене файла, его версии или текущей сессии. */
const observeImage = async (): Promise<void> => {
  const request = ++requestId;
  observer?.disconnect();
  releaseImage();
  imageUrl.value = props.src;
  isReady.value = !isRemote.value;

  // Локальные превью и штатная заглушка не требуют сетевого кеша.
  if (isReady.value) return;

  await nextTick();

  if (request !== requestId || !placeholder.value) return;

  let isStarted = false;

  observer = new IntersectionObserver(
    entries => {
      if (
        request !== requestId ||
        isStarted ||
        !entries.some(entry => entry.isIntersecting)
      )
        return;

      isStarted = true;
      observer?.disconnect();
      void loadImage();
    },
    { root: props.scrolledElement ?? null, rootMargin: '0px 0px 300px 0px' }
  );
  observer.observe(placeholder.value.$el);
};

watch([source, cacheVersion, () => props.scrolledElement], observeImage, {
  flush: 'post'
});

onMounted(observeImage);

onUnmounted((): void => {
  // Уже загруженные карточки живут при прокрутке; ресурсы освобождаются при уходе.
  requestId++;
  observer?.disconnect();
  releaseImage();
});
</script>
