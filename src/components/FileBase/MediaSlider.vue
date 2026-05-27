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
import { nextTick, onMounted, reactive, ref, watch } from 'vue';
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

/**
 * Переключает слайдер на файл по id.
 */
const changeSlide = (id: number): void => {
  const index = state.files.findIndex(e => e.id === id);
  if (index === -1) return;

  sliderRef.value?.setSlide(index);
};

/**
 * Возвращает ожидаемый тип файла для валидации ответа CDN.
 */
const getExpectedFileType = (
  res: Record<string, string>
): 'img' | 'pdf' | 'movi' | 'doc' | undefined => {
  // PDF валидируем отдельно, чтобы не передавать viewer html-ответ.
  if (res.typename === 'pdf') {
    return 'pdf';
  }

  // Для медиа сохраняем ожидаемый тип из распознанного расширения.
  if (res.type === 'img' || res.type === 'movi' || res.type === 'doc') {
    return res.type;
  }

  return undefined;
};

/**
 * Подготавливает один файл для показа в слайдере.
 */
const processFile = async (file: any) => {
  return new Promise(resolve => {
    photoPreloadUrl(
      file,
      async res => {
        const isMedia =
          res.type === 'movi' ||
          res.type === 'img' ||
          res.typename === 'pdf' ||
          (res.type === 'doc' && res.typename === 'mov');

        const errorFile = {
          id: file.id,
          path: 'error',
          type: res.type,
          name: file.name,
          ava: file.ava,
          createdAt: file.createdAt
        };

        if (isMedia && file.path) {
          // Предварительно проверяем, что по url действительно лежит нужный файл.
          const loadFile = await getLoadFile(
            file.path,
            getExpectedFileType(res)
          );
          if (!loadFile) {
            return resolve(errorFile);
          }

          return resolve({
            id: file.id,
            path: loadFile,
            type: res.type,
            name: file.name,
            ava: file.ava,
            createdAt: file.createdAt
          });
        }
        resolve(errorFile);
      },
      true
    );
  });
};

const setFiles = async () => {
  if (!props.data?.length) return 0;

  const filteredData = props.data.filter(
    file =>
      !file.ban &&
      file.name?.indexOf('_archive_', 1) === -1 &&
      file.path?.indexOf('_archive_', 1) === -1
  );

  if (!filteredData.length) return 0;

  // сортируем файлы по аватару (по убыванию) и дате создания, если аватаров несколько (от новых к старым)
  const avatar = [...filteredData].sort((a, b) => {
    if (b.ava !== a.ava) return Number(b.ava) - Number(a.ava);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  })[0];

  const avatarIndex = filteredData.indexOf(avatar);
  const processedAvatar: any = await processFile(avatar);

  if (processedAvatar) {
    // обрабатываем аватар для быстрой загрузки начального слайда
    state.files = [processedAvatar];
    state.show = true;
    await nextTick();
    changeSlide(processedAvatar.id);
  }

  // оставшиеся файлы обрабатываем параллельно
  const othersPromises = filteredData.map((file, index) =>
    index === avatarIndex ? Promise.resolve(processedAvatar) : processFile(file)
  );

  const allProcessed = await Promise.all(othersPromises);
  state.files = allProcessed.filter(Boolean);

  if (!state.show && state.files.length) {
    state.show = true;
  }

  await nextTick();
  changeSlide(avatar.id);
};

defineExpose({
  changeSlide
});

watch(
  () => props.data,
  async () => {
    await setFiles();
  },
  { deep: true }
);

onMounted(setFiles);
</script>
