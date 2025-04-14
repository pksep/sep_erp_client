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
            title="Сотрудник:"
            default-option="Не выбран"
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
            ref="tableRef"
            class="actions__table"
            @unmount-scroll="formatedCallPagination"
          />
        </div>
      </div>

      <Loader data-testid="Actions-Component-Loader" v-if="loader" />

      <ModalUsersList
        :open-modal="state.isShowUserChose"
        :get_one="false"
        :users-list="state.choosenIdUser"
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
  ComputedRef,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  toRaw,
  useTemplateRef,
  watchEffect
} from 'vue';
import useActionTable from '@/extensions/actions/use-action-table';
import { TCroppedUser } from '@/stores/interfaces/users';
import { IRangeForDatePicker, OptionsObject } from 'sep-yui';
import { isEqual } from 'lodash';
import getUTCDate from '@/utils/date/get-utc-date';
import changeStyleProperties from '@/utils/changeStyleProperties';
import CategoriesFilters from '@/components/Actions/CategoriesFilters.vue';
import TableActionNew from '@/components/Actions/TableActionNew.vue';

const defaultDate: IRangeForDatePicker = {
  start: new Date(2021, 0, 1),
  end: new Date()
};
const { range, handleChange } = useCalendar({
  defaultRange: defaultDate
});
const loader = ref<boolean>(false);
const { clearActions, fetchActions, callPagination, page, getActions } =
  useActionTable({
    loader,
    dateRange: range.value
  });
const state = reactive<{
  choosenCategory: TChooseActionEntityTypes;
  optionsUser: OptionsObject[];
  choosenUser: string[];
  isShowUserChose: boolean;
  isDefaultValue: boolean;
  choosenIdUser: ComputedRef<number[]>;
  page: ComputedRef<number>;
}>({
  choosenCategory: 'all',
  choosenIdUser: computed(() => state.choosenUser.map(id => Number(id))),
  choosenUser: [],
  isDefaultValue: true,
  isShowUserChose: false,
  optionsUser: [],
  page: computed(() => page.value)
});

const categoriesRef =
  useTemplateRef<InstanceType<typeof CategoriesFilters>>('categoriesRef');
const tableRef =
  useTemplateRef<InstanceType<typeof TableActionNew>>('tableRef');

const changeFilters = async (): Promise<void> => {
  loader.value = true;
  clearActions();
  const type = state.choosenCategory === 'all' ? null : state.choosenCategory;
  const usersIds = state.choosenUser.length
    ? state.choosenUser.map(id => Number(id))
    : undefined;

  const requestRange: IRangeForDatePicker = {
    start: range.value.start
      ? getUTCDate(range.value.start)
      : new Date(2000, 0, 1),
    end: range.value.end ? getUTCDate(range.value.end) : new Date()
  };

  await fetchActions({
    type_object: type,
    responsible_id: usersIds,
    rangeDate: requestRange
  });

  loader.value = false;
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

watchEffect(() => {
  let isDefault = true;
  if (isDefault) isDefault = state.choosenCategory === 'all';
  if (isDefault) isDefault = isEqual(toRaw(range.value), defaultDate);
  if (isDefault) isDefault = state.choosenUser.length === 0;
  state.isDefaultValue = isDefault;
  changeFilters();
});

const formatedCallPagination = async (event: Event): Promise<void> => {
  const type = state.choosenCategory === 'all' ? null : state.choosenCategory;
  const usersIds = state.choosenUser.length
    ? state.choosenUser.map(id => Number(id))
    : undefined;

  await callPagination(event, {
    type_object: type,
    offset: page.value,
    responsible_id: usersIds,
    rangeDate: range.value
  });
};

const resetFilters = (): void => {
  range.value = defaultDate;

  state.choosenUser = [];
  state.choosenCategory = 'all';
  state.isDefaultValue = true;
};

const setHeight = (): void => {
  if (categoriesRef.value && tableRef.value) {
    const height = window.innerHeight;

    const heightCategories: number = height - 239;
    let heightTable: number = height - 311 - 66;
    heightTable = heightTable < 400 ? 400 : heightTable;

    changeStyleProperties(
      {
        '--categories-height': `${heightCategories}px`
      },
      categoriesRef.value.$el
    );

    changeStyleProperties(
      {
        '--table-body-max-height': `${heightTable}px`
      },
      tableRef.value.$el
    );
  }
};

onMounted(async () => {
  setHeight();

  window.addEventListener('resize', setHeight);
  loader.value = true;
  clearActions();
  await fetchActions({
    type_object: null
  });

  loader.value = false;
});

onUnmounted(() => {
  window.removeEventListener('resize', setHeight);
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
  --table-body-max-height: 50vh;
}

.actions__row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.actions__categories {
  min-height: 496px;
  max-height: var(--categories-height, 70vh);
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

.actions :deep(.modal-list-user .user-table-list .table-yui-kit__th) {
  color: #1d2433;
}
</style>
