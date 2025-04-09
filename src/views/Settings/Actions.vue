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
            :options="optionsUser"
            is-show-mini-options
            is-posible-to-clear
            v-model="choosenUser"
            class="actions__select"
            @click="handleClickUserFilter"
          />

          <YButton
            :disabled="isDefaultValue"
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
            v-model="choosenCategory"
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
        :open-modal="isShowUserChose"
        :get_one="false"
        :users-list="choosenIdUser"
        @unmount="handleChooseUser"
        @close="handleCloseChooseUserModal"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import ModalUsersList from '@/components/Users/ModalListUser';
import BasePage from '@/components/BasePage/BasePage';
import useCalendar from '@/extensions/use-calendar';
import { TChooseActionEntityTypes } from '@/components/Actions/interfaces/interfaces';
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  toRaw,
  useTemplateRef,
  watch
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
const choosenCategory = ref<TChooseActionEntityTypes>('all');
const optionsUser = ref<OptionsObject[]>([]);
const choosenUser = ref<string[]>([]);
const isShowUserChose = ref<boolean>(false);
const isDefaultValue = ref<boolean>(true);
const choosenIdUser = computed(() => choosenUser.value.map(id => Number(id)));

const categoriesRef =
  useTemplateRef<InstanceType<typeof CategoriesFilters>>('categoriesRef');
const tableRef =
  useTemplateRef<InstanceType<typeof TableActionNew>>('tableRef');

watch(choosenCategory, () => {
  isDefaultValue.value = choosenCategory.value === 'all';
  changeFilters();
});

watch(
  range,
  newValue => {
    isDefaultValue.value = isEqual(toRaw(newValue), defaultDate);

    changeFilters();
  },
  {
    deep: true
  }
);

watch(choosenUser, () => {
  isDefaultValue.value = choosenUser.value.length === 0;
  changeFilters();
});

const changeFilters = async (): Promise<void> => {
  loader.value = true;
  clearActions();
  const type = choosenCategory.value === 'all' ? null : choosenCategory.value;
  const usersIds = choosenUser.value.length
    ? choosenUser.value.map(id => Number(id))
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

const handleChooseUser = (value: TCroppedUser[]): void => {
  optionsUser.value = value.map(user => ({
    key: String(user.id),
    value: user.login
  }));

  choosenUser.value = value.map(user => String(user.id));
};

const handleClickUserFilter = (): void => {
  isShowUserChose.value = true;
};

const handleCloseChooseUserModal = (): void => {
  isShowUserChose.value = false;
};

const formatedCallPagination = async (event: Event): Promise<void> => {
  const type = choosenCategory.value === 'all' ? null : choosenCategory.value;
  const usersIds = choosenUser.value.length
    ? choosenUser.value.map(id => Number(id))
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

  choosenUser.value = [];
  choosenCategory.value = 'all';
  isDefaultValue.value = true;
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
  loader.value = true;
  clearActions();
  await fetchActions({
    type_object: null
  });

  setHeight();

  window.addEventListener('resize', setHeight);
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
</style>
