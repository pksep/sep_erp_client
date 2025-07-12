<template>
  <AssemblyTemplate
    :type="AssemblyTableTypeEnum.assemblySclad"
    data-testid="AssemblySclad"
  />
</template>

<script setup lang="ts">
import AssemblyTemplate from '@/views/Assembly/AssemblyTemplate.vue';
import { AssemblyTableTypeEnum } from '@/views/Assembly/interfaces/interfaces';
</script>

<style scoped>
:deep(.assembly-table) {
  & th.assembly__table-orderedByPz {
    width: 100px;
  }
  & th.assembly__table-orderDemand {
    width: 90px;
    word-break: break-all;
    overflow: hidden;
    line-height: 100%;
    & :deep(.tooltip-yui-kit) {
      display: block;
      hyphens: auto;
      text-wrap: balance;
    }
  }
  & th.assembly__table-deficit {
    width: 95px;
  }
  & th.assembly__table-countOfSclad {
    width: 100px;
  }
}
</style>
