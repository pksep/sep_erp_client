<template>
  <table>
    <tbody class="fixed_table_10">
      <tr>
        <th>№</th>
        <th>Тип</th>
        <th>Наименование</th>
        <th>Дата</th>
        <th>Примечание</th>
      </tr>
      <tr>
        <td colspan="5">
          <Search
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
            :search_data="props.search_data"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="(file, inx) in props.documents"
        :key="file"
        class="td-row"
        @click="e => propEvent(file, (e.target as HTMLElement).parentElement)"
        @dblclick="dbEvent(file)"
        :class="file.ban ? 'del_background' : ''"
        :style="file.ava ? 'background: orange;' : ''"
      >
        <td class="center" style="width: 10px">{{ inx + 1 }}</td>
        <td style="width: 10px">{{ file.type }}</td>
        <td width="400px">{{ file.name }}</td>
        <td width="100px">
          {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
        </td>
        <td class="width-350">{{ file.description }}</td>
      </tr>

      <tr class="td-row">
        <td>...</td>
        <td width="400px">...</td>
        <td>...</td>
        <td class="width-350">...</td>
      </tr>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { getReversDate } from '@/utils/';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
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
