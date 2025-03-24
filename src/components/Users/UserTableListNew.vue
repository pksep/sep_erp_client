<template>
  <YTable
    class="user-table-list-new"
    :class="$attrs.class"
    @unmount-scroll="handleScroll"
    @unmount-intersection="handleIntersection"
    is-show-vertical-scroll
  >
    <template #head>
      <YHeadTableRow class="user-table-list-new__head-row">
        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.tabel') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.jobTitle') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.remote') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.fullName') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch v-model="searchStr" class="user-table-list-new__search" />
    </template>

    <template #body>
      <YTableRow
        v-for="user in users"
        :key="user.id"
        class="user-table-list-new__row"
        :class="{ 'user-table-list-new__row_active': user.id === selectId }"
        @click="chooseUser(user.id)"
      >
        <YTableTd class="user-table-list-new__td" user-table-list-new__cell>
          {{ user.tabel }}
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          {{ user.role.name }}
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          {{ user.remote_work ? 'Да' : 'Нет' }}
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          {{ user.initial }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IUserTableListEmit,
  IUserTableListNewProps
} from '@/components/Users/interfaces/interfaces';
import { ref, watch } from 'vue';

defineOptions({
  name: 'UserTableListNew'
});

const props = withDefaults(defineProps<IUserTableListNewProps>(), {
  isLight: false,
  dataTestid: 'UserTableList'
});

const emit = defineEmits<IUserTableListEmit>();
const searchStr = ref<string>(props.searchStr);
const selectId = ref<number | null>(null);
watch(searchStr, newValue => {
  emit('unmount-search', newValue);
});

const handleScroll = (e: Event): void => {
  emit('unmount-scroll', e);
};

const handleIntersection = (): void => {
  emit('unmount-intersaction');
};

const chooseUser = (id: number): void => {
  if (selectId.value === id) {
    selectId.value = null;
    emit('unmount-choose', null);
    return;
  }

  selectId.value = id;
  emit('unmount-choose', id);
};
</script>

<style scoped>
.user-table-list-new {
}
.user-table-list-new__head-row {
}

.user-table-list-new .user-table-list-new__th {
  line-height: 100%;
}

.user-table-list-new__cell:first-child {
  min-width: 112px;
  width: 14.893617021%;
}

.user-table-list-new__cell:nth-child(2) {
  min-width: 190px;
  width: 25.265957447%;
}

.user-table-list-new__cell:nth-child(3) {
  min-width: 190px;
  width: 25.265957447%;
}

.user-table-list-new__cell:nth-child(4) {
  min-width: 260px;
  width: 34.574468085%;
}

.user-table-list-new__search {
}

.user-table-list-new__row {
  cursor: pointer;
}

.user-table-list-new__row:hover,
.user-table-list-new__row_active {
  background-color: var(--blue11);
}

.user-table-list-new__td {
}
</style>
