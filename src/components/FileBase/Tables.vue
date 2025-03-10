<template>
  <table data-testid="Tables-Table">
    <tbody class="fixed_table_10">
      <tr data-testid="Tables-TableHeader">
        <th data-testid="Tables-TableHeader-Number">№</th>
        <th data-testid="Tables-TableHeader-Type">Тип</th>
        <th data-testid="Tables-TableHeader-Name">Наименование</th>
        <th data-testid="Tables-TableHeader-Date">Дата</th>
        <th data-testid="Tables-TableHeader-Note">Примечание</th>
      </tr>
      <tr data-testid="Tables-SearchRow">
        <td colspan="5" data-testid="Tables-SearchCell">
          <Search
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
            :search_data="props.search_data"
            data-testid="Tables-SearchComponent"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="(file, inx) in props.documents"
        :key="file.id"
        class="td-row"
        @click="e => propEvent(file, (e.target as HTMLElement).parentElement)"
        @dblclick="dbEvent(file)"
        :class="file.ban ? 'del_background' : ''"
        :style="file.ava ? 'background: orange;' : ''"
        :data-testid="`Tables-TableRow${file.id}`"
      >
        <td
          class="center"
          style="width: 10px"
          :data-testid="`Tables-TableData-Number${file.id}`"
        >
          {{ inx + 1 }}
        </td>
        <td
          style="width: 10px"
          :data-testid="`Tables-TableData-Type${file.id}`"
        >
          {{ file.type }}
        </td>
        <td width="400px" :data-testid="`Tables-TableData-Name${file.id}`">
          {{ file.name }}
        </td>
        <td width="100px" :data-testid="`Tables-TableData-Date${file.id}`">
          {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
        </td>
        <td class="width-350" :data-testid="`Tables-TableData-Note${file.id}`">
          {{ file.description }}
        </td>
      </tr>

      <tr class="td-row" data-testid="Tables-TableLoadingRow">
        <td data-testid="Tables-TableLoadingData">...</td>
        <td width="400px" data-testid="Tables-TableLoadingData">...</td>
        <td data-testid="Tables-TableLoadingData">...</td>
        <td class="width-350" data-testid="Tables-TableLoadingData">...</td>
      </tr>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { eSelectSpan, getReversDate } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';
import { ITablesProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITablesProps>(), { search_data: '' });
const emit = defineEmits(['dbPushFile', 'pushFile', 'keySearch']);

const state = reactive({
  td: null
});

const getDateRevers = date => {
  return getReversDate(date).date;
};

const propEvent = (file, e) => {
  state.td = eSelectSpan(state.td, e);

  emit('pushFile', file);
};

const dbEvent = file => {
  emit('dbPushFile', file);
};

const keySearch = str => {
  emit('keySearch', String(str));
};
</script>

<style scoped>
table {
  user-select: none;
  width: 890px;
}
</style>
