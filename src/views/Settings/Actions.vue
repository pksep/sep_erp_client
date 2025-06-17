<template>
  <BasePage class="actions">
    <template #title>Действия пользователей</template>

    <template #default>
      <div class="actions__content">
        <div class="actions__filters">
          <YCalendar
            class="actions__calendar"
            is-range
            :range
            @change="handleChange"
          />

          <YBaseFilter
            title="Сотрудники:"
            default-option="Все"
            :options="state.optionsUser"
            is-show-mini-options
            is-posible-to-clear
            v-model="state.choosenUser"
            class="actions__select"
            @click="unmountClickUserFilter"
          />

          <YButton
            :disabled="state.isDefaultValue"
            class="actions__button"
            size="small"
            @click="resetFilters"
          >
            Сбросить
          </YButton>
        </div>

        <div class="actions__row">
          <CategoriesFilters
            ref="categoriesRef"
            class="actions__categories"
            v-model="state.choosenCategory"
          />

          <TableActionNew
            :actions="getActions"
            class="actions__table"
            @unmount-scroll="formatedCallPagination"
          />
        </div>
      </div>

      <Loader data-testid="Actions-Component-Loader" v-if="state.loader" />

      <ModalUsersList
        :open-modal="state.isShowUserChose"
        :get_one="false"
        :users-list="choosenIdUser"
        @unmount="unmountChooseUser"
        @close="unmountCloseChooseUserModal"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useCalendar from '@/extensions/use-calendar';
import { TChooseActionEntityTypes } from '@/components/Actions/interfaces/interfaces';
import {
  computed,
  onMounted,
  reactive,
  toRaw,
  useTemplateRef,
  watch
} from 'vue';
import useActionTable from '@/extensions/actions/use-action-table';
import { TCroppedUser } from '@/stores/interfaces/users';
import { IRangeForDatePicker, OptionsObject } from 'sep-yui';
import { isEqual } from 'lodash';
import { getUTCDate } from '@/utils/date/get-utc-date';
import CategoriesFilters from '@/components/Actions/CategoriesFilters.vue';
import TableActionNew from '@/components/Actions/TableActionNew.vue';
import { getDefaultDate } from '@/utils';

const defaultDate: IRangeForDatePicker = getDefaultDate();

const startNowDate: Date = new Date(new Date().setHours(0, 0, 0, 0));

const { range, handleChange } = useCalendar({
  defaultRange: {
    start: startNowDate,
    end: defaultDate.end
  }
});

const choosenIdUser = computed(() => state.choosenUser.map(id => Number(id)));

const state = reactive<{
  choosenCategory: TChooseActionEntityTypes;
  optionsUser: OptionsObject[];
  choosenUser: string[];
  isShowUserChose: boolean;
  isDefaultValue: boolean;
  loader: boolean;
}>({
  choosenCategory: 'all',
  choosenUser: [],
  isDefaultValue: true,
  isShowUserChose: false,
  optionsUser: [],
  loader: false
});

const { clearActions, fetchActions, callPagination, getActions } =
  useActionTable({
    loader: state.loader,
    dateRange: range.value
  });

const categoriesRef =
  useTemplateRef<InstanceType<typeof CategoriesFilters>>('categoriesRef');

const changeFilters = async (): Promise<void> => {
  state.loader = true;
  clearActions();
  const type = state.choosenCategory === 'all' ? null : state.choosenCategory;
  const usersIds = state.choosenUser.length
    ? state.choosenUser.map(id => Number(id))
    : undefined;

  if (!range.value?.start) {
    range.value.start = new Date(0);
  }
  if (!range.value?.end) {
    range.value.end = new Date(8.64e15);
  }

  const requestRange: IRangeForDatePicker = {
    start: getUTCDate(range.value.start),
    end: range.value.end
  };

  await fetchActions({
    type_object: type,
    responsible_id: usersIds,
    rangeDate: requestRange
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
    if (isDefault) isDefault = state.choosenCategory === 'all';
    if (isDefault)
      isDefault = isEqual(toRaw(range.value), {
        start: startNowDate,
        end: defaultDate.end
      });
    if (isDefault) isDefault = state.choosenUser.length === 0;
    state.isDefaultValue = isDefault;
    changeFilters();
  }
);

const formatedCallPagination = (event: Event): void => {
  const type = state.choosenCategory === 'all' ? null : state.choosenCategory;
  const usersIds = state.choosenUser.length
    ? state.choosenUser.map(id => Number(id))
    : undefined;

  callPagination(event, {
    type_object: type,
    responsible_id: usersIds,
    rangeDate: range.value
  });
};

const resetFilters = (): void => {
  range.value = {
    start: startNowDate,
    end: defaultDate.end
  };

  state.choosenUser = [];
  state.choosenCategory = 'all';
  state.isDefaultValue = true;
};

onMounted(async () => {
  state.loader = true;
  clearActions();
  await fetchActions({
    type_object: null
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
  --table-action-height: calc(100vh - 246px);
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
  --filter-padding: 11px 10px;
  width: auto;
}

.actions .actions__select :deep(.filter__options) {
  display: none;
}

.actions__button {
  padding: 10.5px 13px;
}

.actions :deep(.modal-list-user .user-table-list) {
  color: #1d2433;
}
</style>
