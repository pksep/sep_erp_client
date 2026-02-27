<template>
  <YSlider
    v-if="state.show"
    :key="state.files.length"
    ref="sliderRef"
    :data-testid="props.dataTestid"
    :items="state.files"
  />
</template>
<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';
import { IMediaSliderProps } from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@pksep/zod-shared';
import useFile from '@/extensions/file/use-file';

const { getLoadFile } = useFile();

const props = withDefaults(defineProps<IMediaSliderProps>(), {
  dataTestid: 'MediaSlider'
});

const state = reactive({
  files: [],
  show: false
});

const sliderRef = ref(null);

const changeSlide = (id: number): void => {
  const index = state.files.findIndex(e => e.id === id);
  sliderRef.value?.setSlide(index);
};

const processFile = async (file: any) => {
  return new Promise(resolve => {
    photoPreloadUrl(
      file,
      async res => {
        const isMedia =
          res.type === 'movi' || res.type === 'img' || res.typename === 'pdf';

        if (isMedia && file.path) {
          const loadFile = await getLoadFile(file.path);
          return resolve({
            id: file.id,
            path: loadFile || file.path,
            type: res.type,
            name: file.name,
            ava: file.ava,
            createdAt: file.createdAt
          });
        }
        resolve(null);
      },
      true
    );
  });
};

const setFiles = async () => {
  if (!props.data?.length) return 0;

  // сортирует по ava (по убыванию) и createdAt (от новых к старым).
  const sortedData = [...props.data]
    .filter(
      file =>
        !file.ban &&
        file.name?.indexOf('_archive_', 1) === -1 &&
        file.path?.indexOf('_archive_', 1) === -1
    )
    .sort((a, b) => {
      if (b.ava !== a.ava) return Number(b.ava) - Number(a.ava);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  if (!sortedData.length) return 0;

  state.files = [];
  const [head, ...tail] = sortedData;

  // обрабатываем файл для быстрой загрузки начального слайда
  const firstItem: any = await processFile(head);
  if (firstItem) {
    state.files.push(firstItem);
    state.show = true;
    changeSlide(firstItem.id);
  }

  // оставшиеся файлы обрабатываем параллельно
  if (tail.length) {
    const others = await Promise.all(tail.map(f => processFile(f)));
    state.files.push(...others.filter(Boolean));
    if (!state.show) {
      state.show = true;
      changeSlide(state.files[0]?.id);
    }
  }
};

defineExpose({
  changeSlide
});

watch(
  () => props.data,
  async () => {
    await setFiles();
    changeSlide(state.files[0]?.id);
  },
  { deep: true }
);

onMounted(setFiles);
</script>
