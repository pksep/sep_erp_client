<template>
  <div :style="props.width_main">
    <div class="slider" v-if="state.files.length">
        <div class="slider__btn-left" @click="swapMedia('l')">
            <YIcon name="chevron-left" />
            <!-- &#8592; -->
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
            <!-- &#8594; -->
        </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { isEmpty } from 'lodash';
import { photoPreloadUrl } from '@/utils/';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive } from 'vue';
import { IMediaSliderProps } from '@/components/FileBase/interfaces/interfaces';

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
.slider {
  display: grid;
  padding-top: 20px;
  padding-bottom: 20px;
  margin-bottom: 5px;
  grid-template-columns: 0.5fr 1fr 0.5fr;
  border: 0.5px solid #E0E0E0;
  border-radius: 15px;
  background: var(--blue9);
}

.slider__picture {
    align-self: center;
    border-radius: 5.39px;
}

.slider__btn-left,
.slider__btn-right {
  cursor: pointer;
  display: grid;
  align-items: center;
  justify-content: center;
  width: 70px;
  border-radius: 10px;
  background-color: var(--white);
  z-index: 3;
}

.slider__btn-left:hover,
.slider__btn-right:hover {
  color: var(--blue1);
  background-color: var(--blue12);
}

.slider__btn-left {
    justify-self: start;
    margin-left: 20px;
}

.slider__btn-right {
    justify-self: end;
    margin-right: 20px;
}

.slider__picture {
    width: 100%;
    height: 100%;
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
