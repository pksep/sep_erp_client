<template>
  <div data-testid="EditRack-Div-Container">
    <h3 data-testid="EditRack-Heading-Title">
      Редактировать стеллаж №{{ state.rackRouterId }}
    </h3>

    <div
      v-if="state.shelfs?.length"
      class="main-block"
      data-testid="EditRack-Div-MainBlock"
    >
      <div class="btn-control" data-testid="EditRack-Div-BtnControl1">
        <label class="label" for="deept" data-testid="EditRack-Label-Depth">
          Глубина
          <input
            :disabled="state.isPrint"
            id="deept"
            type="number"
            @input="validateDeeptSize"
            :value="state.deept"
            data-testid="EditRack-Input-Depth"
          />
        </label>
        <div class="coordinates" data-testid="EditRack-Div-Coordinates">
          <label for="x-size" class="label" data-testid="EditRack-Label-XSize">
            Кол-во ячеек на полке
            <input
              id="x-size"
              type="number"
              :disabled="state.isPrint"
              @blur="shelfSizeChange"
              @keyup.enter="shelfSizeChange"
              @input="validateXSize"
              :value="state.size.x"
              data-testid="EditRack-Input-XSize"
            />
          </label>
          <label for="y-size" class="label" data-testid="EditRack-Label-YSize">
            Кол-во полок
            <input
              id="y-size"
              type="number"
              :disabled="state.isPrint"
              @blur="shelfSizeChange"
              @keyup.enter="shelfSizeChange"
              @input="validateYSize"
              :value="state.size.y"
              data-testid="EditRack-Input-YSize"
            />
          </label>
        </div>
      </div>
      <div class="table" v-if="!state.isPrint" data-testid="EditRack-Div-Table">
        <table
          class="center"
          :id="`qr_table`"
          data-testid="EditRack-Table-Center"
        >
          <thead data-testid="EditRack-Thead">
            <tr data-testid="EditRack-Tr-Header">
              <th
                class="width"
                v-for="index in state.shelfs[0]?.cells?.length + 1"
                :key="index"
                :id="`yth${index}`"
                :data-testid="`EditRack-Th-Header${index}`"
              >
                <template v-if="index === 1"
                  ><span data-testid="EditRack-ThText-Width">
                    Ширина/Высота
                  </span>
                </template>
                <template v-else>
                  <div data-testid="EditRack-ThText-Number">
                    №{{ index - 1 }}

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
                      data-testid="EditRack-Input-Width"
                    />
                  </div>
                </template>
              </th>
            </tr>
          </thead>
          <tbody data-testid="EditRack-Tbody">
            <tr
              v-for="yIndex in state.shelfs?.length"
              :key="`${yIndex}-y`"
              :id="`xth${yIndex}`"
              :data-testid="`EditRack-Tr-Body${yIndex}`"
            >
              <td
                v-for="xIndex in state.shelfs[0]?.cells?.length + 1"
                :key="`${xIndex}-x`"
                :id="`yth${xIndex} `"
                :data-testid="`EditRack-Td${yIndex}-Body${xIndex}`"
              >
                <template v-if="xIndex === 1">
                  <div :id="`xth${yIndex}`">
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
                      :data-testid="`EditRack-Input-Height${yIndex}`"
                    />
                  </div>
                </template>
                <template v-else>
                  <div :data-testid="`EditRack-Div${yIndex}-Index${xIndex}`">
                    П{{ state.shelfs.length - (yIndex - 1) }}-{{ xIndex - 1 }}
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
        data-testid="EditRack-QRTableRack"
      />

      <div class="btn-control" data-testid="EditRack-Div-BtnControl2">
        <button
          class="btn-small btn-add"
          @click="updateRack"
          v-if="!state.isPrint"
          data-testid="EditRack-Button-Save"
        >
          Сохранить
        </button>
        <button
          class="btn-small btn-add"
          v-if="!state.isRackChanged && !state.isPrint"
          @click="isPrint"
          data-testid="EditRack-Button-PrintColumns"
        >
          Выбрать столбцы для печати
        </button>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="EditRack-Loader" />
  </div>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import { computed, onBeforeMount, reactive } from 'vue';
import { generateShelfArray } from '@/views/Sclad/Racks/ts/';
import { showMessage } from '@/utils';
import { useRoute, useRouter } from 'vue-router';
import { compressJson, isValidNumber } from '@sep-erp-server/zod-shared';
import QRTableRack from '@/components/Sclad/Rack/QRTableRack.vue';

const rackStore = useRackStore();
const router = useRouter();
const route = useRoute();

const state = reactive({
  loader: false,
  isRackChanged: false,
  isPrint: false,
  deept: 1,
  size: {
    x: null,
    y: null
  },
  shelfs: [],
  rackRouterId: computed(() => Number(route.params.id)),
  oneRack: computed(() => rackStore.oneRack)
});

const unmountPrintQrCode = () => {
  state.isPrint = false;
};

const shelfSizeChange = () => {
  if (state.size.x > 0 && state.size.y > 0) {
    state.isRackChanged = true;
    state.shelfs = generateShelfArray(state.size.x, state.size.y, state.shelfs);
  }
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

const updateRack = async () => {
  state.loader = true;
  const res = await rackStore.updateRack({
    id: state.rackRouterId,
    is_active: true,
    shelf: compressJson(JSON.stringify(state.shelfs)),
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
  position: relative;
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

.coordinates {
  display: flex;
  gap: 20px;
}

.table {
  width: 100vh;
}

.btn-control {
  display: flex;
  justify-content: flex-end;
  z-index: 0;
}
</style>
