<template>
  <YTable class="user-table-list-new">
    <template #head>
      <YHeadTableRow class="user-table-list-new__head-row">
        <YTableTh class="user-table-list-new__th">
          {{ $t('staff.table.headers.tabel') }}
        </YTableTh>
        <YTableTh class="user-table-list-new__th">
          {{ $t('staff.table.headers.jobTitle') }}
        </YTableTh>
        <YTableTh class="user-table-list-new__th">
          {{ $t('staff.table.headers.remote') }}
        </YTableTh>
        <YTableTh class="user-table-list-new__th">
          {{ $t('staff.table.headers.fullName') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch class="user-table-list-new__search" />
    </template>

    <template #body>
      <YTableRow class="user-table-list-new__row">
        <YTableTd class="user-table-list-new__td"></YTableTd>
        <YTableTd class="user-table-list-new__td"></YTableTd>
        <YTableTd class="user-table-list-new__td"></YTableTd>
        <YTableTd class="user-table-list-new__td"></YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { IUserTableListNewProps } from '@/components/Users/interfaces/interfaces';

defineOptions({
  name: 'UserTableListNew'
});

withDefaults(defineProps<IUserTableListNewProps>(), {
  isLight: true,
  ids: () => [],
  dataTestid: 'UserTableList'
});
</script>

<style scoped></style>
