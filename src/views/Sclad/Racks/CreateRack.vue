<template>
  <div>
    <h3>Создать стеллаж</h3>

    <div class="main-block">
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
              @keyup.enter="shelfSizeChange"
              @blur="shelfSizeChange"
              @input="validateXSize"
              :value="state.size.x"
            />
          </label>
          <label for="y-size" class="label">
            кол-во полок
            <input
              id="y-size"
              type="number"
              @keyup.enter="shelfSizeChange"
              @blur="shelfSizeChange"
              @input="validateYSize"
              :value="state.size.y"
            />
          </label>
        </div>
      </div>
      <div class="table">
        <table class="center">
          <thead>
            <tr>
              <th
                class="width"
                v-for="index in state.shelfs[0].cells.length + 1"
                :key="index"
              >
                <template v-if="index === 1"> Ширина/Высота </template>
                <template v-else>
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
                    :value="state.shelfs[0].cells[index - 2].width"
                  />
                </template>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="yIndex in state.shelfs.length" :key="`${yIndex}-y`">
              <td
                v-for="xIndex in state.shelfs[0].cells.length + 1"
                :key="`${xIndex}-x`"
              >
                <template v-if="xIndex === 1">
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
                </template>
                <template v-else>
                  П{{ state.shelfs.length - (yIndex - 1) }}-{{
                    xIndex - 1
                  }}
                  В/Ш-{{ state.shelfs[yIndex - 1].height }}/{{
                    state.shelfs[0].cells[xIndex - 2].width
                  }}
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small btn-add" @click="createRack">Создать</button>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import { reactive } from 'vue';
import { returnEmptyShelf } from '@/views/Sclad/Racks/ts/defaultData';
import { generateShelfArray } from '@/views/Sclad/Racks/ts/';
import { showMessage } from '@/utils';
import { useRouter } from 'vue-router';
import { isValidNumber } from '@sep-erp-server/zod-shared';

const rackStore = useRackStore();
const router = useRouter();

const state = reactive({
  loader: false,
  deept: 1,
  size: {
    x: 1,
    y: 1
  },
  shelfs: [returnEmptyShelf()]
});

const shelfSizeChange = () => {
  if (state.size.x > 0 && state.size.y > 0)
    state.shelfs = generateShelfArray(state.size.x, state.size.y, state.shelfs);
};

const validateXSize = event => {
  if (isValidNumber(event, state.size.x)) {
    state.size.x = Number(event.target.value);
  }
};

const validateDeeptSize = event => {
  if (isValidNumber(event, state.deept)) {
    state.deept = Number(event.target.value);
  }
};

const validateYSize = event => {
  if (isValidNumber(event, state.size.y)) {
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
  }
};

const validateWidth = (event, indexToChangeWidth) => {
  const oldWidth = state.shelfs[0].cells[indexToChangeWidth].width;
  const newVal = Number(event.target.value);
  if (isValidNumber(event, oldWidth)) {
    state.shelfs = state.shelfs.map(currentShelf => {
      return {
        ...currentShelf,
        cells: currentShelf.cells.map((currentCell, cellIndex) => {
          return {
            ...currentCell,
            width: cellIndex === indexToChangeWidth ? newVal : currentCell.width
          };
        })
      };
    });
  }
};

const createRack = async () => {
  state.loader = true;
  const res = await rackStore.createRack({
    is_active: true,
    shelf: JSON.stringify(state.shelfs),
    deept: state.deept
  });
  state.loader = false;

  if (res.id) {
    showMessage('', 'Стеллаж создан успешно', '');
    setTimeout(() => {
      router.push({
        path: `/racks/edit/${res.id}`
      });
    }, 3000);
  }
};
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

.coordinates {
  display: flex;
  gap: 20px;
}
</style>
