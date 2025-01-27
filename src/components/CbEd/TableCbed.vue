<template>
  <Loader v-if="state.loader" data-testid="TableCbed-Loader-Component" />
  <BasePaginationTable
    :width="props.width"
    type="cbed"
    @paginationFetch="
      data => {
        if (props.idsToIgnore?.length) {
          data.idsToIgnore = props.idsToIgnore;
        }
        if (props.relativeId) {
          data.relativeId = props.relativeId;
        }

        cbedStore.getAllCbedPagination(data);
      }
    "
    :isShowResponsibleFilter="false"
    :itemsLength="state.allCbed?.length || 0"
    @clearAllItemsMutation="
      () => {
        cbedStore.clearAllCbed();
      }
    "
    :totalItemsCount="cbedStore.totalCbedCount"
    :withOperationsItemsCount="state.withOperationsCbedCount.length"
    :listCbed="props.listCbed"
    data-testid="TableCbed-BasePaginationTable-Component"
  >
    <template v-slot:header>
      <tr>
        <th
          colspan="3"
          scope="col"
          data-testid="TableCbed-Header-СборочнаяЕдиница"
        >
          Сборочная единица (Тип СБ)
        </th>
      </tr>
      <tr>
        <th data-testid="TableCbed-Header-Обозначение">Обозначение</th>
        <th data-testid="TableCbed-Header-Наименование">Наименование</th>
        <th style="width: 50px" data-testid="TableCbed-Header-КолвоСБнаИзделие">
          Кол-во СБ на Изделие
        </th>
      </tr>
    </template>
    <template v-slot:table-body>
      <tr
        v-for="cb in state.allCbed"
        :key="cb"
        class="td-row"
        @click="
          e =>
            emit('unmount_set_cbed', {
              cbed: cb,
              e: (e.target as HTMLElement).parentElement
            })
        "
        @dblclick="
          () => {
            emit('unmount_db_set_cbed', { cb });
          }
        "
        data-testid="TableCbed-Row-Cbed"
      >
        <td data-testid="TableCbed-Row-DesignationTd">{{ cb.designation }}</td>
        <td data-testid="TableCbed-Row-Name">
          {{ cb.name }}
          <span
            data-testid="TableCbed-Row-Attention"
            class="exclamation_item"
            v-if="cb.attention"
            >!</span
          >
        </td>
        <td class="center" data-testid="TableCbed-KolvoForProduct">
          {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { ITableCbedProps } from '@/components/CbEd/interfaces/interfaces';

const cbedStore = useCbedStore();

const props = withDefaults(defineProps<ITableCbedProps>(), {
  width: '470px'
});
const emit = defineEmits(['unmount_set_cbed', 'unmount_db_set_cbed']);
const state = reactive({
  loader: false,
  withOperationsCbedCount: [],
  allCbed: computed(() => cbedStore.allCbed)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsCbedCount = await cbedStore.getCbEdOperations();
  state.loader = false;
});
</script>
