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
            Ширина стеллажа
            <input
              id="x-size"
              type="number"
              @blur="shelfSizeChange"
              @input="validateXSize"
              :value="state.size.x"
            />
          </label>
          <label for="y-size" class="label">
            Высота стеллажа
            <input
              id="y-size"
              type="number"
              @blur="shelfSizeChange"
              @input="validateYSize"
              :value="state.size.y"
            />
          </label>
        </div>
      </div>
      <div class="table">
        <table>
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
          <tr v-for="yIndex in state.shelfs.length">
            <td v-for="xIndex in state.shelfs[0].cells.length + 1">
              <template v-if="xIndex === 1">
                <input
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
              <template v-else> X{{ xIndex - 1 }}/Y{{ yIndex }} </template>
            </td>
          </tr>
        </table>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import { computed, reactive } from 'vue';
import { useRoute } from 'vue-router';
import { returnEmptyShelf } from '@/views/Sclad/Racks/ts/defaultData';
import { generateShelfArray } from '@/views/Sclad/Racks/ts/';

const route = useRoute();
const rackStore = useRackStore();

const state = reactive({
  loader: false,
  deept: 1,
  size: {
    x: 1,
    y: 1
  },
  shelfs: [returnEmptyShelf()],
  routeParamsId: computed(() => Number(route.params.id))
});

const shelfSizeChange = () => {
  if (state.size.x > 0 && state.size.y > 0)
    state.shelfs = generateShelfArray(state.size.x, state.size.y, state.shelfs);
};

const isValidNumber = (event, number: number) => {
  const value = event.target.value;
  const isValid = /^\d+$/.test(value);
  if (!isValid || Number(value) < 1) {
    event.target.value = number;
    return false;
  } else {
    return true;
  }
};

const validateXSize = event => {
  if (isValidNumber(event, state.size.x)) {
    state.size.x = Number(event.target.value);
  }
};

const validateDeeptSize = event => {
  state.deept = isValidNumber(event, state.deept);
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
</script>

<style scoped>
.btn-control {
  display: flex;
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
</style>
