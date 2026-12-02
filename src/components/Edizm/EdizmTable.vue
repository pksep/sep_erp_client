<template>
  <YTable class="edizm-table" data-testid="EdizmTable" is-show-vertical-scroll>
    <template #colgroup>
      <col class="edizm-table__column" data-testid="EdizmTable-Col-1" />
      <col class="edizm-table__column" data-testid="EdizmTable-Col-2" />
    </template>

    <template #head>
      <YHeadTableRow data-testid="EdizmTable-HeadRow">
        <YTableTh
          v-for="(header, idh) in headers"
          :key="idh"
          class="edizm-table__th"
          :data-testid="`EdizmTable-HeadRow-th-${idh}`"
          :data-tour-id="
            idh === 0
              ? 'EdizmTable-Column-FullRecord'
              : 'EdizmTable-Column-ShortRecord'
          "
        >
          {{ header }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="(section, idx) in sections" :key="idx">
        <YTableRow
          v-if="section.title"
          colspan="2"
          :data-testid="`EdizmTable-SectionRow-${idx}`"
        >
          <YTableTd class="edizm-table__td edizm-table__td_title" colspan="2">
            {{ section.title }}
          </YTableTd>
        </YTableRow>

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
  --th-vertical-padding: 18.5px;
  width: 100%;
}
.edizm-table__column:first-child {
  width: 319px;
}

.edizm-table__column:last-child {
  width: 199px;
}

.edizm-table__td {
  --td-vertical-padding: 11px;
}
.edizm-table__td:nth-child(2) {
  text-align: center;
}

.edizm-table__td_title {
  --td-vertical-padding: 10px;

  text-align: center;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-brand);
}
</style>
