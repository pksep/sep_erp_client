<template>
  <YTable
    ref="table"
    data-testid="DeficitCbed-Table"
    class="deficit-cbed__table"
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #head>
      <YHeadTableRow>
        <YTableTh
          data-testid="DeficitCbed-TableHeader-SelectAll"
          class="deficit-cbed__th-checkbox"
        >
          <YCheckbox
            v-model="state.isAllSelected"
            size="small"
            data-testid="DeficitCbed-TableHeader-CheckboxSelectAll"
            :disabled="isDisabledAllSelected"
            @change="handleChangeAllSelected"
          />
        </YTableTh>

        <YTableTh
          class="deficit-cbed__th-popover"
          data-testid="DeficitCbed-TableHeader-More"
        />

        <YTableTh
          class="deficit-cbed__th-number"
          data-testid="DeficitCbed-TableHeader-Number"
        >
          №
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_designation">
          Обозначение
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_articule">
          Артикул
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_name">
          Наименование
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_date-urgency">
          Дата срочности
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_date-shipment">
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_deficit">
          Дефицит
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_demand">
          <YTooltip class="deficit-cbed__tooltip"> Потребность... </YTooltip>
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_remaining">
          Остаток
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_status">
          Статус
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_min-remaining">
          <YTootlip class="deficit-cbed__tooltip"> Мин. остаток </YTootlip>
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_recommend-remaining">
          <YTooltip class="deficit-cbed__tooltip"> Рек. остаток </YTooltip>
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_time-norm">
          Норма времени на одну единицу
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_quantity">
          <YTooltip class="deficit-cbed__tooltip"> СВОЕ </YTooltip>
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_order-by-production">
          Заказано на производстве
        </YTableTh>

        <YTableTh class="deficit-cbed__th deficit-cbed__th_real-remaning">
          <YTooltip class="deficit-cbed__tooltip">
            Реальный остаток...
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="large-table__search"
        placeholder="Поиск по артикулу и наименованию"
        show-history
        data-testid="DeficitCbed-SearchInput"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(cbed, inx) of state.items"
        :key="cbed.id"
        :data-testid="`DeficitCbed-TableRow${cbed.id}`"
        @mousedown="handleChangeSelectCbed(!cbed.isSelected, cbed)"
      >
        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-Select"
          @mousedown.stop
        >
          <div class="deficit-cbed__wrapper">
            <YCheckbox
              v-model="cbed.isSelected"
              size="small"
              @change="handleChangeSelectCbed"
            />
          </div>
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-More"
          @click.stop="togglePopover(cbed.id, $event)"
          @mousedown.stop
        >
          <YPopover
            tooltip="Заказы, Примечание"
            :is-show="statePopover[cbed.id]"
            @close="closePopover(cbed.id)"
            :options="cbed.popover"
          />
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td center"
          data-testid="DeficitCbed-TableBody-Number"
        >
          {{ inx + 1 }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-Designation"
        >
          {{ cbed.designation }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-Name"
          @mousedown.stop
        >
          <TableNameCell
            :attention="cbed.attention"
            :description="cbed.description"
            :discontinued="cbed.discontinued"
          >
            {{ cbed.name }}
          </TableNameCell>
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-UrgencyDate"
        >
          {{ cbed.dateByUrgency }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-PlanDate"
        >
          {{ cbed.dateByShipment }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-Deficit"
        >
          {{ cbed.deficit }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td link"
          data-testid="DeficitCbed-TableBody-NeedSclad"
          @mousedown.stop
        >
          {{ cbed.demand }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td center"
          data-testid="DeficitCbed-TableBody-Stock"
        >
          {{ cbed.remaining }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-OrderedStatus"
        >
          <!-- <YBadges disabled text="Заказано" type="green" /> -->
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td center"
          data-testid="DeficitCbed-TableBody-MinStock"
        >
          {{ cbed.minRemaining }}
        </YTableTd>

        <YTableTd
          data-testid="DeficitCbed-TableBody-RecStock"
          class="deficit-cbed__td center"
        >
          {{ cbed?.recommendedRemaining }}
        </YTableTd>

        <YTableTd
          data-testid="DeficitCbed-TableBody-NormTime"
          class="deficit-cbed__td center"
        >
          {{ cbed.timeNorm }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-OwnQty"
        >
          <YInputNumber
            :min="0"
            v-model="cbed.qunatity"
            is-integer
            size="small"
            class="deficit-cbed__input"
            @mousedown.stop
            @click.stop
          />
        </YTableTd>

        <YTableTd
          data-testid="DeficitCbed-TableBody-Ordered"
          class="deficit-cbed__td center"
        >
          {{ cbed.orderedByProduction }}
        </YTableTd>

        <YTableTd
          class="deficit-cbed__td center"
          data-testid="DeficitCbed-TableBody-RealStock"
        >
          {{ cbed.realRemaining }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :open="state.isShowCbedModal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalDescription
          :parametrs="state.description"
          :open="state.isShowDescriptionModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :type="EntityTypes.cbed"
          :id="state.selectedId"
          :open="state.isShowOrderModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :type="IzdType.cbed"
          :id="state.selectedId"
          :open="state.isShowBelongModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  IDeficitCbedItem,
  IDeficitCbedTableEmit,
  IDeficitCbedTableItem,
  IDeficitCbedTableProps
} from '@/components/Sclad/DeficitCbed/interface/interface';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import { ITableItemPopover } from '@/UI/interfaces/interfaces';
import ModalDescription from '@/UI/ModalDescription.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { EntityTypes, IzdType } from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'DeficitCbedTable'
});

const props = defineProps<IDeficitCbedTableProps>();
const emit = defineEmits<IDeficitCbedTableEmit>();

const { closePopover, state: statePopover, togglePopover } = usePopover();

const state = reactive<{
  items: IDeficitCbedTableItem[];
  selectedItems: IDeficitCbedTableItem[];
  isAllSelected: boolean;
  searchValue: string;
  selectedId: number | null;
  isShowCbedModal: boolean;
  isShowDescriptionModal: boolean;
  isShowOrderModal: boolean;
  isShowBelongModal: boolean;
  description: string;
}>({
  items: [],
  selectedItems: [],
  isAllSelected: false,
  searchValue: props.searchValue || '',
  selectedId: null,
  isShowCbedModal: false,
  isShowDescriptionModal: false,
  isShowOrderModal: false,
  isShowBelongModal: false,
  description: ''
});

const isDisabledAllSelected = computed(() => {
  return state.items.length === 0;
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountCloseModal = (): void => {
  state.selectedId = null;
  state.isShowCbedModal = false;
  state.isShowOrderModal = false;
  state.isShowBelongModal = false;
  state.isShowBelongModal = false;
  state.description = '';
  state.isShowDescriptionModal = false;
};

watch(
  () => props.searchValue,
  () => {
    state.searchValue = props.searchValue;
  }
);

watch(
  () => props.items,
  () => {
    initItems();
  },
  {
    deep: true
  }
);

/**
 * Иницилизирует items для использования их в таблице
 */
const initItems = (): void => {
  const oldItems: IDeficitCbedTableItem[] = JSON.parse(
    JSON.stringify(state.items)
  );

  // формируем необходимые дополнительные поля
  state.items = props.items.map(item => ({
    ...item,
    ...getPopoverOptions(item),
    // устанавливаем выбор, если он уже был сделан у старых элементов
    isSelected: oldItems.find(i => i.id === item.id)?.isSelected || false
  }));
};

/**
 * Возвращает опции для поповера по сборке
 * @param cbed
 */
const getPopoverOptions = (cbed: IDeficitCbedItem): ITableItemPopover => {
  return {
    popover: [
      {
        value: 'Заказы',
        function: () => {
          console.log('opened ordered', cbed);
        }
      },

      {
        value: 'Примечание',
        function: () => {
          console.log('opened description');
        }
      }
    ]
  };
};

/**
 * Обрабатывает событие нажатия на глобальные checkbox
 * @param isSelected
 */
const handleChangeAllSelected = (isSelected: boolean): void => {
  state.items.forEach(item => {
    item.isSelected = isSelected;
  });

  setSelectedItems();

  emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
};

/**
 * Обрабатывает изменение чекбокса у конкретного элемента
 * @param isSelected
 * @param cbed
 */
const handleChangeSelectCbed = (
  isSelected: boolean,
  cbed: IDeficitCbedTableItem
): void => {
  cbed.isSelected = isSelected;

  setSelectedItems();

  emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
  setAllSelect();
};

/**
 * Устанавливает выбор глобального чекбокса в зависимости от выбора всех остальных элементов в таблицы
 */
const setAllSelect = (): void => {
  if (state.items.length === 0) {
    state.isAllSelected = false;
    return;
  }
  state.isAllSelected = state.items.every(product => product.isSelected);
};

/**
 * Устанавливаем выбранные элементы в поле selectedItems
 */
const setSelectedItems = (): void => {
  state.selectedItems = state.items.filter(product => product.isSelected);
};

onMounted(() => {
  initItems();
});
</script>

<style scoped></style>
