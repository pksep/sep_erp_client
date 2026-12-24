<template>
  <YTable class="delivery-choosed-table" :data-testid="`${props.dataTestid}`">
    <template #head>
      <YHeadTableRow
        class="delivery-choosed-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_name"
          data-tour-id="DeliveryChoosedTable-Column-Naimenovanie-1"
          :data-testid="`${props.dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_type"
          data-tour-id="DeliveryChoosedTable-Column-Tip-2"
          :data-testid="`${props.dataTestid}-HeadRow-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_ez"
          data-tour-id="DeliveryChoosedTable-Column-Ei-3"
          :data-testid="`${props.dataTestid}-HeadRow-ThEz`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_count"
          data-tour-id="DeliveryChoosedTable-Column-KolVo-4"
          :data-testid="`${props.dataTestid}-HeadRow-ThCount`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_sum"
          data-tour-id="DeliveryChoosedTable-Column-SummaRub-5"
          :data-testid="`${props.dataTestid}-HeadRow-ThSum`"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_planned-date"
          data-tour-id="DeliveryChoosedTable-Column-PlaniruemayaDataPrihoda-6"
          :data-testid="`${props.dataTestid}-HeadRow-ThPlannedDate`"
        >
          Планируемая дата прихода
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_note"
          data-tour-id="DeliveryChoosedTable-Column-Primechanie-7"
          :data-testid="`${props.dataTestid}-HeadRow-ThNote`"
        >
          Примечание
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_delete"
          data-tour-id="DeliveryChoosedTable-Column-Stolbec8-8"
          :data-testid="`${props.dataTestid}-HeadRow-ThDelete`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="idx"
        class="delivery-choosed-table__row"
        :data-testid="`${props.dataTestid}-Row${idx}`"
      >
        <!-- Наименование -->
        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(item.type)"
          class="delivery-choosed-table__td link"
          :data-testid="`${props.dataTestid}-Row${idx}-TdName`"
          @click="handleClickName(item)"
        >
          {{ item.name }}
        </YTableTd>

        <!-- Тип -->
        <YTableTd
          class="delivery-choosed-table__td delivery-choosed-table__td_type table__td-center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdType`"
        >
          <YBadges
            class="delivery-choosed-table__badges"
            type="contrast-blue"
            disabled
            :data-testid="`${props.dataTestid}-Row${idx}-TdType-Badges`"
            :text="$t(`recources.${item.type}`)"
          />
        </YTableTd>

        <!-- ЕИ -->
        <YTableTd
          class="delivery-choosed-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdEz`"
        >
          <YDropdown
            v-if="item.type === EnumEntityDeliveryItem.material"
            class="delivery-choosed-table__dropdown minor"
            :data-testid="`${props.dataTestid}-Row${idx}-TdEz-Dropdown`"
            :default-option="item.ezType"
            :options="item.availableUnits"
            @change="type => handleChangeUnitType(type, item)"
          />

          <template v-else>
            {{ item.ezType }}
          </template>
        </YTableTd>

        <!-- Кол-во -->
        <YTableTd
          class="delivery-choosed-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdCount`"
        >
          <YInputNumber
            v-model="item.quantity"
            class="delivery-choosed-table__input-number minor"
            size="small"
            :data-testid="`${props.dataTestid}-Row${idx}-TdCount-InputNumber`"
            :is-integer="item.ezType === UnitsEnum.pc"
            @update:modelValue="handleChangeItem(item)"
          />
        </YTableTd>

        <!-- Сумма, руб -->
        <YTableTd
          class="delivery-choosed-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdSum`"
        >
          <YInputNumber
            class="delivery-choosed-table__input-number minor"
            size="small"
            :data-testid="`${props.dataTestid}-Row${idx}-TdSum-InputNumber`"
            :min="0"
            :model-value="props.getItemSum(item)"
            @update:model-value="handleChangeSum(item, $event)"
          />
        </YTableTd>

        <!-- Планируемая дата прихода -->
        <YTableTd
          class="delivery-choosed-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdPlannedDate`"
          @mousedown.stop
        >
          <PlannedDateLink
            class="delivery-choosed-table__planned-date-link"
            :data-testid="`${props.dataTestid}-Row${idx}-TdPlannedDate-Calendar`"
            :date="item.plannedDeliveryDate"
            @change="value => handleChangePlannedDate(value, item)"
          />
        </YTableTd>

        <!-- Примечание -->
        <YTableTd
          class="delivery-choosed-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdNote`"
        >
          <YInput
            v-model="item.description"
            class="delivery-choosed-table__input minor"
            data-tour-id="DeliveryChoosedTable-Field-VveditePrimechanie-1"
            placeholder="Введите примечание"
            :data-testid="`${props.dataTestid}-Row${idx}-TdNote-Input`"
            @update:modelValue="handleChangeItem(item)"
          />
        </YTableTd>

        <!-- Удаление -->
        <YTableTd
          class="delivery-choosed-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdDelete`"
          @click="!$slots['row-action'] && handleClickDelete(item)"
        >
          <slot name="row-action" :item="item">
            <div
              class="delivery-choosed-table__wrapper"
              :data-testid="`${props.dataTestid}-Row${idx}-TdDelete-Wrapper`"
            >
              <YIcon
                class="delivery-choosed-table__icon"
                height="24"
                name="trash-small"
                width="24"
                :data-testid="`${props.dataTestid}-Row${idx}-TdDelete-Icon`"
              />
            </div>
          </slot>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalInstrumentInformation
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalInstrumentInformation`"
          :open="state.isShowInstrumen"
          @unmount-close="unmountCloseModal"
        />

        <ModalEquipment
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalEquipment`"
          :open="state.isShowEquipment"
          @unmount-close="unmountCloseModal"
        />

        <ModalInventary
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalInventary`"
          :open="state.isShowInventary"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalMaterialInformation`"
          :open="state.isShowMaterial"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IDeliveryChoosedTableEmit,
  IDeliveryChoosedTableProps,
  IDeliveryItem
} from '@/components/Delivery/interface';
import ModalEquipment from '@/components/Equipment/ModalInformation.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import { IOption } from '@/components/interface';
import ModalInventary from '@/components/Inventary/ModalInformation.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import PlannedDateLink from '@/UI/Table/PlannedDateLink.vue';
import {
  EdizmNameById,
  EnumEntityDeliveryItem,
  UnitsEnum
} from '@pksep/zod-shared';
import { onMounted, reactive, watch } from 'vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'DeliveryChoosedTable'
});

const props = withDefaults(defineProps<IDeliveryChoosedTableProps>(), {
  dataTestid: 'DeliveryChoosedTable'
});
const emit = defineEmits<IDeliveryChoosedTableEmit>();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const state = reactive<{
  items: IDeliveryItem[];
  unitsOptions: IOption<UnitsEnum>[];
  isShowInstrumen: boolean;
  isShowInventary: boolean;
  isShowMaterial: boolean;
  isShowEquipment: boolean;
  selectedId: number | null;
  lastDefaultPlannedDate: Date | null;
}>({
  items: [],
  unitsOptions: [
    {
      key: UnitsEnum.pc,
      value: 'шт'
    },
    {
      key: UnitsEnum.l,
      value: 'л'
    },
    {
      key: UnitsEnum.kg,
      value: 'кг'
    },
    {
      key: UnitsEnum.m,
      value: 'м'
    },
    {
      key: UnitsEnum.mCub,
      value: 'м.Куб'
    }
  ],
  isShowEquipment: false,
  isShowInstrumen: false,
  isShowInventary: false,
  isShowMaterial: false,
  selectedId: null,
  lastDefaultPlannedDate: props.defaultPlannedDate || null
});

const isSameDate = (left: Date | null, right: Date | null): boolean => {
  if (!left && !right) return true;
  if (!left || !right) return false;

  return left.getTime() === right.getTime();
};

const unmountCloseModal = (): void => {
  state.isShowEquipment = false;
  state.isShowInstrumen = false;
  state.isShowInventary = false;
  state.isShowMaterial = false;
};

const handleClickDelete = (item: IDeliveryItem): void =>
  emit('unmount-delete-item', [item.entityId, item.type]);

const handleChangeItem = (item: IDeliveryItem): void =>
  emit('unmount-change-item', item);

/** Сохраняет ручную сумму и не меняет режим расчёта при потере фокуса. */
const handleChangeSum = (item: IDeliveryItem, value: string | number): void => {
  const sum = Number(value);

  // Числовое поле повторяет текущее значение при потере фокуса.
  if (!Number.isFinite(sum) || sum < 0 || sum === props.getItemSum(item))
    return;

  item.sum = sum;
  item.sumOverridden = true;
  handleChangeItem(item);
};

const handleChangePlannedDate = (value: Date, item: IDeliveryItem): void => {
  item.plannedDeliveryDate = value;
  emit('unmount-change-item', item);
};

const handleChangeUnitType = (id: number, item: IDeliveryItem): void => {
  item.ezType = EdizmNameById[id];
  item.unitId = id;

  emit('unmount-change-item', item);
};

const syncDefaultPlannedDate = (): void => {
  state.items.forEach(item => {
    if (
      !item.plannedDeliveryDate ||
      isSameDate(item.plannedDeliveryDate, state.lastDefaultPlannedDate)
    ) {
      item.plannedDeliveryDate = props.defaultPlannedDate || null;
    }
  });

  state.lastDefaultPlannedDate = props.defaultPlannedDate || null;
};

const handleClickName = (item: IDeliveryItem): void => {
  // Не открываем карточку без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(item.type)) return;

  state.selectedId = item.entityId;

  switch (item.type) {
    case EnumEntityDeliveryItem.material:
      state.isShowMaterial = true;
      break;

    case EnumEntityDeliveryItem.equipment:
      state.isShowEquipment = true;
      break;

    case EnumEntityDeliveryItem.instrument:
      state.isShowInstrumen = true;
      break;

    case EnumEntityDeliveryItem.inventary:
      state.isShowInventary = true;
      break;

    default:
      break;
  }
};

/**
 * Инициализирует элементы
 * Проверяет были добалвены новые элементы
 */
const init = (): void => {
  const newItems: IDeliveryItem[] = [];
  const existingItems: IDeliveryItem[] = [];

  props.items.forEach(item => {
    const existingItem = state.items.find(
      existing =>
        existing.entityId === item.entityId && existing.type === item.type
    );

    if (existingItem) {
      existingItems.push(item);
    } else {
      item.plannedDeliveryDate =
        item.plannedDeliveryDate || props.defaultPlannedDate || null;
      newItems.push(item);
    }
  });

  state.items = existingItems.concat(newItems);
};

watch(() => [...props.items], init);

watch(
  () => props.defaultPlannedDate,
  () => {
    syncDefaultPlannedDate();
  }
);

onMounted(() => {
  init();
  syncDefaultPlannedDate();
});
</script>

<style scoped>
th.delivery-choosed-table__th {
  height: 66px;
}
.delivery-choosed-table__th_name {
  width: 328px;
}

.delivery-choosed-table__th_type {
  width: 114px;
}

.delivery-choosed-table__th_ez {
  width: 88px;
}

.delivery-choosed-table__th_count {
  width: 85px;
}

.delivery-choosed-table__th_sum {
  width: 95px;
}

.delivery-choosed-table__th_planned-date {
  width: 115px;
}

.delivery-choosed-table__th_note {
  width: 290px;
}

.delivery-choosed-table__th_delete {
  width: 50px;
}

.delivery-choosed-table__td {
  --td-vertical-padding: 4px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.delivery-choosed-table__td_type {
  --td-horizontal-padding: 6px;
}

.delivery-choosed-table__input-number,
.delivery-choosed-table__input {
  width: 100%;
}

fieldset.input-yui-kit.delivery-choosed-table__input {
  height: 30px;
}

:deep(
    fieldset.input-yui-kit.delivery-choosed-table__input .input-yui-kit__input
  ) {
  padding-top: 0;
  padding-bottom: 0;
}

.delivery-choosed-table__wrapper {
  display: flex;
  justify-content: center;
}

.delivery-choosed-table__icon {
  color: var(--status-error);
}

.delivery-choosed-table__dropdown {
  position: relative;
  --width: 71px;
  width: 100%;
  text-align: left;
}

:deep(.delivery-choosed-table__dropdown .dropdown-yui-kit__text) {
  padding: 5.5px 0;
}

.delivery-choosed-table__planned-date-link {
  width: 100%;
}

.table__td-center {
  justify-items: center;
}
</style>
