<template>
  <YTable class="users-file-table">
    <template #head>
      <YHeadTableRow class="users-file-table__head-row">
        <YTableTh class="users-file-table__th users-file-table__cell">
          <div class="users-file-table__cell-wrapper">№</div>
        </YTableTh>

        <YTableTh class="users-file-table__th users-file-table__cell">
          <div class="users-file-table__cell-wrapper">Файлы</div>
        </YTableTh>

        <YTableTh class="users-file-table__th users-file-table__cell">
          <div class="users-file-table__cell-wrapper">
            <YCheckbox
              v-model="totalChoose"
              size="small"
              class="users-file-table__checkbox"
              @change="handleTotalChange"
            />
          </div>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(file, idx) in files"
        :key="file.id"
        class="users-file-table__row"
        @click="handleClickFileName(idx)"
      >
        <YTableTd class="users-file-table__td users-file-table__cell">
          <div class="users-file-table__cell-wrapper">
            {{ idx + 1 }}
          </div>
        </YTableTd>

        <YTableTd
          class="users-file-table__td users-file-table__td_name users-file-table__cell"
        >
          {{ file.name }}
        </YTableTd>

        <YTableTd class="users-file-table__td users-file-table__cell">
          <div class="users-file-table__cell-wrapper">
            <YCheckbox
              v-model="file.choose"
              size="small"
              class="users-file-table__checkbox"
              @change="status => handleChange(status, file)"
              @click.stop
            />
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IUsersFileTableEmit,
  IUsersFileTableProps,
  IUsersFileWithChoose
} from '@/components/Users/interfaces/interfaces';
import { computed, ref, watchEffect } from 'vue';

defineOptions({
  name: 'UsersFileTable'
});

const props = defineProps<IUsersFileTableProps>();
const emit = defineEmits<IUsersFileTableEmit>();

const files = ref<IUsersFileWithChoose[]>([]);
const choosenFileIds = computed(() =>
  files.value.filter(file => file.choose).map(file => file.id)
);
const totalChoose = ref<boolean>(false);

watchEffect(() => {
  files.value = props.files.map(file => ({
    choose: false,
    ...file
  }));
});

const handleChange = (status: boolean, file: IUsersFileWithChoose): void => {
  file.choose = status;

  let allStatus: boolean = true;
  files.value.forEach(file => {
    if (allStatus) allStatus = file.choose;
  });

  totalChoose.value = allStatus;

  emit('unmount-change', choosenFileIds.value);
};

const handleTotalChange = (status: boolean): void => {
  files.value.forEach(file => (file.choose = status));
  emit('unmount-change', choosenFileIds.value);
};

const handleClickFileName = (id: number): void => {
  emit('unmount-click-name', id);
};
</script>

<style scoped>
:deep(.table__body) {
  max-height: 215px;
}
.users-file-table__head-row {
  display: table;
  width: 100%;
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 0px;

  background-color: var(--blue9);
}

.users-file-table__th {
  line-height: 100%;
}
.users-file-table__row {
  min-height: 40px;
}

.users-file-table__cell:first-child {
  min-width: 68px;
  width: 14.020618557%;
}

.users-file-table__cell:nth-child(2) {
  min-width: 200px;
  width: 75.257731959%;
}

.users-file-table__cell:nth-child(3) {
  min-width: 52px;
  width: 10.721649485%;
}

.users-file-table__th:first-child {
  min-width: 67px;
  width: 13.920618557%;
}

.users-file-table__th:last-child {
  min-width: 50px;
  width: 10.221649485%;
}

@media (min-width: 1921px) {
  .users-file-table__th:last-child {
    min-width: 50px;
    width: 10.621649485%;
  }
}

.users-file-table__row {
  transition: all 0.2s ease;
}
.users-file-table__row:hover {
  background-color: var(--blue11);
  cursor: pointer;
}

.users-file-table__cell-wrapper {
  display: flex;
  justify-content: center;
}

.users-file-table__td {
  --td-vertical-padding: 8px;
}

.users-file-table__td:nth-last-child(2) {
  color: var(--blue1);
}
</style>
