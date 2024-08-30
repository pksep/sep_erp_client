<template>
  <Loader v-if="state.loader" />
  <BasePaginationTable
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
    <template v-slot:header>
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th" colspan="3" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th">Обозначение</th>
        <th class="table-yui-kit__th">Наименование</th>
        <th class="table-yui-kit__th" style="width: 50px">Кол-во Д на СБ</th>
      </tr>
    </template>
    <template v-slot:table-body>
      <tr
        v-for="detal in state.allDetal"
        :key="detal"
        class="table-yui-kit__tr"
        @click="
          e =>
            emit('unmount_set_detal', {
              detal,
              e: (e.target as HTMLElement).parentElement
            })
        "
        @dblclick="
          () => {
            emit('unmount_db_set_detal');
          }
        "
      >
        <td
        class="table-yui-kit__td"
        >{{ detal.designation }}</td>
        <td class="table-yui-kit__td">
          {{ detal.name }}
          <span class="exclamation_item" v-if="detal.attention">!</span>
        </td>
        <td class="table-yui-kit__td center">
          {{ detal.kolvo_for_detal ? detal.kolvo_for_detal : '' }}
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { ITableDetalProps } from '@/components/BaseDetal/interfaces/interfaces';

const detalStore = useDetalStore();

const props = withDefaults(defineProps<ITableDetalProps>(), {
  width: '470px'
});
const emit = defineEmits(['unmount_set_detal', 'unmount_db_set_detal']);
const state = reactive({
  loader: false,
  withOperationsDetalCount: [],
  allDetal: computed(() => detalStore.allDetal)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsDetalCount = await detalStore.fetchAllDetalOperation();
  state.loader = false;
});
</script>
