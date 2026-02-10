<template>
  <BasePage class="actions">
    <template #title>Действия пользователей</template>

    <template #default>
      <div class="actions__content">
        <div class="actions__filters">
          <YCalendar
            class="actions__calendar"
            is-range
            last-date
            :range
            @change="handleChange"
          />

          <YBaseFilter
            v-model="state.choosenUser"
            class="actions__select actions__select_user"
            default-option="Все"
            title="Сотрудники:"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :options="state.optionsUser"
            @click="unmountClickUserFilter"
          />

          <FilterActionType
            v-model="state.choosenCategory"
            class="actions__select actions__select_type"
          />

          <YButton
            class="actions__button"
            size="small"
            :disabled="state.isDefaultValue"
            @click="resetFilters"
          >
            Сбросить
          </YButton>
        </div>

        <div class="actions__row">
          <TableAction
            class="actions__table"
            :actions="stataActions.actions"
            @unmount-scroll="formatedCallPagination"
          />
        </div>
      </div>

      <Loader v-if="state.loader" data-testid="Actions-Component-Loader" />

      <ModalUsersList
        :get_one="false"
        :open-modal="state.isShowUserChose"
        :users-list="choosenIdUser"
        @close="unmountCloseChooseUserModal"
        @unmount="unmountChooseUser"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useCalendar from '@/extensions/use-calendar';
import { computed, onMounted, reactive, watch } from 'vue';
import useActionTable from '@/extensions/actions/use-action-table';
import TableAction from '@/components/Actions/TableAction.vue';
import type { TCroppedUser } from '@/stores/interfaces/users';
import type { OptionsObject } from '@pksep/yui';
import { areDatesEqual } from '@/utils';
import FilterActionType from '@/UI/Filters/FilterActionType.vue';
import { ActionEntityTypes } from '@pksep/zod-shared';

const { range, handleChange } = useCalendar({
  defaultRange: {
    start: new Date(),
    end: new Date()
  }
});

const choosenIdUser = computed(() => state.choosenUser.map(id => Number(id)));

const state = reactive<{
  choosenCategory: ActionEntityTypes;
  optionsUser: OptionsObject[];
  choosenUser: string[];
  isShowUserChose: boolean;
  isDefaultValue: boolean;
  loader: boolean;
}>({
  choosenCategory: null,
  choosenUser: [],
  isDefaultValue: true,
  isShowUserChose: false,
  optionsUser: [],
  loader: false
});

const {
  clearActions,
  fetchActions,
  callPagination,
  state: stataActions
} = useActionTable({
  loader: state.loader
});

const changeFilters = async (): Promise<void> => {
  state.loader = true;
  clearActions();
  const type =
    (state.choosenCategory as string) === '' ? null : state.choosenCategory;
  const usersIds = state.choosenUser.length
    ? state.choosenUser.map(id => Number(id))
    : undefined;

  await fetchActions({
    typeObject: type,
    responsibleId: usersIds,
    rangeDate: range.value
  });

  state.loader = false;
};

const unmountChooseUser = (value: TCroppedUser[]): void => {
  state.optionsUser = value.map(user => ({
    key: String(user.id),
    value: user.login
  }));

  state.choosenUser = value.map(user => String(user.id));
};

const unmountClickUserFilter = (): void => {
  state.isShowUserChose = true;
};

const unmountCloseChooseUserModal = (): void => {
  state.isShowUserChose = false;
};

watch(
  [
    () => state.choosenUser,
    () => state.choosenCategory,
    () => range.value.start,
    () => range.value.end
  ],
  () => {
    let isDefault = true;
    if (isDefault)
      isDefault =
        (state.choosenCategory as string) === '' ||
        state.choosenCategory === null;

    if (isDefault)
      isDefault =
        areDatesEqual(new Date(), range.value.start) &&
        areDatesEqual(new Date(), range.value.end);

    if (isDefault) isDefault = state.choosenUser.length === 0;
    state.isDefaultValue = isDefault;
    changeFilters();
  }
);

const formatedCallPagination = (event: Event): void => {
  const type =
    (state.choosenCategory as string) === '' ? null : state.choosenCategory;
  const usersIds = state.choosenUser.length
    ? state.choosenUser.map(id => Number(id))
    : undefined;

  callPagination(event, {
    typeObject: type,
    responsibleId: usersIds,
    rangeDate: range.value
  });
};

const resetFilters = (): void => {
  range.value = {
    start: new Date(),
    end: new Date()
  };

  state.choosenUser = [];
  state.choosenCategory = null;
  state.isDefaultValue = true;
};

onMounted(async () => {
  state.loader = true;
  clearActions();
  await fetchActions({
    typeObject: null,
    rangeDate: range.value
  });

  state.loader = false;
});
</script>
<style scoped>
.actions {
  --base-page-font-size: 16px;
}

.actions__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.actions__filters {
  display: flex;
  gap: 10px;
}

.actions__table {
  --table-action-height: calc(100vh - 250px);
}

.actions__row {
  display: flex;
  gap: 10px;
}

.actions__categories {
  min-height: 395px;
  height: 100%;
  max-height: calc(100vh - 217px);
  width: 236px;
  flex-shrink: 0;
}

.actions__calendar :deep(.button-yui-kit) {
  padding: 0;
  min-height: auto;
}

.actions .actions__select {
  width: auto;
}

.actions__select_type {
}

.actions .actions__select_user :deep(.filter__options) {
  display: none;
}

.actions__button {
  padding: 10.5px 13px;
}

.actions :deep(.modal-list-user .user-table-list) {
  color: #1d2433;
}
</style>
