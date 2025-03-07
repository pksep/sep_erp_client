<template>
  <BaseTable class="edizm-table" data-testid="EdizmTable">
    <template #colgroup>
      <col class="edizm-table__column" data-testid="EdizmTable-Col-1" />
      <col class="edizm-table__column" data-testid="EdizmTable-Col-2" />
    </template>

    <template #head>
      <HeadTableRow data-testid="EdizmTable-HeadRow">
        <BaseTableTh
          v-for="(header, idh) in headers"
          :key="idh"
          :data-testid="`EdizmTable-HeadRow-th-${idh}`"
        >
          {{ header }}
        </BaseTableTh>
      </HeadTableRow>
    </template>

    <template #body="{ countColumn }">
      <template v-for="(section, idx) in sections" :key="idx">
        <SectionTableRow
          v-if="section.title"
          :colspan="countColumn"
          :data-testid="`EdizmTable-SectionRow-${idx}`"
        >
          {{ section.title }}
        </SectionTableRow>

        <template v-for="row in section.values" :key="row.id">
          <BaseTableRow :data-testid="`EdizmTable-BaseRow-${idx}-${row.id}`">
            <BaseTableTd
              v-for="(column, idy) in row.columns"
              :key="idy"
              class="edizm-table__td"
              :data-testid="`EdizmTable-BaseRow-BaseTd-${idx}-${row.id}-${idy}`"
            >
              {{ column }}
            </BaseTableTd>
          </BaseTableRow>
        </template>
      </template>
    </template>
  </BaseTable>
</template>

<script setup lang="ts">
import BaseTable from '@/components/BaseTable/BaseTable.vue';
import BaseTableRow from '@/components/BaseTable/BaseTableRow.vue';
import BaseTableTd from '@/components/BaseTable/BaseTableTd.vue';
import BaseTableTh from '@/components/BaseTable/BaseTableTh.vue';
import HeadTableRow from '@/components/BaseTable/HeadTableRow.vue';
import SectionTableRow from '@/components/BaseTable/SectionTableRow.vue';
import { IEdizmTable } from '@/components/Edizm/interfaces/interfaces';

defineOptions({
  name: 'EdizmTable'
});

defineProps<IEdizmTable>();
</script>

<style scoped>
.edizm-table__column:first-child {
  width: 61.538461538%;
}
.edizm-table__td:nth-child(2) {
  text-align: center;
}
</style>
