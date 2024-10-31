<template>
  <div>
    <h3>Редактировать стеллаж №{{ state.rackRouterId }}</h3>

    <div v-if="state.shelfs?.length" class="main-block">
      <div class="btn-control">
        <label class="label" for="deept">
          Глубина
          <input
            id="deept"
            type="number"
            @input="validateDeeptSize"
            :value="state.deept"
          />
        </label>
        <div class="coordinates">
          <label for="x-size" class="label">
            Кол-во ячеек на полке
            <input
              id="x-size"
              type="number"
              @blur="shelfSizeChange"
              @keyup.enter="shelfSizeChange"
              @input="validateXSize"
              :value="state.size.x"
            />
          </label>
          <label for="y-size" class="label">
            Кол-во полок
            <input
              id="y-size"
              type="number"
              @blur="shelfSizeChange"
              @keyup.enter="shelfSizeChange"
              @input="validateYSize"
              :value="state.size.y"
            />
          </label>
        </div>
      </div>
      <div class="table" v-if="!state.isPrint">
        <table class="center" :id="`qr_table`">
          <thead v-show="!state.isStartedPrint">
            <tr>
              <th
                class="width"
                v-for="index in state.shelfs[0]?.cells?.length + 1"
                :key="index"
                :id="`yth${index}`"
                :class="{ header_print: state.isStartedPrint && index !== 1 }"
              >
                <template v-if="index === 1"
                  ><span> Ширина/Высота </span>
                </template>
                <template v-else>
                  <div>
                    №{{ index - 1 }}
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="state.isPrint"
                      :checked="showOrHiddenTh(`yth${index}`)"
                      @change="thToggleShow(`yth${index}`)"
                    />
                    <input
                      class="input"
                      id="y-size"
                      type="number"
                      @input="
                        event => {
                          validateWidth(event, index - 2);
                        }
                      "
                      :value="state.shelfs[0]?.cells[index - 2]?.width"
                    />
                  </div>
                </template>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="yIndex in state.shelfs?.length"
              :key="`${yIndex}-y`"
              :id="`xth${yIndex}`"
            >
              <td
                v-for="xIndex in state.shelfs[0]?.cells?.length + 1"
                :key="`${xIndex}-x`"
                :id="`yth${xIndex} `"
                :class="{ qr_td: state.isStartedPrint && xIndex !== 1 }"
              >
                <template v-if="xIndex === 1">
                  <div :id="`xth${yIndex}`" v-show="!state.isStartedPrint">
                    <input
                      class="input"
                      id="y-size"
                      type="number"
                      @input="
                        event => {
                          validateHeigth(event, yIndex - 1);
                        }
                      "
                      :value="state.shelfs[yIndex - 1].height"
                    />

                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="state.isPrint"
                      :checked="showOrHiddenTh(`xth${yIndex}`)"
                      @change="thToggleShow(`xth${yIndex}`)"
                    />
                  </div>
                </template>
                <template v-else>
                  <div v-if="!state.isPrint">
                    П{{ state.shelfs.length - (yIndex - 1) }}-{{ xIndex - 1 }}
                  </div>
                  <div v-else class="qr_block">
                    <qrcode-vue
                      :value="`/cell/${state.rackRouterId}/${yIndex - 1}/${xIndex - 1}`"
                      :size="100"
                      level="H"
                      render-as="svg"
                    />
                    <span>
                      {{ generateCellsNames(xIndex, yIndex) }}
                    </span>
                  </div>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <QRTableRack
        v-else
        :rack-router-id="state.rackRouterId"
        :items="state.shelfs"
        @unmount="unmountPrintQrCode"
      />
      <div class="btn-control">
        <button
          class="btn-small btn-add"
          @click="updateRack"
          v-if="!state.isPrint"
        >
          Сохранить
        </button>
        <button
          class="btn-small btn-add"
          v-if="!state.isRackChanged && !state.isPrint"
          @click="isPrint"
        >
          Выбрать столбцы для печати
        </button>
        <!-- <button
          class="btn-small btn-add"
          v-if="!state.isRackChanged && state.isPrint"
          @click="generateQRTable"
        >
          Печать
        </button> -->
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import { computed, onBeforeMount, reactive } from 'vue';
import { generateShelfArray } from '@/views/Sclad/Racks/ts/';
import { showMessage } from '@/utils';
import { useRoute, useRouter } from 'vue-router';
import QrcodeVue from 'qrcode.vue';
import { isValidNumber } from '@sep-erp-server/zod-shared';
import { usePrintTable } from '@/extensions/use-print-table';
import QRTableRack from '@/components/Sclad/Rack/QRTableRack.vue';

const rackStore = useRackStore();
const router = useRouter();
const route = useRoute();

const state = reactive({
  loader: false,
  isRackChanged: false,
  isPrint: false,
  deept: 1,
  isStartedPrint: false,
  yRowsToIgnore: [],
  xColumnToIgonre: [],
  size: {
    x: null,
    y: null
  },
  shelfs: [],
  rackRouterId: computed(() => Number(route.params.id)),
  oneRack: computed(() => rackStore.oneRack)
});

const { showOrHiddenTh, thToggleShow } = usePrintTable([]);

const unmountPrintQrCode = () => {
  state.isPrint = false;
};

const shelfSizeChange = () => {
  if (state.size.x > 0 && state.size.y > 0) {
    state.isRackChanged = true;
    state.shelfs = generateShelfArray(state.size.x, state.size.y, state.shelfs);
  }
};

const generateCellsNames = (xIndex: number, yIndex: number): string => {
  return `${
    state.rackRouterId >= 10 ? state.rackRouterId : `0${state.rackRouterId}`
  }-П${state.shelfs.length - (yIndex - 1)}-${
    xIndex - 1 >= 10 ? xIndex - 1 : `0${xIndex - 1}`
  }`;
};

const validateXSize = event => {
  if (isValidNumber(event, state.size.x)) {
    state.isRackChanged = true;
    state.size.x = Number(event.target.value);
  }
};

const validateDeeptSize = event => {
  if (isValidNumber(event, state.deept)) {
    state.isRackChanged = true;
    state.deept = Number(event.target.value);
  }
};

const validateYSize = event => {
  if (isValidNumber(event, state.size.y)) {
    state.isRackChanged = true;
    state.size.y = Number(event.target.value);
  }
};

const validateHeigth = (event, indexToChangeHeight) => {
  const oldHeight = state.shelfs[indexToChangeHeight].height;

  const newVal = Number(event.target.value);
  if (isValidNumber(event, oldHeight)) {
    state.shelfs = state.shelfs.map((currentShelf, shelfIndex) => {
      return {
        ...currentShelf,
        height:
          shelfIndex === indexToChangeHeight ? newVal : currentShelf.height
      };
    });
    state.isRackChanged = true;
  }
};

const validateWidth = (event, indexToChangeWidth) => {
  const oldWidth = state.shelfs[0]?.cells[indexToChangeWidth].width;
  const newVal = Number(event.target.value);
  if (isValidNumber(event, oldWidth)) {
    state.shelfs = state.shelfs.map(currentShelf => {
      return {
        ...currentShelf,
        cells: currentShelf?.cells.map((currentCell, cellIndex) => {
          return {
            ...currentCell,
            width: cellIndex === indexToChangeWidth ? newVal : currentCell.width
          };
        })
      };
    });
    state.isRackChanged = true;
  }
};

const isPrint = () => {
  state.isPrint = true;
};

// const generateQRTable = async () => {
//   state.isStartedPrint = true;
//   await nextTick();
//   print({
//     printable: 'qr_table',
//     type: 'html',
//     targetStyles: ['*'],
//     ignoreElements: [...hide_ths_print.value, 'button', 'checbox_th'],
//     documentTitle: `Стеллаж - №${state.rackRouterId}`,
//     font_size: '8pt',
//     style: `
//     @page {
//       size: landscape;
//     }
//     table {
//       width: 100%;
//       page-break-inside: avoid;
//     }
//     th, td {
//       padding: 2px;
//     }
//     .qr_block {
//       display: flex;
//       flex-direction: column;
//       align-items: center;
//       justify-content: center;
//     }
//   `,
//     onLoadingEnd: () => {
//       state.isPrint = false;
//       state.isStartedPrint = false;
//     }
//   });
// };

const updateRack = async () => {
  state.loader = true;
  const res = await rackStore.updateRack({
    id: state.rackRouterId,
    is_active: true,
    shelf: JSON.stringify(state.shelfs),
    deept: state.deept
  });
  state.loader = false;

  if (res.id) {
    showMessage('', 'Стеллаж создан обновлен', '');
    state.isRackChanged = false;
    setTimeout(() => {
      router.push({
        path: `/racks/edit/${res.id}`
      });
    }, 1000);
  }
};

onBeforeMount(async () => {
  state.loader = true;
  const res = await rackStore.getOneRack(Number(route.params.id));
  state.size.x = res.shelf[0]?.cells?.length;
  state.size.y = res.shelf?.length;
  state.shelfs = res.shelf;
  state.loader = false;
});
</script>

<style scoped>
.btn-control {
  display: flex;
  align-items: center;
}

.main-block {
  display: inline-flex;
  align-items: flex-start;
  flex-direction: column;
}

.label {
  display: flex;
  flex-direction: column;
}

.center {
  text-align: center;
}

.input {
  width: 75px;
}

.qr_block {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-direction: column;
}

.header_print {
  width: 140px !important;
}

.qr_td {
  height: 120px !important;
}

.coordinates {
  display: flex;
  gap: 20px;
}

.table {
  width: 100vh;
}
</style>
