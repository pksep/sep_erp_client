<template>
  <Loader v-if="state.loader" />
  <BasePaginationTableNew
    :width="props.width"
    @paginationFetch="
      data => {
        detalStore.getAllDetalPagination(data);
      }
    "
    :isShowResponsibleFilter="false"
    :itemsLength="state.allDetal?.length || 0"
    type="detal"
    @clearAllItemsMutation="
      () => {
        detalStore.clearDetal();
      }
    "
    :totalItemsCount="detalStore.allDetalCount"
    :withOperationsItemsCount="state.withOperationsDetalCount.length"
    :listDetal="props.listDetal"
  >
    <template v-slot:table-title>
      <div class="table-yui-kit-main-title">
        <span>Деталь (Тип Д)</span>
      </div>
    </template>
    <template v-slot:table-header>
      <thead>
        <tr class="table-yui-kit__tr table-yui-kit__header">
          <th class="table-yui-kit__th" style="width: 112px">Артикул</th>
          <th class="table-yui-kit__th" style="width: 275px">Наименование</th>
          <th class="table-yui-kit__th" style="width: 134px">
            Кол-во СБ на изделие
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
      <tbody id="type-detal">
        <tr
          v-for="detal in state.allDetal"
          :key="detal"
          class="table-yui-kit__tr"
          @click="
            e => emit('unmount_set_detal', { detal, e: e.target.parentElement })
          "
          @dblclick="
            () => {
              emit('unmount_db_set_detal');
            }
          "
        >
          <td class="table-yui-kit__td" style="width: 112px">
            {{ detal.articl }}
          </td>
          <td class="table-yui-kit__td" style="width: 275px">
            {{ detal.name }}
            <span class="exclamation_item" v-if="detal.attention">!</span>
          </td>
          <td class="table-yui-kit__td" style="width: 134px">
            {{ detal.kolvo_for_detal ? detal.kolvo_for_detal : '' }}
          </td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </tbody>
    </template>
  </BasePaginationTableNew>
</template>
<script setup>
import BasePaginationTableNew from '@/UI/BasePaginationTableNew';
import { computed, onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';

const detalStore = useDetalStore();

const props = defineProps({
  width: {
    type: String,
    default: '470px'
  },
  listDetal: {
    type: Array,
    default: () => []
  }
});
const emit = defineEmits(['unmount_set_detal', 'unmount_db_set_detal']);
const state = reactive({
  loader: false,
  withOperationsDetalCount: 0,
  allDetal: computed(() => detalStore.allDetal)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsDetalCount = await detalStore.fetchAllDetalOperation();
  state.loader = false;
});
</script>
