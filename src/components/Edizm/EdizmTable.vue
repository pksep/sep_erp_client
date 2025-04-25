<template>
  <YTable class="edizm-table" data-testid="EdizmTable">
    <template #colgroup>
      <col class="edizm-table__column" data-testid="EdizmTable-Col-1" />
      <col class="edizm-table__column" data-testid="EdizmTable-Col-2" />
    </template>

    <template #head>
      <YHeadTableRow data-testid="EdizmTable-HeadRow">
        <YTableTh
          v-for="(header, idh) in headers"
          :key="idh"
          :data-testid="`EdizmTable-HeadRow-th-${idh}`"
          class="edizm-table__th"
        >
          {{ header }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body="{ countColumn }">
      <template v-for="(section, idx) in sections" :key="idx">
        <YSectionTableRow
          v-if="section.title"
          :colspan="countColumn"
          :data-testid="`EdizmTable-SectionRow-${idx}`"
        >
          {{ section.title }}
        </YSectionTableRow>

        <template v-for="(row, idz) in section.values" :key="row.id">
          <YTableRow :data-testid="`EdizmTable-BaseRow-${idx}-${idz}`">
            <YTableTd
              v-for="(column, idy) in row"
              :key="idy"
              class="edizm-table__td edizm-table__column"
              :data-testid="`EdizmTable-BaseRow-BaseTd-${idx}-${idz}-${idy}`"
            >
              {{ column }}
            </YTableTd>
          </YTableRow>
        </template>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { IEdizmTable } from '@/components/Edizm/interfaces/interfaces';

defineOptions({
  name: 'EdizmTable'
});

defineProps<IEdizmTable>();
</script>

<style scoped>
.edizm-table {
  padding: 15px;
  border-radius: 15px;
}
.edizm-table__column:first-child {
  width: 319px;
}

.edizm-table__column:last-child {
  width: 199px;
}
.edizm-table__td:nth-child(2) {
  text-align: center;
}
</style>
