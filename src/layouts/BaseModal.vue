<template>
  <YModal
    class="base-modal"
    :class="{ 'base-modal_standard-footer': props.standardFooter }"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
  >
    <section
      ref="selectionSection"
      class="base-modal__section"
      :data-testid="`${props.dataTestid}-Section`"
    >
      <slot name="title" :title="props.title">
        <h3
          class="base-modal__section-heading"
          :data-testid="`${props.dataTestid}-Title`"
        >
          {{ props.title }}
        </h3>
      </slot>

      <slot name="filters" />

      <div
        class="base-modal__section__tables"
        :data-testid="`${props.dataTestid}-Tables`"
      >
        <slot />
      </div>
      <YButton
        v-if="!props.getOne"
        class="base-modal__section-select__button"
        data-tour-id="BaseModal-AddToList"
        size="small"
        :data-testid="`${props.dataTestid}-Select-Button`"
        :disabled="state.isDisabled"
        @click="respons"
      >
        <YIcon height="16" name="plus16" width="16" />
        {{ $tt('baseModal.add') }}
      </YButton>

      <template v-if="$slots['add-table']">
        <slot name="add-table" />
      </template>
      <template v-else>
        <div
          v-if="state.list.length > 0 && !props.getOne"
          class="base-modal__selected-table table-yui-kit__border"
          data-tour-id="BaseModal-SelectedList"
          :class="{ 'production-queue-drag-enabled': canReorderSelectedRows }"
          :data-testid="`${props.dataTestid}-Table-Box`"
        >
          <table
            class="table-yui-kit"
            :data-testid="`${props.dataTestid}-Table`"
          >
            <thead
              class="table-yui-kit__thead"
              :data-testid="`${props.dataTestid}-Thead`"
            >
              <YHeadTableRow
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Thead-TableRow`"
              >
                <YTableTh
                  v-if="props.selectedRowOffset !== undefined"
                  aria-label="Перетаскивание"
                  class="base-modal__table-drag"
                  :data-testid="`${props.dataTestid}-Thead-Drag`"
                />
                <YTableTh
                  v-if="props.selectedRowOffset !== undefined"
                  class="base-modal__table-position"
                  :data-testid="`${props.dataTestid}-Thead-Position`"
                >
                  №
                </YTableTh>
                <template
                  v-for="item of state.baseModalboxTableItems.header"
                  :key="item.label"
                >
                  <YTableTh
                    v-if="boxFileds(item.label)"
                    :class="`base-modal__table-${item.label}`"
                    :data-testid="`${props.dataTestid}-Thead-${toPascalCase(item.label)}`"
                    :data-tour-id="`BaseModal-Selected-${item.label}`"
                  >
                    {{ $tt(`baseModal.boxTable.${item.label}`) }}
                  </YTableTh>
                </template>
              </YHeadTableRow>
            </thead>
            <Draggable
              v-bind="productionQueueDragOptions"
              class="table-yui-kit__tbody"
              handle=".drag-handle_active"
              item-key="id"
              tag="tbody"
              :disabled="!canReorderSelectedRows"
              :list="state.list"
              @change="enableSelectedRowsConfirmation"
              @end="stopQueueDrag"
              @start="startQueueDrag"
              @unchoose="stopQueueDrag"
            >
              <template #item="{ element: item, index }">
                <YTableRow
                  class="table-yui-kit__tr"
                  :data-testid="`${props.dataTestid}-TableRow-${item.id}`"
                >
                  <YTableTd
                    v-if="props.selectedRowOffset !== undefined"
                    class="table-yui-kit__td drag-handle"
                    :class="{ 'drag-handle_active': canReorderSelectedRows }"
                    :data-testid="`${props.dataTestid}-Tbody-Drag`"
                    :title="
                      canReorderSelectedRows
                        ? 'Перетащите, чтобы изменить порядок'
                        : undefined
                    "
                  >
                    <div v-if="canReorderSelectedRows" class="center_block">
                      <YIcon
                        aria-hidden="true"
                        color="var(--text-disabled)"
                        height="16"
                        name="move"
                        width="16"
                      />
                    </div>
                  </YTableTd>
                  <YTableTd
                    v-if="props.selectedRowOffset !== undefined"
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Position`"
                  >
                    {{ props.selectedRowOffset + index + 1 }}
                  </YTableTd>
                  <YTableTd
                    v-if="boxFileds('designation')"
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Designation`"
                  >
                    <template v-if="!props.isDesignationPossibleToEdit">
                      {{ item.designation }}
                    </template>

                    <YInput
                      v-if="props.isDesignationPossibleToEdit"
                      v-model="item.designation"
                      class="table-input initial"
                      placeholder="Введите обозначение"
                      type="text"
                      :data-testid="`${props.dataTestid}-Designation-Input`"
                    />
                  </YTableTd>

                  <YTableTd
                    v-if="boxFileds('name')"
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Name`"
                  >
                    {{ item.name }}
                    <AlertTriangle
                      v-if="item?.attention"
                      :text="item?.description"
                    />
                    <DiscontinuedIcon v-if="item.discontinued" />
                  </YTableTd>

                  <YTableTd
                    v-if="boxFileds('ez')"
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Unit`"
                  >
                    <YDropdown
                      v-if="item.availableUnits?.length"
                      class="base-modal__dropdown"
                      :data-testid="`${props.dataTestid}-Unit-Dropdown`"
                      :defaultOption="getUnitShorName(item.measureId || 1)"
                      :options="item.availableUnits"
                      @change="value => handleChangeUnit(item, value)"
                    />

                    <span v-else>{{
                      getUnitShorName(item.measureId || 1)
                    }}</span>
                  </YTableTd>

                  <YTableTd
                    v-if="boxFileds('number')"
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Number`"
                  >
                    <YInputNumber
                      class="table-input active"
                      size="small"
                      :data-testid="`${props.dataTestid}-Quantity-Input`"
                      :is-integer="item.measureId === 1"
                      :min="item.measureId === 1 ? 1 : 0"
                      :model-value="item.quantity"
                      @update:model-value="value => changeKolvo(value, item)"
                    />
                  </YTableTd>

                  <YTableTd
                    v-if="boxFileds('remove')"
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Remove`"
                  >
                    <YButton
                      size="small"
                      type="ghost"
                      :data-testid="`${props.dataTestid}-Remove-Button`"
                      @click="deleteItem(item.id)"
                    >
                      <YIcon name="delete-small" />
                    </YButton>
                  </YTableTd>
                </YTableRow>
              </template>
            </Draggable>
          </table>
        </div>
      </template>
    </section>
    <div
      class="base-modal__section-button-return"
      :class="{ 'modal-footer': props.standardFooter }"
      :data-testid="`${props.dataTestid}-Buttons-Return`"
    >
      <YButton
        data-tour-id="BaseModal-Cancel"
        type="outline"
        :data-testid="`${props.dataTestid}-Cancel-Button`"
        @click="closeModal"
      >
        {{ $tt('baseModal.cancel') }}
      </YButton>

      <YButton
        data-tour-id="BaseModal-Confirm"
        :data-testid="`${props.dataTestid}-Add-Button`"
        :disabled="state.isDisabledAdd"
        @click="returnList"
      >
        {{ $tt('baseModal.add') }}
      </YButton>
    </div>
  </YModal>
</template>
<script setup lang="ts">
import { computed, nextTick, reactive, useTemplateRef, watch } from 'vue';
import Draggable from 'vuedraggable';
import { IBaseModalProps, IListType } from './interfaces/interfaces';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import { showMessage } from '@/utils';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { toPascalCase } from '@/utils';
import { baseModalboxTableItems } from './base-modal';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { isEqual } from 'lodash';
import { useEdizmStore } from '@/stores/edizm';
import { storeToRefs } from 'pinia';
import { IOption } from '@/components/interface';
import useTransate from '@/extensions/use-translate';
import { ModelEdizm, IUnitsMeasurement } from '@pksep/zod-shared';

const edizmStore = useEdizmStore();
const { $tt } = useTransate();
const emits = defineEmits([
  'unmount',
  'response',
  'response-add',
  'setIgnoreIds'
]);
const selected = defineModel();

const props = withDefaults(defineProps<IBaseModalProps>(), {
  list: () => [],
  openModal: false,
  enableDataCheck: true,
  isDesignationPossibleToEdit: false,
  isCustomTable: false
});

const { allTypeEdizm } = storeToRefs(edizmStore);

interface IStateType {
  isDisabled: boolean;
  isDisabledAdd: boolean;
  idsToIgnore: number[];
  isDelete: boolean;
  list: IListType[];
  oldList: IListType[];
  units: ModelEdizm[];
  baseModalboxTableItems: { header: Array<{ label: string }> };
  openModal: boolean;
}

const state = reactive<IStateType>({
  isDisabled: true,
  isDisabledAdd: true,
  isDelete: false,
  idsToIgnore: [],
  list: [],
  oldList: [],
  units: [],
  baseModalboxTableItems,
  openModal: props.openModal
});

const selectionSection = useTemplateRef<HTMLElement>('selectionSection');

/** Разрешает перестановку только в открытом списке позиций спецификации. */
const canReorderSelectedRows = computed(
  (): boolean =>
    state.openModal &&
    props.selectedRowOffset !== undefined &&
    state.list.length > 1
);

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => selectionSection.value?.closest('dialog'),
    // Sortable фиксирует режим перетаскивания при создании, даже для одной строки.
    () => props.selectedRowOffset !== undefined
  );

/** Позволяет подтвердить список после изменения порядка строк. */
const enableSelectedRowsConfirmation = (): void => {
  // Перестановка меняет порядок без изменений состава и количества.
  state.isDisabledAdd = false;
};

const boxFileds = (title: string): boolean =>
  props.boxFields ? props.boxFields.includes(title) : true;

watch(
  () => props.isDisabled,
  () => {
    state.isDisabled = props.isDisabled;
  }
);

watch(
  () => props.isDisabledAdd,
  () => {
    nextTick(() => {
      state.isDisabledAdd = props.isDisabledAdd;
    });
  }
);

/**
 * не надо использовать (newList, oldList) => {...}
 * потому что ссылка идет на один объект и проверка будет не корректная
 */
watch(
  () => props.list,
  () => {
    state.list = JSON.parse(JSON.stringify(props.list));
    if (!props.isCustomTableUpdate) {
      state.oldList = JSON.parse(JSON.stringify(props.list));
    }
  },
  { immediate: true, deep: true }
);

const handleChangeUnit = (item: IListType, id: number): void => {
  item.measureId = id;
};

const respons = (): void => {
  if (!selected.value) return;
  const add = !state.list.some(item => item.id === selected.value.id);

  const [units, availableUnits] = getUnits(selected.value);

  const defaultList: IListType = {
    designation: selected.value.designation,
    name: selected.value.name,
    id: selected.value.id,
    discontinued: selected.value.discontinued,
    quantity: 1,
    measureId: units,
    availableUnits,
    characteristics: selected.value.characteristics || null
  };
  if (add && !props.getOne) {
    state.isDisabledAdd = false;
    state.list = [...state.list, defaultList];

    if (isEqual(state.list, state.oldList)) {
      state.isDisabledAdd = true;
    } else {
      state.isDisabledAdd = false;
    }

    emits('response-add', state.list);

    setIgnoreIdsList();
    return;
  } else if (add && props.getOne) {
    state.isDisabledAdd = false;
    state.list = [defaultList];
    emits('response-add', state.list);

    setIgnoreIdsList();
    return;
  }
};

//**Возвращает первый доступный тип единицы измерения и массив доступных единиц измерения */
const getUnits = <T extends { units_measurement?: IUnitsMeasurement[] }>(
  entity: T
): [number, IOption<number>[] | null] => {
  if (!entity.units_measurement) return [1, null];

  const unitsMeasurement = entity.units_measurement;

  let firstUnit = 1;
  const unitsArr: IOption<number>[] = [];

  for (const unit of unitsMeasurement) {
    if (!unit.isBase && unit.unitTypeId !== 1) continue;

    if (unit.isBase) {
      firstUnit = unit.unitTypeId;
    }

    unitsArr.push({
      key: unit.unitTypeId,
      value: getUnitShorName(unit.unitTypeId)
    });
  }

  return [firstUnit, unitsArr];
};

const returnList = (): void => {
  if (selected.value) {
    const add = !state.list.some(item => item.id === selected.value.id);
    if (add && props.getOne) state.list = [selected.value];
  }

  const error = {};

  if (!props.getOne && props.enableDataCheck) {
    // проверяем на корректность данных
    state.list.forEach(item => {
      switch (item.measureId) {
        case 1:
          if (item.quantity < 1) {
            error[0] = item.name + ' не может быть меньше 1';
          }
          break;

        default:
          if (item.quantity < 0.01) {
            error[1] = item.name + ' не может быть меньше 0.01';
          }
          break;
      }
    });
  }

  const errorStrings = Object.values(error);

  if (errorStrings.length === 0) {
    // У спецификации порядок хранится внутри раздела, независимо от номера на экране.
    const confirmedList =
      props.selectedRowOffset === undefined
        ? state.list
        : state.list.map((item, order) => ({ ...item, order }));

    emits('response', confirmedList);
    state.oldList = JSON.parse(JSON.stringify(state.list));
    state.isDisabledAdd = true;
    closeModal();
  } else {
    showMessage('', errorStrings.join(', \n'), 'w');
  }
};

const deleteItem = id => {
  state.list = state.list.filter(cb => cb.id != id);
  state.isDisabledAdd = false;
  if (state.list.length > 0) {
    state.isDisabled = true;
  } else {
    state.isDisabled = true;
  }
  setIgnoreIdsList();
  emits('response-add', state.list);
  state.isDelete = true;
};

const closeModal = (): void => {
  state.openModal = false;
  emits('unmount');
};

const changeKolvo = (value: string, item: IListType): void => {
  const newValue = Number(value);

  if (item.measureId === 1) {
    if (!newValue || newValue < 1 || !Number.isInteger(newValue)) {
      showMessage(
        '',
        'Запрещено вводить числа меньше единицы или не целые.',
        'w'
      );
    } else {
      item.quantity = newValue;
      state.isDisabledAdd = false;
    }
  } else {
    if (!newValue || newValue < 0.01) {
      showMessage('', 'Запрещено вводить числа меньше 0.01.', 'w');
    } else {
      item.quantity = newValue;
      state.isDisabledAdd = false;
    }
  }
};

const setIgnoreIdsList = (): void => {
  emits(
    'setIgnoreIds',
    [Number(props.relativeCbedId)]
      .concat(state.list.map(currentCbed => currentCbed.id))
      .filter(Boolean)
  );
};

const getUnitShorName = (id: number): string => {
  const unit = state.units.find(item => item.id === id)?.short_name;

  if (!unit) return 'шт';
  return $tt('unitDefignation', unit);
};

const initUnitsExistItems = (): void => {
  state.list.forEach(item => {
    item.availableUnits = state.units
      .filter(unit => unit.id === item.measureId || unit.id === 1)
      .map(unit => {
        return {
          key: unit.id,
          value: getUnitShorName(unit.id)
        };
      });
  });

  state.oldList = JSON.parse(JSON.stringify(state.list));
};

watch(
  () => props.openModal,
  async (isOpen, _, onCleanup): Promise<void> => {
    state.openModal = isOpen;
    if (!isOpen) return;

    // Возвращаем список к исходным данным до загрузки единиц измерения.
    state.list = JSON.parse(JSON.stringify(props.list));
    state.oldList = JSON.parse(JSON.stringify(props.list));
    state.isDisabledAdd = true;

    let active = true;

    onCleanup((): void => {
      // Ответ от предыдущего открытия не должен менять текущий список.
      active = false;
    });

    await edizmStore.getAllTypeEdizm();

    if (!active) return;

    state.units =
      allTypeEdizm.value.find(item => item.name === 'Quantitative units')
        ?.edizm ?? [];
    setIgnoreIdsList();
    initUnitsExistItems();
  },
  { immediate: true }
);
</script>

<style scoped>
@import url('@/assets/style/modal-footer.css');

.base-modal {
  min-height: 100vh;
  overflow-y: scroll;
  overflow-x: hidden;
}

.base-modal__section {
  display: grid;
  gap: 10px;
}

.base-modal__section-heading {
  font-size: 20px;
  font-weight: bold;
  margin-top: 0;
  margin-bottom: 5px;
}

.base-modal__section__tables {
  display: flex;
  column-gap: 10px;

  & :deep(div.tables) {
    gap: 10px;
  }
  & :deep(div.table-yui-kit__border) {
    --width: inherit;
  }

  & :deep(.table-yui-kit__tr) {
    /* --background: var(--surface-overlay); */
  }
  & :deep(table.table-yui-kit) {
    /* background: var(--surface-overlay); */
  }
}

table {
  th.table-th {
    border: none;
    border-top: 0;
    border-right: 0.5px solid var(--border-table);
    height: 40px;
  }
  th.base-modal__table-designation {
    width: 240px;
  }
  th.base-modal__table-drag {
    width: 34px;
  }
  th.base-modal__table-position {
    width: 40px;
  }
  th.base-modal__table-name {
    width: 280px;
  }
  th.base-modal__table-ez {
    width: 100px;
  }
  th.base-modal__table-count {
    width: 100px;
  }
  th.base-modal__table-remove {
    width: 34px;
  }
}

.base-modal__section-select__button {
  justify-self: end;
}

.base-modal__dropdown {
  --width: 75px;
  & :deep(.select-list-yui-kit__list) {
    display: grid;
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  gap: 20px;
}

.base-modal__section-button-return:not(.modal-footer) {
  position: sticky;
  bottom: 30px;
  z-index: 5;
  background: var(--surface-overlay);
  box-shadow: 0px 0px 22px 0px #00000012;
  border-radius: 10px;
  padding: 15px;
}

:is([data-theme='dark'], .theme-dark)
  .base-modal__section-button-return:not(.modal-footer) {
  border: 0.5px solid var(--border-table);
}

.base-modal_standard-footer > :deep(.modal-yui-kit__modal-content) {
  min-height: 100dvh;
}

.table-yui-kit__border {
  justify-self: start;
  width: min-content;
}

.table-input {
  width: 100%;
  font-size: 14px;
  height: 30px;
  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
    padding-block: 5px;
  }
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 3px 8px;
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit {
  table-layout: fixed;
  font-size: 14px;
  border: none;
  width: 100%;
  /* Таблица выбранных позиций сохраняет стандартный фон поверх фона модалки. */
  background-color: var(--table-surface);
}

table.table-yui-kit tbody.table-yui-kit__tbody {
  & tr.table-yui-kit__tr:last-child td.table-yui-kit__td {
    border-bottom: 0;
  }
}

table.table-yui-kit td.table-yui-kit__td {
  vertical-align: middle;
  & button.button-yui-kit {
    padding: 2px;
    margin-left: -2px;
    min-height: 34px;
    & .icon-yui-kit {
      color: var(--color, var(--status-error));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: var(--text-disabled);
    }
  }
}

:deep(.modal-yui-kit__modal-content) {
  padding: 30px;

  display: flex;
  flex-direction: column;
  justify-content: space-between;

  gap: 30px;
}
</style>
