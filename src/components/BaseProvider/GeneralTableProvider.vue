<template>
  <YTable class="table-yui-kit">
    <template #head>
      <YHeadTableRow>
        <YTableTh
          class="table-yui-kit__th colored"
          data-tour-id="GeneralTableProvider-Column-Inn-1"
          width="35%"
          >ИНН</YTableTh
        >
        <YTableTh
          class="table-yui-kit__th colored"
          data-tour-id="GeneralTableProvider-Column-Naimenovanie-2"
          height="65%"
          >Наименование</YTableTh
        >
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="provider in props.allProvider"
        :key="provider"
        class="table-yui-kit__tr"
      >
        <YTableTd class="table-yui-kit__td">{{ provider.inn }}</YTableTd>
        <YTableTd class="table-yui-kit__td">
          {{ provider.name }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import type { IGeneralTableProviderProps } from '@/components/BaseProvider/interfaces/interfaces';

const props = withDefaults(defineProps<IGeneralTableProviderProps>(), {});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-bottom: 0px;
  overflow-x: hidden;
}
table.table-yui-kit {
  border: none;
  margin-top: 0;
  font-size: 14px;
  width: 100%;
  table-layout: fixed;
}

th.table-yui-kit__th {
  height: 40px;
}
td.table-yui-kit__td {
  height: 40px;
  text-align: start;
}
</style>
