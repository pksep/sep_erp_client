<template>
  <BasePage :data-testid="props.dataTestid" class="racks-creator">
    <template #title> {{ $tt('views.racks.createTitle') }} </template>
    <template #default>
      <div
        class="racks-creator__inputs"
        :data-testid="`${props.dataTestid}-Inputs`"
      >
        <label
          class="racks-creator__inputs-label"
          for="deept"
          :data-testid="`${props.dataTestid}-Label-Depth`"
        >
          {{ $tt('creator.racks.inputs.deept') }}
          <YInputNumber
            id="deept"
            class="racks-creator__inputs-input"
            v-model="state.deept"
            @input="validateDeeptSize"
            :data-testid="`${props.dataTestid}-Input-Depth`"
          />
        </label>
        <label
          class="racks-creator__inputs-label"
          for="x-size"
          :data-testid="`${props.dataTestid}-Label-XSize`"
        >
          {{ $tt('creator.racks.inputs.xSize') }}
          <YInputNumber
            id="x-size"
            class="racks-creator__inputs-input"
            @keyup.enter="shelfSizeChange"
            @blur="shelfSizeChange"
            v-model="state.size.x"
            :data-testid="`${props.dataTestid}-Input-XSize`"
          />
        </label>
        <label
          class="racks-creator__inputs-label"
          for="y-size"
          :data-testid="`${props.dataTestid}-Label-YSize`"
        >
          {{ $tt('creator.racks.inputs.ySize') }}
          <YInputNumber
            id="y-size"
            type="number"
            class="racks-creator__inputs-input"
            @keyup.enter="shelfSizeChange"
            @blur="shelfSizeChange"
            v-model="state.size.y"
            :data-testid="`${props.dataTestid}-Input-YSize`"
          />
        </label>
      </div>
      <div class="racks-creator__table-wrapper">
        <div
          class="table-yui-kit__border"
          :data-testid="`${props.dataTestid}-Table-Border`"
        >
          <table
            class="table-yui-kit racks-creator-table"
            :data-testid="`${props.dataTestid}-Table`"
          >
            <thead :data-testid="`${props.dataTestid}-Thead`">
              <YTableRowNew :data-testid="`${props.dataTestid}-Tr-Header`">
                <YTableTh
                  class="header-title"
                  v-for="index in state.shelfs[0].cells.length + 1"
                  :key="index"
                  :data-testid="`${props.dataTestid}-Th-Header${index}`"
                >
                  <template v-if="index === 1">
                    {{ $tt('creator.racks.headerTitle') }}
                  </template>
                  <template v-else>
                    <div class="racks-creator__th-with-inputs">
                      №{{ index - 1 }}
                      <YInputNumber
                        id="y-size"
                        size="small"
                        @update:model-value="
                          value => {
                            validateWidth(value, index - 2);
                          }
                        "
                        :model-value="state.shelfs[0].cells[index - 2].width"
                        :data-testid="`${props.dataTestid}-Input-Width`"
                      />
                    </div>
                  </template>
                </YTableTh>
              </YTableRowNew>
            </thead>
            <tbody :data-testid="`${props.dataTestid}-Tbody`">
              <YTableRowNew
                v-for="yIndex in state.shelfs.length"
                :key="`${yIndex}-y`"
                :data-testid="`${props.dataTestid}-Tr-Body${yIndex}`"
              >
                <YTableTd
                  v-for="xIndex in state.shelfs[0].cells.length + 1"
                  :key="`${xIndex}-x`"
                  :data-testid="`${props.dataTestid}-Td${yIndex}-Body${xIndex}`"
                  class="racks-creator__td"
                >
                  <template v-if="xIndex === 1">
                    <YInputNumber
                      id="y-size"
                      class="table-input"
                      size="small"
                      @update:model-value="
                        value => {
                          validateHeigth(value, yIndex - 1);
                        }
                      "
                      :model-value="state.shelfs[yIndex - 1].height"
                      :data-testid="`${props.dataTestid}-Input-Height`"
                    />
                  </template>
                  <template v-else>
                    П{{ state.shelfs.length - (yIndex - 1) }}-{{ xIndex - 1 }}
                  </template>
                </YTableTd>
              </YTableRowNew>
            </tbody>
          </table>
        </div>
      </div>
      <ButtonSaveAndCancel
        :data-testid="`${props.dataTestid}-EditorButtons`"
        exit-path="/racks"
        @save="createRack"
      />
      <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import { useRackStore } from '@/stores/rack';
import { reactive, watch } from 'vue';
import { returnEmptyShelf } from '@/views/Sclad/Racks/ts/defaultData';
import { generateShelfArray } from '@/views/Sclad/Racks/ts/';
import { showMessage } from '@/utils';
import { useRouter } from 'vue-router';
import { compressJson } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';

const rackStore = useRackStore();
const router = useRouter();

const props = withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'CreatorRack'
});

const state = reactive({
  loader: false,
  deept: 1,
  size: {
    x: 1,
    y: 1
  },
  shelfs: [returnEmptyShelf()]
});

watch([() => state.size.x, () => state.size.y], value => {
  validateXSize(value[0]);
  console.log(value);
  validateYSize(value[1]);
  shelfSizeChange();
});

watch(
  () => state.deept,
  value => {
    validateDeeptSize(value);
  }
);

const shelfSizeChange = () => {
  console.log(state.size.y);
  if (state.size.x > 0 && state.size.y > 0)
    state.shelfs = generateShelfArray(state.size.x, state.size.y, state.shelfs);
};

const isValidNumber = (number: number) => !(Number(number) < 1);

const validateXSize = value => {
  if (isValidNumber(value)) {
    state.size.x = Number(value);
  }
};

const validateDeeptSize = value => {
  if (isValidNumber(value)) {
    state.deept = Number(value);
  }
};

const validateYSize = value => {
  if (isValidNumber(value)) {
    state.size.y = Number(value);
  }
};

const validateHeigth = (value, indexToChangeHeight) => {
  const newVal = Number(value);
  if (isValidNumber(value)) {
    state.shelfs = state.shelfs.map((currentShelf, shelfIndex) => {
      return {
        ...currentShelf,
        height:
          shelfIndex === indexToChangeHeight ? newVal : currentShelf.height
      };
    });
  }
};

const validateWidth = (value, indexToChangeWidth) => {
  const newVal = Number(value);
  if (isValidNumber(value)) {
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
main.racks-creator {
  display: grid;
  grid-template-columns: min-content;
  gap: 10px;
}

table.racks-creator-table {
  border: none;
  width: 100%;
  & th.header-title {
    --th-horizontal-padding: 8px;
    --th-vertical-padding: 18px;
    &:first-child {
      width: 160px;
    }
    &:nth-child(n + 2) {
      width: 132px;
    }
    & fieldset {
      width: 60px;
    }
  }
}

.racks-creator__th-with-inputs {
  display: flex;
  align-items: center;
  gap: 5px;
}

.racks-creator__table-wrapper {
  padding: 12px;
  border-radius: 10px;
  background: var(--white);
}

.racks-creator__inputs {
  display: flex;
  gap: 20px;
  border-radius: 10px;
  max-width: calc(100vw / 3 - 160px);
  background: var(--white);
  padding: 20px;
}

td.racks-creator__td {
  --td-vertical-padding: 10px;
  --td-horizontal-padding: 5px;
  &:nth-child(n + 2) {
    --td-vertical-padding: 11.5px;
    --td-horizontal-padding: 8px;
    text-align: left;
  }
}

label.racks-creator__inputs-label {
  --text-black: #181818;
  color: var(--text-black);
  font-size: 16px;
}

.table-input {
  width: 100%;
  font-size: 14px;
  margin-left: 0;
  --white: var(--blue15);
}

fieldset.racks-creator__inputs-input {
  --background: var(--blue9);
  margin-top: 11px;
  width: 91px;
}

tbody:has(tr.table-row:last-child) > td.table-td {
  border-bottom: 0;
}
</style>
