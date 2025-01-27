<template>
  <div :style="props.width_main" data-testid="MediaSlider-main-container">
    <div class="slider_main" data-testid="MediaSlider-slider-main">
      <div
        class="img_content"
        v-if="state.files.length"
        data-testid="MediaSlider-img-content"
      >
        <div
          class="left_button"
          @click="swapMedia('l')"
          data-testid="MediaSlider-left-button"
        >
          &#8592;
        </div>
        <div
          class="img_folder"
          :style="props.width"
          v-if="state.file"
          data-testid="MediaSlider-img-folder"
        >
          <img
            v-if="state.file?.type == 'img'"
            class="img_slider"
            @click="img => sizeImg(img.target)"
            :src="state.file?.path"
            data-testid="MediaSlider-img"
          />
          <video
            v-if="state.file?.type == 'movi'"
            @click="img => sizeImg(img.target)"
            controls="controls"
            class="img_slider"
            data-testid="MediaSlider-video"
          >
            <source :src="state.file?.path" />
          </video>
        </div>
        <div
          class="right_button"
          @click="swapMedia('r')"
          data-testid="MediaSlider-right-button"
        >
          &#8594;
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { isEmpty } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive } from 'vue';
import { IMediaSliderProps } from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<IMediaSliderProps>(), {});

const state = reactive({
  files: [],
  file: null,
  fPoz: 0
});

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

const sizeImg = img => {
  img.parentElement.classList.toggle('all_size_block');
  if (img.parentElement.classList.contains('all_size_block'))
    img.parentElement.style = 'width: 100%';
  else img.parentElement.style = props.width;
  img.classList.toggle('all_size_img');
};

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

  swapMedia('l');
});
</script>

<style scoped>
.slider_main {
  width: 100%;
  height: 250px;
  margin-bottom: 5px;
  display: flex;
}
.img_slider {
  height: 250px;
  margin: 0 auto;
  left: 0;
  right: 0;
  max-width: 97%;
}
.left_button,
.right_button {
  font-weight: bold;
  font-size: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  cursor: pointer;
  height: 250px;
  width: 70px;
  background-color: rgb(168, 168, 168);
  z-index: 3;
  opacity: 0.5;
}
.left_button:hover,
.right_button:hover {
  background-color: rgb(53, 53, 53);
}
.img_content {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
.img_folder {
  position: absolute;
  width: 434px;
  display: flex;
}
.all_size_block {
  position: fixed;
  width: 100%;
  height: 100%;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  background-color: black;
  z-index: 6;
}
.all_size_img {
  height: 100%;
  position: fixed;
}
</style>
