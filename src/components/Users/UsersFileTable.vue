<template>
  <YTable class="users-file-table">
    <template #head>
      <YHeadTableRow class="users-file-table__head-row">
        <YTableTh class="users-file-table__th">№</YTableTh>

        <YTableTh class="users-file-table__th">Файлы</YTableTh>

        <YTableTh class="users-file-table__th">
          <YCheckbox class="users-file-table__checkbox" />
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(file, idx) in files"
        :key="file.id"
        class="users-file-table__row"
      >
        <YTableTd class="users-file-table__td">{{ idx + 1 }}</YTableTd>

        <YTableTd class="users-file-table__td">{{ file.name }}</YTableTd>

        <YTableTd class="users-file-table__td">
          <Ycheckbox v-model="file.choose" class="users-file-table__checkbox" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IUsersFileTableProps,
  IUsersFileWithChoose
} from '@/components/Users/interfaces/interfaces';
import { ref } from 'vue';

defineOptions({
  name: 'UsersFileTable'
});

const props = defineProps<IUsersFileTableProps>();

const files = ref<IUsersFileWithChoose[]>([]);
</script>

<style scoped></style>
