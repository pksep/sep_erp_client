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
        @enter="unmountSearch"
        @choosed="unmountSearch"
        data-testid="DeficitCbed-SearchInput"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(cbed, inx) of state.items"
        :key="cbed.id"
        class="deficit-cbed__body-tr"
        @mousedown="getCheck(cbed)"
        :data-testid="`DeficitCbed-TableRow${cbed.id}`"
      >
        <YTableTd
          class="deficit-cbed__checkbox"
          data-testid="DeficitCbed-TableBody-Select"
        >
          <YCheckbox
            size="small"
            :model-value="state.checkDeficits.has(cbed.id)"
            @update:modelValue="() => getCheck(cbed)"
            @mousedown.stop
          />
        </YTableTd>
        <YTableTd
          class="td-popover"
          data-testid="DeficitCbed-TableBody-More"
          @click.stop="openPopover(cbed.id)"
          @mousedown.stop
        >
          <YPopover
            tooltip="Заказы, Примечание"
            :is-show="state.openPopover[cbed.id]"
            @close="closePopover(cbed.id)"
            :options="getOptionsPopover(cbed)"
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
          class="deficit-cbed__td deficit-cbed__td-clickable"
          data-testid="DeficitCbed-TableBody-Name"
          @click.stop="showInformIzdel(cbed.id)"
          @mousedown.stop
        >
          {{ cbed.name
          }}<AlertTriangle v-if="cbed?.attention" :text="cbed?.description" />
          <DiscontinuedIcon v-if="cbed.discontinued" />
        </YTableTd>
        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-UrgencyDate"
        >
          {{ returnFirstDate(cbed?.actual_shipment, 'date_by_urgency') }}
        </YTableTd>
        <YTableTd
          class="deficit-cbed__td"
          data-testid="DeficitCbed-TableBody-PlanDate"
        >
          {{ returnFirstDate(cbed?.actual_shipment, 'date_shipments') }}
        </YTableTd>
        <YTableTd
          class="deficit-cbed__td deficit-cbed__td-deficit"
          data-testid="DeficitCbed-TableBody-Deficit"
        >
          {{ cbed.deficit }}
        </YTableTd>
        <YTableTd
          class="deficit-cbed__td deficit-cbed__td-clickable deficit-cbed__td-clickable_blue"
          @click.stop="openNeedsShipmentsToSclad(cbed)"
          @mousedown.stop
          data-testid="DeficitCbed-TableBody-NeedSclad"
        >
          {{ cbed.deficit_by_sclad }}
        </YTableTd>
        <YTableTd
          data-testid="DeficitCbed-TableBody-Stock"
          class="deficit-cbed__td deficit-cbed__td-center"
        >
          {{ cbed.quantity }}
        </YTableTd>
        <YTableTd
          class="deficit-cbed__td deficit-cbed__td-center deficit-cbed__status"
          data-testid="DeficitCbed-TableBody-OrderedStatus"
        >
          <YBadges
            v-if="formulaOfOrdered(cbed)"
            disabled
            text="Заказано"
            type="green"
          />
          <YBadges v-else text="Не заказано" type="red" disabled />
        </YTableTd>
        <YTableTd
          data-testid="DeficitCbed-TableBody-MinStock"
          class="deficit-cbed__td deficit-cbed__td-center"
        >
          {{ cbed.min_remaining }}
        </YTableTd>
        <YTableTd
          data-testid="DeficitCbed-TableBody-RecStock"
          class="deficit-cbed__td deficit-cbed__td-center"
        >
          {{ cbed?.min_remaining * 3 }}
        </YTableTd>
        <YTableTd
          data-testid="DeficitCbed-TableBody-NormTime"
          class="deficit-cbed__td deficit-cbed__td-center"
        >
          {{ cbed.parametrs[0].znach || 0 }}
        </YTableTd>
        <YTableTd
          class="deficit-cbed__td deficit-cbed__td-qwnty"
          data-testid="DeficitCbed-TableBody-OwnQty"
        >
          <YInputNumber
            :min="0"
            v-model="cbed.myQuantity"
            is-integer
            @mousedown.stop
            @click.stop
            @update:modelValue="(value: string) => changeQwQ(cbed, value)"
            size="small"
            class="table-input active"
          />
        </YTableTd>
        <YTableTd
          data-testid="DeficitCbed-TableBody-Ordered"
          class="deficit-cbed__td deficit-cbed__td-center"
        >
          {{ cbed.production_ordered }}
        </YTableTd>
        <YTableTd
          :class="[
            'deficit-cbed__td-center',
            'deficit-cbed__td',
            {
              'deficit-cbed__td-deficit': calcRealStock(cbed) < 0
            }
          ]"
          data-testid="DeficitCbed-TableBody-RealStock"
        >
          {{ calcRealStock(cbed) }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IDeficitCbedTableEmit,
  IDeficitCbedTableItem,
  IDeficitCbedTableProps
} from '@/components/Sclad/DeficitCbed/interface/interface';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'DeficitCbedTable'
});

const props = defineProps<IDeficitCbedTableProps>();

const emit = defineEmits<IDeficitCbedTableEmit>();

const state = reactive<{
  items: IDeficitCbedTableItem[];
  isAllSelected: boolean;
  searchValue: string;
}>({
  items: [],
  isAllSelected: false,
  searchValue: props.searchValue || ''
});

const isDisabledAllSelected = computed(() => {
  return state.items.length === 0;
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

watch(
  () => props.searchValue,
  () => {
    state.searchValue = props.searchValue;
  }
);
</script>

<style scoped></style>
