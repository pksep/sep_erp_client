<template>
  <YTable
    class="user-table-list-new"
    is-show-vertical-scroll
    :class="$attrs.class"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountsScroll"
  >
    <template #head>
      <YHeadTableRow class="user-table-list-new__head-row">
        <YTableTh
          class="user-table-list-new__th user-table-list-new__cell"
          data-tour-id="UserTableListNew-Column-StaffTableHeadersTabel-1"
        >
          {{ $t('staff.table.headers.tabel') }}
        </YTableTh>

        <YTableTh
          class="user-table-list-new__th user-table-list-new__cell"
          data-tour-id="UserTableListNew-Column-StaffTableHeadersJobtitle-2"
        >
          {{ $t('staff.table.headers.jobTitle') }}
        </YTableTh>

        <YTableTh
          class="user-table-list-new__th user-table-list-new__cell"
          data-tour-id="UserTableListNew-Column-StaffTableHeadersFullname-3"
        >
          {{ $t('staff.table.headers.fullName') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchStr"
        class="user-table-list-new__search"
        placeholder="Поиск по табельному номеру или ФИО"
        show-history
        @enter="handleSearch"
        data-tour-id="UserTableListNew-Filter-PoiskPoTabelnomuNomeruIliFio-1"
      />
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="user-table-list-new__row"
          :data-testid="`${props.dataTestid}-SkeletonRow-${row}`"
        >
          <YTableTd
            v-for="column in USERS_TABLE_COLUMNS_COUNT"
            :key="column"
            class="user-table-list-new__td user-table-list-new__cell"
            :data-testid="`${props.dataTestid}-SkeletonRow-${row}-Cell-${column}`"
          >
            <YSkeleton class="user-table-list-new__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="user in props.users"
          :key="user.id"
          class="user-table-list-new__row"
          :class="{
            'user-table-list-new__row_active': user.id === state.selectId
          }"
          @click="unmountsChooseUser(user.id)"
        >
          <YTableTd class="user-table-list-new__td user-table-list-new__cell">
            {{ user.tabel }}
          </YTableTd>

          <YTableTd class="user-table-list-new__td user-table-list-new__cell">
            {{ user.role.name }}
          </YTableTd>

          <YTableTd class="user-table-list-new__td user-table-list-new__cell">
            {{ user.initial }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        v-if="props.isPaginating && !props.isLoading"
        class="user-table-list-new__row"
        :data-testid="`${props.dataTestid}-PaginationSkeletonRow`"
      >
        <YTableTd
          v-for="column in USERS_TABLE_COLUMNS_COUNT"
          :key="column"
          class="user-table-list-new__td user-table-list-new__cell"
          :data-testid="`${props.dataTestid}-PaginationSkeletonCell-${column}`"
        >
          <YSkeleton class="user-table-list-new__skeleton" />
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
import { reactive, watch, watchEffect } from 'vue';

defineOptions({
  name: 'UserTableListNew'
});

const props = withDefaults(defineProps<IUserTableListNewProps>(), {
  isLight: false,
  dataTestid: 'UserTableList',
  isErrorFetch: false,
  isLoading: false,
  isPaginating: false
});

const emit = defineEmits<IUserTableListEmit>();
const SKELETON_ROWS_COUNT = 25;
const USERS_TABLE_COLUMNS_COUNT = 3;
const state = reactive<{
  searchStr: string;
  selectId: number | null;
}>({
  searchStr: props.searchStr,
  selectId: null
});

const unmountsScroll = (e: Event): void => {
  emit('unmount-scroll', e);
};

/**
 * Запрашивает повторную загрузку сотрудников у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими поиском и фильтром роли.
  emit('unmount-refresh');
};

const unmountsChooseUser = (id: number): void => {
  if (state.selectId === id) {
    state.selectId = null;
    emit('unmount-choose', null);
    return;
  }

  state.selectId = id;
  emit('unmount-choose', id);
};

const handleSearch = (newValue: string) => {
  emit('unmount-search', newValue);
};

watch(
  () => props.selectId,
  () => {
    if (!props.selectId) {
      state.selectId = null;
    } else {
      state.selectId = props.selectId;
    }
  }
);

watchEffect(() => (state.searchStr = props.searchStr));
</script>

<style scoped>
.user-table-list-new .user-table-list-new__th {
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.user-table-list-new__cell:first-child {
  width: 80px;
}

.user-table-list-new__cell:nth-child(2) {
  width: 135px;
}

.user-table-list-new__cell:nth-child(3) {
  width: 186px;
}

.user-table-list-new__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.user-table-list-new__row {
  cursor: pointer;
}

.user-table-list-new__row_active {
  background-color: var(--table-surface-hover);
}

.user-table-list-new__td {
  height: 40px;
  hyphens: auto;
}

.user-table-list-new__skeleton {
  min-height: 1lh;
}
</style>
