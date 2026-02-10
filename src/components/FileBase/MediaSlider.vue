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

const setFiles = async () => {
  if (!props.data) return 0;

  // Принимает параметры name, path, (ban*)
  state.files = [];
  for (const file of props.data) {
    if (file.ban) continue;
    if (file?.name?.indexOf('_archive_', 1) !== -1) continue;
    if (file?.path?.indexOf('_archive_', 1) !== -1) continue;

    photoPreloadUrl(
      file,
      async res => {
        console.log('rese', res);

        if (
          res.type === 'movi' ||
          res.type === 'img' ||
          res.typename === 'pdf' ||
          (res.type === 'doc' && res.typename === 'mov')
        ) {
          if (file.path) {
            const loadFile = await getLoadFile(file.path);
            let newItem;
            if (loadFile) {
              newItem = {
                id: file.id,
                path: loadFile,
                type: res.type,
                name: file.name
              };
            } else {
              newItem = {
                id: file.id,
                path: file.path,
                type: res.type,
                name: file.name
              };
            }

            state.files.push(newItem);
          }
        }
      },
      true
    );
  }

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
