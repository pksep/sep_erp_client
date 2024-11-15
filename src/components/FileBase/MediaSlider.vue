<template>
    <YSlider
       v-if="state.files.length"
       :items="state.files"
    />
    <!--
  <div class="slider" v-if="state.files.length">
      <div :class="[`slider__btn-left`,{ 'disabled': state.isDisabled }]" @click="swapMedia('l')">
      <YIcon name="chevron-left" />
    </div>
    <div class="slider__picture" v-if="state.file">
      <picture v-if="state.file?.type == 'img'">
        <img
          class="slider__picture"
          @click="img => sizeImg(img.target)"
          :src="state.file?.path"
        />
      </picture>
      <video
        v-if="state.file?.type == 'movi'"
        @click="img => sizeImg(img.target)"
        controls="controls"
      >
        <source :src="state.file?.path" />
      </video>
    </div>
    <div class="slider__btn-right" @click="swapMedia('r')">
      <YIcon name="chevron-right" />
    </div>
  </div>
  -->
</template>
<script setup lang="ts">
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive } from 'vue';
import { IMediaSliderProps } from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<IMediaSliderProps>(), {});

const state = reactive({
  files: [],
  file: null,
  fPoz: 0,
  isDisabled: true
});

/*
const swapMedia = (ate = 'r') => {
  if (isEmpty(state.file)) {
    state.fPoz = 0;
    state.file = state.files[state.fPoz];
    return 0;
  }
  if (ate == 'r' && state.fPoz + 1 <= state.files.length - 1) {
    state.fPoz++;
    state.file = state.files[state.fPoz];
  }
  if (ate == 'l' && state.fPoz - 1 >= 0) {
    state.fPoz--;
    state.file = state.files[state.fPoz];
  }
};
*/

onMounted(async () => {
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
      res => {
        if (res.type == 'movi' || res.type == 'img') {
          const path = props.static ? file.path : PATH_TO_FILE_CDN + file.path;

          state.files.push({
            path,
            type: res.type,
            name: file.name
          });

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
});
</script>

<style scoped>
button {
    height: 0;
}
</style>
