<template>
  <div class="qr_main">
    <div class="center qr_table" :id="`qr_table`">
      <div class="qr_header" v-show="!state.isStartedPrint">
        <div
          v-for="index in props.items[0]?.cells?.length + 1"
          :key="index"
          :id="`yth${index}`"
          :class="{
            header_print: state.isStartedPrint && index !== 1,
            qr_header__block: true
          }"
        >
          <template v-if="index === 1"><span> Ширина/Высота </span> </template>
          <template v-else>
            <div>
              №{{ index - 1 }}
              <input
                type="checkbox"
                id="checbox_th"
                :checked="showOrHiddenTh(`yth${index}`)"
                @change="thToggleShow(`yth${index}`)"
              />
            </div>
          </template>
        </div>
      </div>
      <div
        v-for="yIndex in props.items?.length"
        :key="`${yIndex}-y`"
        :id="`xth${yIndex}`"
        class="qr_body"
      >
        <div
          v-for="xIndex in props.items[0]?.cells?.length + 1"
          :key="`${xIndex}-x`"
          :id="`yth${xIndex}`"
          :class="{
            qr_td: state.isStartedPrint && xIndex !== 1,
            qr_body__block: !state.isStartedPrint || xIndex !== 1
          }"
        >
          <div
            class="qr_block"
            :id="`xth${yIndex}`"
            v-show="!state.isStartedPrint && xIndex === 1"
          >
            <input
              type="checkbox"
              id="checbox_th"
              :checked="showOrHiddenTh(`xth${yIndex}`)"
              @change="thToggleShow(`xth${yIndex}`)"
            />
          </div>

          <div class="qr_block" v-show="xIndex !== 1">
            <qrcode-vue
              :value="`/cell/${props.rackRouterId}/${yIndex - 1}/${xIndex - 1}`"
              :size="100"
              level="H"
              render-as="svg"
            />
            <span>
              {{ generateCellsNames(xIndex, yIndex) }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="btn-control">
      <button class="btn-small btn-add" @click="generateQRTable">Печать</button>
      <button
        class="btn-small btn-black"
        @click="
          () => {
            emit('unmount');
          }
        "
      >
        Отмена
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { nextTick, reactive } from 'vue';
import { IQRTableRackProps } from './interfaces/interfaces';
import { usePrintTable } from '@/extensions/use-print-table';
import print from 'print-js';
import QrcodeVue from 'qrcode.vue';

const props = withDefaults(defineProps<IQRTableRackProps>(), {});
const emit = defineEmits(['unmount']);

const state = reactive({
  loader: false,
  isStartedPrint: false
});

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([]);

const generateCellsNames = (xIndex: number, yIndex: number): string => {
  return `${
    props.rackRouterId >= 10 ? props.rackRouterId : `0${props.rackRouterId}`
  }-П${props.items.length - (yIndex - 1)}-${
    xIndex - 1 >= 10 ? xIndex - 1 : `0${xIndex - 1}`
  }`;
};

const generateQRTable = async () => {
  state.isStartedPrint = true;
  await nextTick();
  print({
    printable: 'qr_table',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: [...hide_ths_print.value, 'button', 'checbox_th'],
    documentTitle: `Стеллаж - №${props.rackRouterId}`,
    font_size: '8pt',
    onLoadingEnd: () => {
      state.isStartedPrint = false;
      emit('unmount');
    }
  });
};
</script>
<style scoped>
.qr_table {
  display: flex;
  flex-direction: column;
}
.qr_body {
  display: flex;
  align-items: center;
}

.qr_header {
  display: flex;
  justify-content: space-between;
}

.qr_block {
  padding: 5px;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 10px;
}

.qr_body__block {
  width: 120px;
  height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid black;
}
.qr_header__block {
  width: 120px;
}

.qr_main {
  gap: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
</style>
