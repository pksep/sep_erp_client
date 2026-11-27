<template>
  <BaseImage
    v-if="isReady"
    decoding="async"
    :alt="props.alt"
    :data-testid="props.dataTestid"
    :revoke-object-url="false"
    :src="imageUrl"
  />
  <YSkeleton v-else ref="placeholder" :data-testid="props.dataTestid" />
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onUnmounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch
} from 'vue';
import type { Skeleton } from '@pksep/yui';
import BaseImage from '@/UI/Files/BaseImage.vue';
import useFile from '@/extensions/file/use-file';
import { useAuthStore } from '@/stores/auth';
import { getImageSource } from '@/utils/image-source';
import { observeElementVisibility } from '@/utils/observers/shared-element-observers';
import type { IFileImagePreviewProps } from './interfaces/file-image-preview';
import type { IFileImageUrlLease } from '@/extensions/file/interface/use-file';

const props = withDefaults(defineProps<IFileImagePreviewProps>(), {
  dataTestid: 'FileImagePreview',
  version: ''
});
const { getImageBlob, getCachedImageBlob, acquireImageUrl } = useFile();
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
let stopVisibility: (() => void) | undefined;
const imageLease = shallowRef<IFileImageUrlLease | null>(null);
let localObjectUrl: string | null = null;
let requestId = 0;

/** Возвращает владение общему кешу, не лишая соседние карточки их изображения. */
const releaseImage = (nextLocalUrl: string | null = null): void => {
  imageLease.value?.release();
  imageLease.value = null;

  // Локальные превью по-прежнему освобождаются владельцем, минуя общий кеш.
  if (localObjectUrl && localObjectUrl !== nextLocalUrl)
    URL.revokeObjectURL(localObjectUrl);

  localObjectUrl = null;
};

/** Загружает изображение только после приближения карточки к экрану. */
const loadImage = async (): Promise<void> => {
  const request = requestId;
  const path = source.value;

  if (!path) return;

  const blob = await getImageBlob(path, cacheVersion.value);

  // Смена документа или уход со страницы не создаёт лишний object URL.
  if (request !== requestId) return;

  imageLease.value = blob ? acquireImageUrl(blob) : null;
  // Внешний CDN может разрешать img, но запрещать fetch через CORS.
  imageUrl.value = imageLease.value?.url ?? props.src;
  isReady.value = true;
};

/** Сбрасывает превью при смене файла, его версии или текущей сессии. */
const observeImage = async (): Promise<void> => {
  const request = ++requestId;
  stopVisibility?.();
  stopVisibility = undefined;
  releaseImage(props.src?.startsWith('blob:') ? props.src : null);
  imageUrl.value = props.src;
  isReady.value = !isRemote.value;

  // Локальные превью и штатная заглушка не требуют сетевого кеша.
  if (isReady.value) {
    localObjectUrl = props.src?.startsWith('blob:') ? props.src : null;
    return;
  }

  // Возвращённая виртуализацией карточка сразу показывает сохранённые байты.
  const cached = source.value
    ? getCachedImageBlob(source.value, cacheVersion.value)
    : null;

  if (cached !== null) {
    imageLease.value = acquireImageUrl(cached);
    imageUrl.value = imageLease.value.url;
    isReady.value = true;
    return;
  }

  await nextTick();

  if (request !== requestId || !placeholder.value) return;

  stopVisibility = observeElementVisibility(
    placeholder.value.$el,
    () => {
      if (request !== requestId) return;

      stopVisibility = undefined;
      void loadImage();
    },
    { root: props.scrolledElement ?? null, rootMargin: '0px 0px 300px 0px' }
  );
};

watch([source, cacheVersion, () => props.scrolledElement], observeImage, {
  immediate: true,
  flush: 'post'
});

onUnmounted((): void => {
  // Кеш сохранит URL до вытеснения; активные соседние карточки продолжают его использовать.
  requestId++;
  stopVisibility?.();
  releaseImage();
});
</script>
