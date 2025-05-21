<template>
  <div
    class="editor__specification-characteristic__table"
    :data-testid="props.dataTestid"
  >
    <h3
      class="editor__specification-headings"
      :data-testid="`${props.dataTestid}-Title`"
    >
      {{ props.title }}
    </h3>
    <div
      class="table-yui-kit__border"
      :data-testid="`${props.dataTestid}-Table-Border`"
    >
      <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
        <thead :data-testid="`${props.dataTestid}-Table-Thead`">
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored"
              :width="
                (props.style?.thWidth?.name &&
                  `${props.style?.thWidth?.name}%`) ||
                '45%'
              "
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              Наименование
            </th>
            <th
              class="table-yui-kit__th colored"
              :width="
                (props.style?.thWidth?.ez && `${props.style?.thWidth?.ez}%`) ||
                '20%'
              "
              :data-testid="`${props.dataTestid}-Thead-Ez`"
            >
              ЕИ
            </th>
            <th
              class="table-yui-kit__th colored"
              :width="
                (props.style?.thWidth?.znach &&
                  `${props.style?.thWidth?.znach}%`) ||
                '25%'
              "
              :data-testid="`${props.dataTestid}-Thead-Znach`"
            >
              Значение
            </th>
            <th
              class="table-yui-kit__th colored"
              :width="
                (props.style?.thWidth?.deleteBtn &&
                  `${props.style?.thWidth?.deleteBtn}%`) ||
                '10%'
              "
              v-if="!props.noDeletedBtn"
              :data-testid="`${props.dataTestid}-Thead-DeleteBtn`"
            ></th>
          </tr>
        </thead>

        <tbody :data-testid="`${props.dataTestid}-Table-Tbody`">
          <tr
            class="table-yui-kit__tr"
            v-for="(har, inx) in state.characteristic"
            :key="inx"
            :data-testid="`${props.dataTestid}-Tbody-Row${inx}`"
          >
            <td
              :class="['table-yui-kit__td left', props.style?.tdStyle?.name]"
              :data-testid="`${props.dataTestid}-Tbody-Name${inx}`"
            >
              <span
                v-if="har.disabled"
                :data-testid="`${props.dataTestid}-NameText${inx}`"
              >
                {{ har.name }}
              </span>
              <YInput
                v-else
                class="initial table-input"
                v-model="har.name"
                placeholder="Введите наименование"
                :data-testid="`${props.dataTestid}-NameInput${inx}`"
              />
            </td>

            <td
              :class="['table-yui-kit__td', props.style?.tdStyle?.ez]"
              :data-testid="`${props.dataTestid}-Tbody-Ez${inx}`"
            >
              <span
                v-if="har.disabled"
                :data-testid="`${props.dataTestid}-EzText${inx}`"
              >
                {{ har.ez }}
              </span>
              <YDropdown
                v-else
                class="characteristic__dropdown"
                :options="state.units"
                @change="
                  val => {
                    har.ez = val;
                    har.znach = 0;
                  }
                "
                :default-option="har.ez"
                :data-testid="`${props.dataTestid}-EzDropdown${inx}`"
              />
            </td>

            <td
              :class="['table-yui-kit__td', props.style?.tdStyle?.znach]"
              :data-testid="`${props.dataTestid}-Tbody-Znach${inx}`"
            >
              <template v-if="har.disabled && !har.editableZnach">
                <span :data-testid="`${props.dataTestid}-ZnachText${inx}`">
                  {{ har.znach }}
                </span>
              </template>
              <template v-else>
                <YInputNumber
                  size="small"
                  class="initial table-input input-number"
                  v-model="har.znach"
                  @update:model-value="() => (model = state.characteristic)"
                  :min="0"
                  :data-testid="`${props.dataTestid}-ZnachInput${inx}`"
                />
              </template>
            </td>

            <td
              :class="[
                'table-yui-kit__td',
                'table-yui-kit__td_button',
                props.style?.tdStyle?.deleteBtn
              ]"
              v-if="!props.noDeletedBtn"
              :data-testid="`${props.dataTestid}-Tbody-DeleteBtn${inx}`"
            >
              <YButton
                v-if="
                  state.characteristic.some(
                    item => item.isCharacteristic == true
                  )
                "
                size="small"
                class="characteristic__button-choose-modal"
                :disabled="!har.znach?.name"
                type="secondary"
                @click="har.znach?.openChooseModal"
                :data-testid="`${props.dataTestid}-ResetBtn${inx}`"
              >
                <YIcon
                  name="reset"
                  :data-testid="`${props.dataTestid}-ResetIcon${inx}`"
                />
              </YButton>

              <YButton
                v-else
                type="ghost"
                @click="removeCharacteristic(inx)"
                size="small"
                :disabled="har.disabled"
                class="delete-button"
                :data-testid="`${props.dataTestid}-DeleteBtn${inx}`"
              >
                <YIcon
                  name="delete-small"
                  :data-testid="`${props.dataTestid}-DeleteIcon${inx}`"
                />
              </YButton>
            </td>
          </tr>

          <tr
            class="table-yui-kit__tr"
            v-if="!props.noAddedBtn"
            :data-testid="`${props.dataTestid}-AddButtonRow`"
          >
            <td
              class="table-yui-kit__td_buttons"
              colspan="4"
              :data-testid="`${props.dataTestid}-CharacteresticsTable`"
            >
              <div
                class="characteristic__buttons"
                :data-testid="`${props.dataTestid}-CharacteresticsTable-Buttons`"
              >
                <YButton
                  type="ghost"
                  @click="addHaracteristic"
                  size="small"
                  :data-testid="`${props.dataTestid}-AddButton`"
                >
                  <YIcon width="16" height="16" name="plus16" />
                  Добавить
                </YButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import type { ICharacteristicTableProps } from './interfaces/interfaces';
import { UnitsEnum } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ICharacteristicTableProps>(), {
  dataTestid: 'CharacteresticsTable'
});

const model = defineModel();

const state = reactive({
  characteristic: model.value,
  units: Object.values(UnitsEnum)
});

const addHaracteristic = () => {
  state.characteristic.push({
    name: '',
    ez: UnitsEnum.pc,
    znach: 0,
    disabled: false
  });

  model.value = state.characteristic;
};

const removeCharacteristic = (inx): void => {
  state.characteristic.splice(inx, 1);
  model.value = state.characteristic;
};

watchEffect(() => {
  state.characteristic = props.modelValue;
});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-top: 15px;
}

table.table-yui-kit {
  margin: 0;
  border: none;
  font-size: 14px;
  table-layout: fixed;
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  padding: 0 8px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 4.5px 8px;
  &.left {
    text-align: left;
  }
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--red5));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: #d5d5d6;
    }
  }
}

.table-input {
  width: 100%;
  font-size: 14px;
  height: 32px !important;
  margin-left: 0;
  --white: var(--blue15);

  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
    padding: 6.5px 30px 6.5px 6.5px !important;
  }

  &.input-number {
    --white: var(--blue9);

    & :deep(.input-yui-kit__input) {
      padding: 3px 6px !important;
    }
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit tr.table-yui-kit__tr:hover {
  --background: var(--white);
  cursor: default;
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  height: 40px;
}

tr.table-yui-kit__tr:hover:has(td.table-yui-kit__td_buttons) {
  --background: var(--white);
}

.table-yui-kit__td_buttons {
  border: none;
  text-align: center;
  vertical-align: middle;
}

.editor__specification-characteristic__table {
  & h3 {
    margin: 0 0 15px;
    font-size: 18px;
  }
}

.characteristic__buttons {
  display: grid;
  justify-items: center;

  & > button {
    width: 241px;
    justify-content: center;
  }
}

.characteristic__dropdown {
  --width: 72px;
  --background: var(--blue15);

  & :deep(.select-list-yui-kit__list) {
    display: grid;
    max-height: max-content;
  }

  & :deep(.select-list-yui-kit__current) {
    height: 30px;
    padding: 3px 2px 3px 6.5px;

    & > svg {
      padding: 4px;
    }

    & :deep(.dropdown-yui-kit__text) {
      width: max-content;
      text-overflow: unset;
    }
  }

  &:disabled {
    background-color: red;
  }
}

.characteristic__table-td__button {
  width: 75px;
  justify-content: center;
  margin: 0 auto;
}
span.characteristic__table-span {
  color: var(--text-blue);
  text-decoration: underline;
}

.characteristic__button-choose-modal {
  padding: 4px !important;
  min-height: 30px !important;
  & .icon-yui-kit {
    --color: var(--blue1);
  }
  &.disabled-yui-kit {
    background-color: #f5f5f5 !important;
    & .icon-yui-kit {
      --color: var(--grey6) !important;
    }
  }
}

:deep(ul.select-list-yui-kit__list) {
  padding-inline: 5px;
  & li.select-list-yui-kit__item {
    width: calc(var(--width) - 10px);
    text-align: left;
    &:hover {
      background: var(--blue12);
    }
  }
}

.delete-button {
  min-height: 30px;
  margin: auto;
}
</style>
