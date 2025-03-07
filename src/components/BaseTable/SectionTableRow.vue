<template>
  <BaseTableRow class="section-table-row">
    <BaseTableTd :colspan class="section-table-row__td"><slot /></BaseTableTd>
  </BaseTableRow>
</template>

<script setup lang="ts">
import BaseTableRow from '@/components/BaseTable/BaseTableRow.vue';
import BaseTableTd from '@/components/BaseTable/BaseTableTd.vue';
import { ISectionTableRow } from '@/components/BaseTable/interface/interface';

defineOptions({
  name: 'SectionTableRow'
});

defineProps<ISectionTableRow>();
</script>

<style scoped>
.section-table-row__td {
  text-align: center;
  padding: 15px 8px;
  color: var(--blue1);
  font-size: 16px;
  font-weight: 700;
}
</style>
