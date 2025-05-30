<template>
  <div class="qr-table" :data-testid="props.dataTestid" id="qr-table">
    <template v-for="yIndex in props.items?.length" :key="`${yIndex}-y`">
      <template
        v-for="xIndex in props.items[0]?.cells?.length + 1"
        :key="`${xIndex}-x`"
      >
        <div
          v-show="xIndex !== 1"
          class="qr-table__block"
          :data-testid="`QRTableRack-QrTable-Row${yIndex}`"
        >
          <qrcode-vue
            :value="`/cell/${props.rackRouterId}/${props.items.length - (yIndex - 1)}/${xIndex - 1}`"
            :size="100"
            level="H"
            render-as="svg"
            data-testid="QRTableRack-Qrcode-Component"
          />
          <span
            data-testid="QRTableRack-Cell-Name"
            class="qr-table__block__cells"
          >
            {{ generateCellsNames(xIndex, yIndex) }}
          </span>
        </div>
      </template>
    </template>
  </div>
</template>
<script setup lang="ts">
import { onMounted } from 'vue';
import print from 'print-js';
import QrcodeVue from 'qrcode.vue';
import type {
  IQRTableRackEmits,
  IQRTableRackProps
} from './interfaces/interfaces';

const props = withDefaults(defineProps<IQRTableRackProps>(), {
  dataTestid: 'QrTableRack'
});

const emit = defineEmits<IQRTableRackEmits>();

const generateCellsNames = (xIndex: number, yIndex: number): string => {
  return `${
    props.rackRouterId >= 10 ? props.rackRouterId : `0${props.rackRouterId}`
  }-П${props.items.length - (yIndex - 1)}-${
    xIndex - 1 >= 10 ? xIndex - 1 : `0${xIndex - 1}`
  }`;
};

const generateQRTable = () => {
  print({
    printable: 'qr-table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: `Стеллаж - №${props.rackRouterId}`,
    font_size: '10pt',

    onLoadingEnd: () => {
      emit('close');
    }
  });
};

onMounted(() => {
  generateQRTable();
});
</script>
<style scoped>
.qr-table {
  display: grid;
  min-height: 100vh;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  margin-left: 125px;
  margin-right: 125px;
  place-content: center;
}

.qr-table__block {
  display: grid;
  break-inside: avoid-column;
  page-break-inside: avoid-column;
  justify-items: center;
  align-content: center;
  row-gap: 10px;
  border: 1px solid #000;
  min-height: 253px;
}
</style>
