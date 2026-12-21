<template>
  <div
    ref="tableContent"
    class="table-content"
    :data-testid="`${props.dataTestid}-TableContent`"
  >
    <div :data-testid="`${props.dataTestid}-Table-Border`">
      <YTable
        class="buyers-table"
        :column-count="3"
        :data-testid="`${props.dataTestid}-Table`"
        @unmount-scroll="handleScrollEvent"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-TableRow`">
            <YTableTh
              class="buyers-table__heading buyers-table__checkbox-heading"
              data-tour-id="BuyersTable-Column-Stolbec1-1"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <div class="buyers-table__checkbox">
                <YCheckbox
                  size="small"
                  disabled
                  :data-testid="`${props.dataTestid}-Checkbox`"
                />
              </div>
            </YTableTh>

            <YTableTh
              class="buyers-table__heading"
              data-tour-id="BuyersTable-Column-Naimenovanie-2"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              Наименование
            </YTableTh>

            <YTableTh
              class="buyers-table__heading buyers-table__type-heading"
              data-tour-id="BuyersTable-Column-TipKompanii-3"
              :data-testid="`${props.dataTestid}-Thead-Type`"
            >
              Тип компании
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #search>
          <YSearch
            v-model="localSearch"
            data-tour-id="BuyersTable-Filter-PoiskPoNaimenovaniyu-1"
            placeholder="Поиск по наименованию"
            show-history
            :data-testid="`${props.dataTestid}-TableRowSearch-SearchInput`"
            @enter="onSearch"
          />
        </template>

        <template #body>
          <YTableRow
            v-for="buyer in buyers"
            :key="buyer.id"
            class="buyers-table__row"
            :data-testid="`${props.dataTestid}-Tbody-TableRow`"
            @click="selectRow(buyer)"
          >
            <YTableTd
              :data-testid="`${props.dataTestid}-Tbody-Checkbox`"
              @click.stop
            >
              <div class="buyers-table__checkbox">
                <YCheckbox
                  size="small"
                  :data-testid="`${props.dataTestid}-Checkbox`"
                  :model-value="selectedBuyer?.id === buyer.id"
                  @update:model-value="selectRow(buyer)"
                />
              </div>
            </YTableTd>

            <YTableTd :data-testid="`${props.dataTestid}-Tbody-Name`">
              {{ buyer.name }}
              <AlertTriangle
                v-if="buyer?.attention"
                :text="buyer?.description"
              />
            </YTableTd>

            <YTableTd :data-testid="`${props.dataTestid}-Tbody-Type`">
              <div
                class="badges"
                :data-testid="`${props.dataTestid}-TbodyType-Badges`"
              >
                <YBadges
                  v-if="buyer.type.includes(EnumCompanyType.buyer)"
                  text="Покупатель"
                  type="green"
                  disabled
                  readonly
                  :data-testid="`${props.dataTestid}-TbodyTypeBadges-Buyer`"
                />

                <YBadges
                  v-if="buyer.type.includes(EnumCompanyType.provider)"
                  text="Поставщик"
                  type="blue"
                  disabled
                  readonly
                  :data-testid="`${props.dataTestid}-TbodyTypeBadges-Provider`"
                />

                <YBadges
                  v-if="buyer.type.includes(EnumCompanyType.dealer)"
                  text="Дилер"
                  type="violet"
                  disabled
                  readonly
                  :data-testid="`${props.dataTestid}-TbodyTypeBadges-Dealer`"
                />

                <YBadges
                  v-if="buyer.type.length === 0"
                  text="Не выбрано"
                  type="orange"
                  readonly
                  :data-testid="`${props.dataTestid}-TbodyTypeBadges-NotSelected`"
                />
              </div>
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { EnumCompanyType, ModelCompany } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';

interface Props {
  buyers: ModelCompany[];
  totalCount: number;
  selectedBuyer: ModelCompany | null;
  searchValue: string;
  dataTestid: string;
  scrollState: {
    loader: boolean;
    isScrolling: boolean;
  };
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:selectedBuyer', value: ModelCompany | null): void;
  (e: 'search', value: string): void;
  (e: 'load-more'): void;
}>();

const tableContent = useTemplateRef<HTMLElement>('tableContent');
const localSearch = ref(props.searchValue);

watch(
  () => props.searchValue,
  val => {
    localSearch.value = val;
  }
);

const selectRow = (buyer: ModelCompany) => {
  emit(
    'update:selectedBuyer',
    props.selectedBuyer?.id === buyer.id ? null : buyer
  );
};

const onSearch = () => {
  emit('search', localSearch.value);
};

/** Подгружает следующую страницу при прокрутке списка покупателей. */
const handleScrollEvent = (event: Event): void => {
  // При нескольких таблицах прокрутка восстанавливается в списке покупателей.
  void handleScroll({
    event,
    fetchFunction: async () => emit('load-more'),
    itemsCount: props.totalCount,
    itemsLength: props.buyers.length,
    state: props.scrollState,
    scrollElement: '.scroll-wrapper__slot',
    doc: tableContent.value ?? undefined
  });
};
</script>

<style scoped>
.table-content {
  padding: 12px;
  background-color: var(--table-surface);
  border-radius: 5px;
}

.buyers-table {
  --td-vertical-padding: 10px;
  --td-horizontal-padding: 8px;

  height: calc(100dvh - 380px);
}

.buyers-table__heading {
  height: 66px;
}

.buyers-table__checkbox-heading {
  width: 52px;
}

.buyers-table__type-heading {
  width: clamp(104px, 30%, 302px);
}

.buyers-table__checkbox {
  display: flex;
  justify-content: center;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

.buyers-table__row {
  height: 40px;
  cursor: pointer;
}

.badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.badges > :deep(div) {
  margin: 0;
}
</style>
