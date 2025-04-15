<template>
  <YTable
    class="user-table-list-new"
    :class="$attrs.class"
    @unmount-scroll="unmountsScroll"
    @unmount-intersection="unmountsIntersection"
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
          {{ $t('staff.table.headers.fullName') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchStr"
        class="user-table-list-new__search"
        placeholder="Поиск по табельному номеру или ФИО"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="user in users"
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
  </YTable>
</template>

<script setup lang="ts">
import {
  IUserTableListEmit,
  IUserTableListNewProps
} from '@/components/Users/interfaces/interfaces';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'UserTableListNew'
});

const props = withDefaults(defineProps<IUserTableListNewProps>(), {
  isLight: false,
  dataTestid: 'UserTableList'
});

const emit = defineEmits<IUserTableListEmit>();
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

const unmountsIntersection = (): void => {
  emit('unmount-intersaction');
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

watch(
  () => state.searchStr,
  newValue => {
    emit('unmount-search', newValue);
  }
);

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
</script>

<style scoped>
.user-table-list-new .user-table-list-new__th {
  line-height: 100%;
  word-wrap: break-word;
  --th-horizontal-padding: 2px;
}

.user-table-list-new__cell:first-child {
  /* min-width: 112px; */
  width: 19.858156028%;
}

.user-table-list-new__cell:nth-child(2) {
  /* min-width: 190px; */
  width: 33.687943262%;
}

.user-table-list-new__cell:nth-child(3) {
  /* min-width: 260px; */
  width: 46.453900709%;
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
