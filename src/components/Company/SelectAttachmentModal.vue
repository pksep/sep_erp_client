<template>
  <YModal
    class="base-modal"
    data-tour-id="SelectAttachmentModal-Main"
    :open
    @close="closeModal"
    @end-animation="unmountEndAnimation"
  >
    <section class="base-modal__section">
      <BaseTitle
        class="base-modal__section-heading"
        @unmount-support="startThisTour"
      >
        <span data-tour-id="SelectAttachmentModal-Title">{{
          titles[props.typeRecource]
        }}</span>
      </BaseTitle>
      <div
        :class="[
          'base-modal__section__tables',
          {
            instrument: props.typeRecource === RecourcesEntityEnum.instrument
          }
        ]"
      >
        <MaterialTableList
          v-if="props.typeRecource === RecourcesEntityEnum.material"
          ref="tableMaterial"
          :hidden-ids="state.list.map(item => item.id)"
          @unmount-set="selectMaterial"
        />
        <TableEquipmentList
          v-if="props.typeRecource === RecourcesEntityEnum.equipment"
          ref="tableEquipment"
          :hidden-ids="state.list.map(item => item.id)"
          @unmount-set="selectEquipment"
        />
        <TableInstrumentList
          v-if="props.typeRecource === RecourcesEntityEnum.instrument"
          ref="tableInstrument"
          no-filter
          :hidden-ids="state.list.map(item => item.id)"
          :instance-type-index="props.filterInstanceTypeIndex"
          @unmount-set="selectInstrument"
        />
        <TableInventaryList
          v-if="props.typeRecource === RecourcesEntityEnum.inventary"
          :hidden-ids="state.list.map(item => item.id)"
          @unmount-set="unmountSetAttachment"
        />
      </div>
      <YButton
        class="base-modal__section-select__button"
        data-tour-id="SelectAttachmentModal-Button-Vybrat-1"
        size="small"
        :disabled="!state.selectedItem"
        @click="addItem"
      >
        Выбрать
      </YButton>
      <YTable
        v-if="state.list.length > 0"
        class="select-attachment-modal__table"
        data-tour-id="SelectAttachmentModal-Selected"
      >
        <template #head>
          <YHeadTableRow>
            <YTableTh
              class="select-attachment-modal__th"
              data-tour-id="SelectAttachmentModal-Column-Stolbec1-1"
              width="480"
            >
              {{ selectTitleLabel }}
            </YTableTh>

            <YTableTh
              class="select-attachment-modal__th"
              data-tour-id="SelectAttachmentModal-Column-Stolbec2-2"
              width="34"
            />
          </YHeadTableRow>
        </template>

        <template #body>
          <YTableRow v-for="item of state.list" :key="item.id">
            <YTableTd class="select-attachment-modal__td">
              {{ item.name }}
            </YTableTd>

            <YTableTd class="select-attachment-modal__td">
              <div class="select-attachment-modal__wrapper">
                <IconButton
                  :data-tour-id="
                    item.id === state.list[0]?.id
                      ? 'SelectAttachmentModal-Remove'
                      : undefined
                  "
                  @click="deleteItem(item.id)"
                />
              </div>
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </section>
    <div class="base-modal__section-button-return">
      <YButton
        data-tour-id="SelectAttachmentModal-Button-Otmenit-2"
        type="outline"
        @click="closeModal"
      >
        Отменить
      </YButton>
      <YButton
        data-tour-id="SelectAttachmentModal-Button-Dobavit-3"
        @click="returnList"
      >
        Добавить
      </YButton>
    </div>
  </YModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import {
  selectAttachmentModalTour,
  selectedAttachmentNameTourTarget
} from './select-attachment-modal.tour';
import { computed, reactive, ref, toRaw, useTemplateRef, watch } from 'vue';
import { ISelectAttachmentModal } from '@/components/Company/interfaces/interface';
import MaterialTableList from '@/components/Materials/MaterialTableList.vue';
import type { IMaterialTableListRef } from '@/components/Materials/interfaces/interfaces';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList.vue';
import type { ITableInstrumentListRef } from '@/components/Instrument/interfaces/interfaces';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList.vue';
import type { ITableEquipmentListRef } from '@/components/Equipment/interfaces/interfaces';
import TableInventaryList from '@/components/Inventary/TableInventaryList.vue';
import { RecourcesEntityEnum } from '@/utils/enums';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import IconButton from '@/UI/Button/IconButton.vue';

const emits = defineEmits(['unmount', 'response', 'unmount-end-animation']);

const props = withDefaults(defineProps<ISelectAttachmentModal>(), {
  list: () => [],
  filterInstanceTypeIndex: 0,
  typeRecource: RecourcesEntityEnum.material
});

interface IStateType {
  isDisabled: boolean;
  isDelete: boolean;
  list: any[];
  selectedItem: any;
}

const state = reactive<IStateType>({
  isDisabled: true,
  isDelete: false,
  list: [],
  selectedItem: null
});

const tableInstrumentRef =
  useTemplateRef<ITableInstrumentListRef>('tableInstrument');
const tableEquipment = useTemplateRef<ITableEquipmentListRef>('tableEquipment');
const tableMaterial = useTemplateRef<IMaterialTableListRef>('tableMaterial');

const titles = ref({
  [RecourcesEntityEnum.material]: 'Фильтр по материалу',
  [RecourcesEntityEnum.equipment]: 'Фильтр по оборудованию',
  [RecourcesEntityEnum.instrument]: 'Фильтр по инструменту и оснастке',
  [RecourcesEntityEnum.inventary]: 'Фильтр по технике и инвентарю'
});

const selectTitleLabel = computed(() => {
  switch (props.typeRecource) {
    case RecourcesEntityEnum.equipment:
      return 'Выбрынное оборудование';

    case RecourcesEntityEnum.instrument:
      if (tableInstrumentRef.value?.subtypeInstrument === 2)
        return 'Выбранная оснастка';

      if (tableInstrumentRef.value?.subtypeInstrument === 3)
        return 'Выбранные мерительные инструменты';

      return 'Выбранные инструменты';

    default:
      return 'Выбранные инструменты';
  }
});

const addItem = () => {
  if (!state.list.some(attachment => attachment.id === state.selectedItem.id)) {
    state.list.push(state.selectedItem);
    state.selectedItem = false;
  }
};

const returnList = () => {
  emits('response', state.list);
  closeModal();
};

const deleteItem = (id: number): void => {
  state.list = state.list.filter(cb => cb.id != id);
  state.isDelete = true;
};

const closeModal = () => emits('unmount');

const unmountEndAnimation = () => emits('unmount-end-animation');

const unmountSetAttachment = (res: any) => {
  if (res?.id) {
    state.selectedItem = res;
  }
};

/** Выбирает оборудование по id среди уже загруженных строк таблицы. */
const selectEquipment = (id: number | null): void => {
  // Повторный клик сохраняет выбранную запись, как в прежнем сценарии.
  if (id === null) return;

  // Передаём существующему сценарию добавления объект из таблицы.
  const equipment = tableEquipment.value?.getEquipmentById(id);
  if (equipment) unmountSetAttachment(equipment);
};

/** Выбирает инструмент по id среди уже загруженных строк таблицы. */
const selectInstrument = (id: number | null): void => {
  // Повторный клик сохраняет прежний выбор в модальном окне.
  if (id === null) return;

  // Существующее добавление получает найденную запись без нового запроса.
  const instrument = tableInstrumentRef.value?.getInstrumentById(id);
  if (instrument) unmountSetAttachment(instrument);
};

/** Выбирает материал по id среди уже загруженных строк таблицы. */
const selectMaterial = (
  id: number | null,
  type: PaginationTableTypes
): void => {
  // Служебный сброс и выбор типа или подтипа не меняют вложение.
  if (id === null || type !== PaginationTableTypes.item) return;

  // Передаём найденный материал существующему сценарию добавления.
  const material = tableMaterial.value?.getMaterialById(id);
  if (material) unmountSetAttachment(material);
};

watch(
  [() => props.list, () => props.open],
  () => {
    state.list = structuredClone(toRaw(props.list));
  },
  { immediate: true }
);

const { startThisTour } = useTour('select-attachment-modal-tour', () =>
  selectAttachmentModalTour.map(step =>
    step.attachTo.element === selectedAttachmentNameTourTarget
      ? { ...step, content: { ...step.content, title: selectTitleLabel.value } }
      : step
  )
);
</script>

<style scoped>
.base-modal {
  height: 100vh;
  width: 1540px;
  overflow-y: scroll;
  & > :deep(.modal-yui-kit__modal-content) {
    padding: 30px 24px 30px 30px;
  }
}

.base-modal__section {
  display: grid;
  gap: 10px;
  align-content: start;
}

.base-modal__section-heading {
  --base-title-font-size: 20px;

  font-weight: bold;
  margin-top: 0;
  margin-bottom: 5px;
}

.base-modal__section__tables {
  & :deep(.data-items) {
    --primary: var(--surface-input-secondary);
  }
  & :deep(div.table-yui-kit__border) {
    --width: inherit;
  }
  & :deep(.base-pagination-table) {
  }
  & :deep(.table-yui-kit__tr) {
    /* --background: var(--surface-overlay); */
  }

  & :deep(table.table-yui-kit > tbody) {
    --offset-height: -37px;
  }

  & :deep(table.table-yui-kit) {
    background-color: var(--surface-overlay);
  }
}

.base-modal__section-select__button {
  justify-self: end;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  position: sticky;
  bottom: 30px;
  height: 80px;
  z-index: 100;
}

.select-attachment-modal__table {
  justify-self: start;
  width: min(100%, 530px);
  font-size: 14px;
  --td-vertical-padding: 2px;
  --td-horizontal-padding: 5px;
}

th.select-attachment-modal__th,
td.select-attachment-modal__td {
  height: 40px;
}

td.select-attachment-modal__td {
  text-align: start;
}

button.delete-button {
  padding: 2px;
  min-height: min-content;
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

:deep(.modal-yui-kit__modal-content) {
  display: flex;
  justify-content: space-between;
  flex-direction: column;

  gap: 30px;
}

:deep(.base-pagination-table__table) {
  height: calc(100vh - 335px) !important;
}

:deep(.material-table-list .base-pagination-table__table) {
  height: calc(100vh - 385px) !important;
}

.select-attachment-modal__wrapper {
  display: flex;
  justify-content: center;
}
</style>
