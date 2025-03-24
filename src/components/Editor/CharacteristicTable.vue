<template>
  <div class="editor__specification-characteristic__table">
    <h3 class="editor__specification-headings">{{ props.title }}</h3>
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th
              class="table-yui-kit__th colored"
              :width="
                (props.style?.thWidth?.name &&
                  `${props.style?.thWidth?.name}%`) ||
                '45%'
              "
            >
              Наименование
            </th>
            <th
              class="table-yui-kit__th colored"
              :width="
                (props.style?.thWidth?.ez && `${props.style?.thWidth?.ez}%`) ||
                '20%'
              "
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
            ></th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="table-yui-kit__tr"
            v-for="(har, inx) in state.characteristic"
            :key="inx"
          >
            <td :class="['table-yui-kit__td left', props.style?.tdStyle?.name]">
              <span v-if="har.disabled || har.permanentDisable">
                {{ har.name }}
              </span>
              <YInput v-else class="initial table-input" v-model="har.name" />
            </td>
            <td
              :class="[
                'table-yui-kit__td mini-padding',
                props.style?.tdStyle?.ez
              ]"
            >
              <span v-if="har.disabled || har.permanentDisable">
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
              />
            </td>
            <td :class="['table-yui-kit__td', props.style?.tdStyle?.znach]">
              <template v-if="har.znach?.showModal">
                <span
                  v-if="har.znach.name"
                  class="characteristic__table-span"
                  @click="har.znach.openInformationModal"
                >
                  {{ har.znach.name }}
                </span>
                <YButton
                  v-else
                  type="secondary"
                  size="small"
                  class="characteristic__table-td__button"
                  @click="har.znach.openChooseModal"
                >
                  Задать
                </YButton>
              </template>
              <template v-else-if="har.disabled && !har.editableZnach">
                {{ har.znach }}
              </template>
              <template v-else>
                <YInputNumber
                  size="small"
                  class="initial table-input input-number"
                  v-model="har.znach"
                  @update:modelValue="() => (model = state.characteristic)"
                  :min="0"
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
              >
                <YIcon name="reset" />
              </YButton>
              <YButton
                v-else
                type="ghost"
                @click="removeCharacteristic(inx)"
                size="small"
                :disabled="har.disabled"
                class="delete-button"
              >
                <YIcon name="delete-small" />
              </YButton>
            </td>
          </tr>
          <tr class="table-yui-kit__tr" v-if="!props.noAddedBtn">
            <td class="table-yui-kit__td_buttons" colspan="4">
              <div class="characteristic__buttons">
                <YButton type="ghost" @click="addHaracteristic" size="small">
                  <template v-slot:left-icon>
                    <YIcon width="16" height="16" name="plus" />
                  </template>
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
import { reactive, watch } from 'vue';
import type { ICharacteristicTableProps } from './interfaces/interfaces';
import { ActionEntityTypes, UnitsEnum } from '@sep-erp-server/zod-shared';

const props = defineProps<ICharacteristicTableProps>();

const model = defineModel();

const state = reactive({
  characteristic: model.value,
  units: Object.values(UnitsEnum)
});

const addHaracteristic = () => {
  state.characteristic.push({ name: '', ez: '', znach: 0, disabled: false });
  model.value = state.characteristic;
};

const removeCharacteristic = (inx): void => {
  state.characteristic.splice(inx, 1);
  model.value = state.characteristic;
};

watch(
  () => props.modelValue,
  () => {
    const disableItemsCount =
      props.entityType === ActionEntityTypes.product ? 2 : 1;
    state.characteristic = model.value.map((item, key) => {
      return key < disableItemsCount && !item.znach?.showModal
        ? {
            ...item,
            disabled: true,
            znach: item.znach || 0,
            editableZnach: props.entityType === ActionEntityTypes.product
          }
        : item;
    });
  }
);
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
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 3px 8px;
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
  --width: 56px;
  --background: var(--blue15);

  & :deep(.select-list-yui-kit__list) {
    display: grid;
  }

  & :deep(.select-list-yui-kit__current) {
    height: 30px;
    padding: 0 0 0 5px;

    & > svg {
      padding: 4px;
    }

    & :deep(.dropdown-yui-kit__text) {
      width: max-content;
    }
  }

  &:disabled {
    background-color: red;
  }
}

.characteristic__table-td__button {
  width: 100%;
  justify-content: center;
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

.delete-button {
  min-height: 30px;
  margin: auto;
}
</style>
