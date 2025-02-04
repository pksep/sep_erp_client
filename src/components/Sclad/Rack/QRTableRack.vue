<template>
  <div class="qr_main" data-testid="QRTableRack-qr_main">
    <div
      class="center qr_table"
      :id="`qr_table`"
      data-testid="QRTableRack-center_qr_table"
    >
      <div
        class="first_line"
        v-if="!state.isStartedPrint"
        data-testid="QRTableRack-first_line"
      >
        <div
          v-for="xIndex in props.items[0]?.cells?.length + 1"
          :key="`${xIndex}-x`"
          :id="`yth${xIndex}`"
          :class="{
            qr_td: state.isStartedPrint && xIndex !== 1,
            qr_body__block: !state.isStartedPrint || xIndex !== 1
          }"
          data-testid="QRTableRack-qr_td_qr_body__block"
        >
          <div
            class="qr_block"
            :id="`xth${xIndex}`"
            v-show="!state.isStartedPrint && xIndex !== 1"
            data-testid="QRTableRack-qr_block"
          >
            №{{ xIndex - 1 }}
            <input
              type="checkbox"
              id="checbox_th"
              :checked="showOrHiddenTh(`yth${xIndex}`)"
              @change="thToggleShow(`yth${xIndex}`)"
              data-testid="QRTableRack-checkbox"
            />
          </div>
          <div
            class="qr_block"
            :id="`xth${xIndex}`"
            v-show="!state.isStartedPrint && xIndex === 1"
            data-testid="QRTableRack-qr_block"
          >
            Выбор столбцов к печати
          </div>
        </div>
      </div>
      <div
        v-for="yIndex in props.items?.length"
        :key="`${yIndex}-y`"
        :id="`xth${yIndex}`"
        :style="{
          flexWrap: !state.isStartedPrint ? 'nowrap' : 'wrap',
          maxWidth: !state.isStartedPrint ? 'none' : '800px',
          breakInside: 'avoid-column',
          display: 'flex',
          alignItems: 'center'
        }"
        data-testid="QRTableRack-qr_table_row"
      >
        <div
          v-for="xIndex in props.items[0]?.cells?.length + 1"
          :key="`${xIndex}-x`"
          :id="`yth${xIndex}`"
          :class="{
            qr_td: state.isStartedPrint && xIndex !== 1,
            qr_body__block: !state.isStartedPrint || xIndex !== 1,
            qr_body__block_height: state.isStartedPrint
          }"
          data-testid="QRTableRack-qr_td_qr_body__block"
        >
          <div
            class="qr_block"
            :id="`xth${yIndex}`"
            v-show="!state.isStartedPrint && xIndex === 1"
            data-testid="QRTableRack-qr_block"
          >
            <input
              type="checkbox"
              id="checbox_th"
              :checked="showOrHiddenTh(`xth${yIndex}`)"
              @change="thToggleShow(`xth${yIndex}`)"
            />
            №{{ props.items?.length + 1 - yIndex }}
          </div>

          <div
            class="qr_block"
            v-show="xIndex !== 1"
            data-testid="QRTableRack-qr_block"
          >
            <qrcode-vue
              :value="`/cell/${props.rackRouterId}/${props.items.length - (yIndex - 1)}/${xIndex - 1}`"
              :size="100"
              level="H"
              v-if="state.isStartedPrint"
              render-as="svg"
              data-testid="QRTableRack-qrcode-vue"
            />
            <span data-testid="QRTableRack-cell-name">
              {{ generateCellsNames(xIndex, yIndex) }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="btn-control">
      <button
        class="btn-small btn-add"
        @click="generateQRTable"
        data-testid="QRTableRack-print-button"
      >
        Печать
      </button>
      <button
        class="btn-small btn-black"
        @click="
          () => {
            emit('unmount');
          }
        "
        data-testid="QRTableRack-cancel-button"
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
  flex-wrap: wrap;
  max-width: 1400px;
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

.first_line {
  display: flex;
}

.qr_body__block {
  width: 120px;
  height: 65px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid black;
}

.qr_body__block_height {
  min-height: 235.2px;
  display: block;
  /* page-break-inside: avoid; */
  /* break-inside: avoid; */
  height: auto;
}

.qr_header__block {
  width: 120px;
}

.qr_main {
  margin-top: 15px;
  gap: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
</style>
