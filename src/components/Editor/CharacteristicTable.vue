<template>
  <div
    class="editor__specification-characteristic__table"
    :data-testid="props.dataTestid"
    :data-tour-id="props.dataTestid"
  >
    <h3
      class="editor__specification-headings"
      :data-testid="`${props.dataTestid}-Title`"
    >
      {{ props.title }}
    </h3>
    <YTable class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
      <template #head>
        <YHeadTableRow
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-Thead-TableRow`"
        >
          <YTableTh
            class="table-yui-kit__th"
            :data-testid="`${props.dataTestid}-Thead-Name`"
            :data-tour-id="`${props.dataTestid}-Thead-Name`"
            :width="
              (props.style?.thWidth?.name &&
                `${props.style?.thWidth?.name}%`) ||
              '45%'
            "
          >
            Наименование
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th"
            :data-testid="`${props.dataTestid}-Thead-Ez`"
            :data-tour-id="`${props.dataTestid}-Thead-Ez`"
            :width="
              (props.style?.thWidth?.ez && `${props.style?.thWidth?.ez}%`) ||
              '20%'
            "
          >
            ЕИ
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th"
            :data-testid="`${props.dataTestid}-Thead-Znach`"
            :data-tour-id="`${props.dataTestid}-Thead-Znach`"
            :width="
              (props.style?.thWidth?.znach &&
                `${props.style?.thWidth?.znach}%`) ||
              '25%'
            "
          >
            Значение
          </YTableTh>

          <YTableTh
            v-if="!props.noDeletedBtn"
            class="table-yui-kit__th"
            :data-testid="`${props.dataTestid}-Thead-DeleteBtn`"
            :data-tour-id="`${props.dataTestid}-Thead-DeleteBtn`"
            :width="
              (props.style?.thWidth?.deleteBtn &&
                `${props.style?.thWidth?.deleteBtn}%`) ||
              '10%'
            "
          />
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(har, inx) in state.characteristic"
          :key="inx"
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-Tbody-Row${inx}`"
        >
          <YTableTd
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
              v-model="har.name"
              class="minor table-input"
              placeholder="Введите наименование"
              size="small"
              :data-testid="`${props.dataTestid}-NameInput${inx}`"
            />
          </YTableTd>

          <YTableTd
            :class="['table-yui-kit__td', props.style?.tdStyle?.ez, 'center']"
            :data-testid="`${props.dataTestid}-Tbody-Ez${inx}`"
          >
            <div class="characteristic-table__wrapper">
              <span
                v-if="har.disabled"
                :data-testid="`${props.dataTestid}-EzText${inx}`"
              >
                {{ isHourUnit(har.ez) ? 'чч:мм' : har.ez }}
              </span>
              <YDropdown
                v-else
                class="characteristic__dropdown"
                :data-testid="`${props.dataTestid}-EzDropdown${inx}`"
                :default-option="har.ez"
                :options="state.units"
                @change="
                  val => {
                    har.ez = val;
                    har.znach = 0;
                  }
                "
              />
            </div>
          </YTableTd>

          <YTableTd
            :class="['table-yui-kit__td', props.style?.tdStyle?.znach]"
            :data-testid="`${props.dataTestid}-Tbody-Znach${inx}`"
          >
            <template v-if="har.disabled && !har.editableZnach">
              <span :data-testid="`${props.dataTestid}-ZnachText${inx}`">
                {{
                  isHourUnit(har.ez)
                    ? getTimeFromHour(Number(har.znach))
                    : har.znach
                }}
              </span>
            </template>
            <template v-else>
              <YInputNumber
                v-model="har.znach"
                class="secondary table-input"
                size="small"
                :data-testid="`${props.dataTestid}-ZnachInput${inx}`"
                :hours-minutes-format="isHourUnit(har.ez)"
                :min="0"
                @update:model-value="() => (model = state.characteristic)"
              />
            </template>
          </YTableTd>

          <YTableTd
            v-if="!props.noDeletedBtn"
            :class="[
              'table-yui-kit__td',
              'table-yui-kit__td_button',
              props.style?.tdStyle?.deleteBtn
            ]"
            :data-testid="`${props.dataTestid}-Tbody-DeleteBtn${inx}`"
          >
            <div class="characteristic-table__wrapper">
              <YButton
                v-if="
                  state.characteristic.some(
                    item => item.isCharacteristic == true
                  )
                "
                class="characteristic__button-choose-modal"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-ResetBtn${inx}`"
                :disabled="!har.znach?.name"
                @click="har.znach?.openChooseModal"
              >
                <YIcon
                  name="reset"
                  :data-testid="`${props.dataTestid}-ResetIcon${inx}`"
                />
              </YButton>

              <IconButton
                v-else
                :data-testid="`${props.dataTestid}-DeleteBtn${inx}`"
                :disabled="har.disabled"
                @click="removeCharacteristic(inx)"
              />
            </div>
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-if="!props.noAddedBtn"
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-AddButtonRow`"
        >
          <YTableTd
            class="table-yui-kit__td_buttons"
            colspan="4"
            :data-testid="`${props.dataTestid}-CharacteresticsTable`"
          >
            <div
              class="characteristic__buttons"
              :data-testid="`${props.dataTestid}-CharacteresticsTable-Buttons`"
            >
              <YButton
                size="small"
                type="ghost"
                :data-testid="`${props.dataTestid}-AddButton`"
                :data-tour-id="`${props.dataTestid}-AddButton`"
                @click="addHaracteristic"
              >
                <YIcon height="16" name="plus16" width="16" />
                Добавить
              </YButton>
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import { getTimeFromHour, isHourUnit } from '@/utils/time';
import type { ICharacteristicTableProps } from './interfaces/interfaces';
import { UnitsEnum } from '@pksep/zod-shared';
import IconButton from '@/UI/Button/IconButton.vue';

const props = withDefaults(defineProps<ICharacteristicTableProps>(), {
  dataTestid: 'CharacteresticsTable'
});

const model = defineModel<ICharacteristicTableProps['modelValue']>();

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

table.table-yui-kit td.table-yui-kit__td {
  padding: 4.5px 8px;
  &.left {
    text-align: left;
  }
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--status-error));
    }
  }
}

.table-input {
  width: 100%;
  font-size: 14px;
  height: 32px !important;
  margin-left: 0;
}

:deep(fieldset.input-yui-kit.small.table-input) {
  & input.input-yui-kit__input {
    padding: 6.5px !important;
    padding-right: 0 !important;
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit tr.table-yui-kit__tr:hover {
  --background: var(--surface-overlay);
  cursor: default;
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  height: 40px;
}

tr.table-yui-kit__tr:hover:has(td.table-yui-kit__td_buttons) {
  --background: var(--surface-overlay);
}

.table-yui-kit__td_buttons {
  border-top: 0.5px solid var(--border-table);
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
    background-color: var(--status-error);
  }
}

.characteristic__table-td__button {
  width: 75px;
  justify-content: center;
  margin: 0 auto;
}
span.characteristic__table-span {
  text-decoration: underline;
}

.characteristic__button-choose-modal {
  padding: 4px !important;
  min-height: 30px !important;
}

:deep(ul.select-list-yui-kit__list) {
  padding-inline: 5px;
  & li.select-list-yui-kit__item {
    width: calc(var(--width) - 10px);
    text-align: left;
    &:hover {
      background: var(----table-surface-hover);
    }
  }
}

.table-yui-kit__th {
  height: 40px;
}

.delete-button {
  min-height: 30px;
  margin: auto;
}

.characteristic-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
