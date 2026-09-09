<template>
  <div class="table-content" :data-testid="`${props.dataTestid}-TableContent`">
    <div
      class="table-yui-kit__border table-yui-kit-with-scroll"
      :data-testid="`${props.dataTestid}-Table-Border`"
    >
      <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
        <thead
          class="table-yui-kit__thead table-file-head"
          :data-testid="`${props.dataTestid}-Table-Thead`"
        >
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored center"
              width="52"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
              data-tour-id="BuyersTable-Column-Stolbec1-1"
            >
              <YCheckbox
                size="small"
                disabled
                :data-testid="`${props.dataTestid}-Checkbox`"
              />
            </th>

            <th
              class="table-yui-kit__th colored"
              width="677"
              :data-testid="`${props.dataTestid}-Thead-Name`"
              data-tour-id="BuyersTable-Column-Naimenovanie-2"
            >
              Наименование
            </th>

            <th
              class="table-yui-kit__th colored"
              width="302"
              :data-testid="`${props.dataTestid}-Thead-Type`"
              data-tour-id="BuyersTable-Column-TipKompanii-3"
            >
              Тип компании
            </th>
          </tr>

          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRowSearch`"
          >
            <td
              class="table-yui-kit__td table-yui-kit__td-search"
              colspan="3"
              :data-testid="`${props.dataTestid}-TableRowSearch-Search`"
            >
              <YSearch
                v-model="localSearch"
                placeholder="Поиск по наименованию"
                show-history
                :data-testid="`${props.dataTestid}-TableRowSearch-SearchInput`"
                @enter="onSearch"
                data-tour-id="BuyersTable-Filter-PoiskPoNaimenovaniyu-1"
              />
            </td>
          </tr>
        </thead>

        <tbody
          ref="tbodyRef"
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
          :data-testid="`${props.dataTestid}-Tbody`"
          @scroll="handleScrollEvent"
        >
          <tr
            v-for="buyer in buyers"
            :key="buyer.id"
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Tbody-TableRow`"
            @click="selectRow(buyer)"
          >
            <td
              class="table-yui-kit__td center"
              width="52"
              :data-testid="`${props.dataTestid}-Tbody-Checkbox`"
              @click.stop
            >
              <YCheckbox
                size="small"
                :data-testid="`${props.dataTestid}-Checkbox`"
                :model-value="selectedBuyer?.id === buyer.id"
                @update:model-value="selectRow(buyer)"
              />
            </td>

            <td
              class="table-yui-kit__td"
              width="677"
              :data-testid="`${props.dataTestid}-Tbody-Name`"
            >
              {{ buyer.name }}
              <AlertTriangle
                v-if="buyer?.attention"
                :text="buyer?.description"
              />
            </td>

            <td
              class="table-yui-kit__td"
              width="302"
              :data-testid="`${props.dataTestid}-Tbody-Type`"
            >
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
            </td>
          </tr>

          <tr
            class="table-yui-kit__empty"
            :data-testid="`${props.dataTestid}-Tbody-Empty`"
          ></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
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

const handleScrollEvent = (event: Event) => {
  handleScroll({
    event,
    fetchFunction: async () => emit('load-more'),
    itemsCount: props.totalCount,
    itemsLength: props.buyers.length,
    state: props.scrollState,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.table-content {
  padding: 12px;
  background-color: var(--table-surface);
  border-radius: 5px;
}

table.table-yui-kit {
  overflow: visible;
  background-color: var(--surface-overlay);

  & td.table-yui-kit__td {
    padding: 3px 8px;

    &.table-yui-kit__td-left {
      text-align: left;
    }

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--status-error));
      }
    }
  }
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.table-yui-kit {
  overflow: hidden;
}

.table-yui-kit__border {
  overflow: visible;
}

table.table-yui-kit {
  border-radius: 15px;
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;
}

table.table-yui-kit tbody.table-yui-kit__tbody.table-file-body {
  height: calc(100vh - 489px);
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 10px 5px 10px 8px;
  height: 100%;

  & .badges {
    display: flex;
    margin: 0;
    gap: 8px;
    flex-wrap: wrap;

    & > div {
      margin: 0;
    }
  }
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 1032px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(
    table.table-yui-kit thead.table-yui-kit__thead tr.table-yui-kit__tr:hover
  ) {
  background-color: transparent;
}
</style>
