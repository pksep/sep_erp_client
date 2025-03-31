<template>
  <div data-testid="CreateRack-Div-Container">
    <h3 data-testid="CreateRack-Heading-Title">Создать стеллаж</h3>

    <div class="main-block" data-testid="CreateRack-Div-MainBlock">
      <div class="btn-control" data-testid="CreateRack-Div-BtnControl1">
        <label class="label" for="deept" data-testid="CreateRack-Label-Depth">
          Глубина
          <input
            id="deept"
            type="number"
            @input="validateDeeptSize"
            :value="state.deept"
            data-testid="CreateRack-Input-Depth"
          />
        </label>
        <div class="coordinates" data-testid="CreateRack-Div-Coordinates">
          <label
            for="x-size"
            class="label"
            data-testid="CreateRack-Label-XSize"
          >
            Кол-во ячеек на полке
            <input
              id="x-size"
              type="number"
              @keyup.enter="shelfSizeChange"
              @blur="shelfSizeChange"
              @input="validateXSize"
              :value="state.size.x"
              data-testid="CreateRack-Input-XSize"
            />
          </label>
          <label
            for="y-size"
            class="label"
            data-testid="CreateRack-Label-YSize"
          >
            Кол-во полок
            <input
              id="y-size"
              type="number"
              @keyup.enter="shelfSizeChange"
              @blur="shelfSizeChange"
              @input="validateYSize"
              :value="state.size.y"
              data-testid="CreateRack-Input-YSize"
            />
          </label>
        </div>
      </div>
      <div class="table" data-testid="CreateRack-Div-Table">
        <table class="center" data-testid="CreateRack-Table-Center">
          <thead data-testid="CreateRack-Thead">
            <tr data-testid="CreateRack-Tr-Header">
              <th
                class="width"
                v-for="index in state.shelfs[0].cells.length + 1"
                :key="index"
                :data-testid="`CreateRack-Th-Header${index}`"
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
                    data-testid="CreateRack-Input-Width"
                  />
                </template>
              </th>
            </tr>
          </thead>
          <tbody data-testid="CreateRack-Tbody">
            <tr
              v-for="yIndex in state.shelfs.length"
              :key="`${yIndex}-y`"
              :data-testid="`CreateRack-Tr-Body${yIndex}`"
            >
              <td
                v-for="xIndex in state.shelfs[0].cells.length + 1"
                :key="`${xIndex}-x`"
                :data-testid="`CreateRack-Td${yIndex}-Body${xIndex}`"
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
                    data-testid="CreateRack-Input-Height"
                  />
                </template>
                <template v-else>
                  П{{ state.shelfs.length - (yIndex - 1) }}-{{ xIndex - 1 }}
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control" data-testid="CreateRack-Div-BtnControl2">
        <button
          class="btn-small btn-add"
          @click="createRack"
          data-testid="CreateRack-Button-Create"
        >
          Создать
        </button>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="CreateRack-Loader" />
  </div>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import { reactive } from 'vue';
import { returnEmptyShelf } from '@/views/Sclad/Racks/ts/defaultData';
import { generateShelfArray } from '@/views/Sclad/Racks/ts/';
import { showMessage } from '@/utils';
import { useRouter } from 'vue-router';
import { compressJson, isValidNumber } from '@sep-erp-server/zod-shared';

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
    shelf: compressJson(JSON.stringify(state.shelfs)),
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
