<template>
  <YSlider
    :key="state.files.length"
    v-if="state.show"
    :items="state.files"
    ref="sliderRef"
    :data-testid="props.dataTestid"
  />
</template>
<script setup lang="ts">
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive, ref, watch } from 'vue';
import { IMediaSliderProps } from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';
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

const setFiles = async () => {
  if (!props.data) return 0;

  // Принимает параметры name, path, (ban*)
  state.files = [];
  let ava;
  for (const file of props.data) {
    if (file.ban) continue;
    if (file?.name?.indexOf('_archive_', 1) !== -1) continue;
    if (file?.path?.indexOf('_archive_', 1) !== -1) continue;
    photoPreloadUrl(
      file,
      async res => {
        if (res.type == 'movi' || res.type == 'img') {
          console.log("PATH_TO_FILE_CDN", PATH_TO_FILE_CDN, file)
          if (file.path) {
            const loadFile = await getLoadFile(file.path);
            console.log("loadFile", loadFile)
            if (loadFile) {
              state.files.push({
                id: file.id,
                path: loadFile.url,
                type: res.type,
                name: file.name
              });
            }
          }

          if (file.ava) ava = file;
        }
      },
      true
    );
  }

  if (ava) {
    let findItem;
    state.files = state.files.filter(el => {
      if (el.name == ava.name) findItem = el;
      return el.name !== ava.name;
    });
    state.files.unshift(findItem);
  }

  console.log("state.files", state.files)
  state.show = true;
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
