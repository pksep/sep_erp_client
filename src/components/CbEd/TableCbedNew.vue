<template>
  <Loader v-if="state.loader" />
  <BasePaginationTableNew
    :width="props.width"
    type="cbed"
    @paginationFetch="
      data => {
        if (props.idsToIgnore.length) {
          data.idsToIgnore = props.idsToIgnore;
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
  >
    <template v-slot:table-title>
      <div class="table-yui-kit-main-title">
        <span>Сборочная единица (Тип СБ)</span>
      </div>
    </template>
    <template v-slot:table-header>
      <thead>
        <tr class="table-yui-kit__tr table-yui-kit__header">
          <th class="table-yui-kit__th" style="width: 112px">Артикул</th>
          <th class="table-yui-kit__th" style="width: 275px">Наименование</th>
          <th class="table-yui-kit__th" style="width: 134px">
            Кол-во СБ на Изделие
          </th>
        </tr>
        <tr>
          <td class="table-yui-kit__search" colspan="3">
            <YSearch
              :placeholder="'Поиск по Артиклу Артиклу и Наименованию'"
              @unmount="keySearch"
              :showHistory="true"
            />
          </td>
        </tr>
      </thead>
    </template>

    <template v-slot:table-body>
      <tbody id="type-cbed">
        <tr
          v-for="cb in state.allCbed"
          :key="cb"
          class="table-yui-kit__tr"
          @click="
            e =>
              emit('unmount_set_cbed', {
                cbed: cb,
                e: e.target.parentElement
              })
          "
          @dblclick="
            () => {
              emit('unmount_db_set_cbed', { cb });
            }
          "
        >
          <td class="table-yui-kit__td" style="width: 112px">
            {{ cb.articl }}
          </td>
          <td class="table-yui-kit__td" style="width: 275px">
            {{ cb.name }}
            <span class="exclamation_item" v-if="cb.attention">!</span>
          </td>
          <td class="table-yui-kit__td" style="width: 134px">
            {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
          </td>
        </tr>
      </tbody>
    </template>
  </BasePaginationTableNew>
</template>
<script setup>
import BasePaginationTableNew from '@/UI/BasePaginationTableNew';
import { computed, onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';

const cbedStore = useCbedStore();

const props = defineProps({
  listCbed: {
    type: Array,
    default: () => []
  },
  idsToIgnore: {
    type: Array,
    default: () => []
  },
  width: {
    type: String,
    default: '470px'
  }
});
const emit = defineEmits(['unmount_set_cbed', 'unmount_db_set_cbed']);
const state = reactive({
  loader: false,
  withOperationsCbedCount: 0,
  allCbed: computed(() => cbedStore.allCbed)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsCbedCount = await cbedStore.getCbEdOperations();
  state.loader = false;
});
</script>
