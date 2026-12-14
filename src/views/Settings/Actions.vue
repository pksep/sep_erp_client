<template>
  <BasePage
    class="actions"
    data-tour-id="Actions-Main"
    @unmount-support="startThisTour"
  >
    <template #title>История изменений</template>

    <template #default>
      <div class="actions__content">
        <div class="actions__filters">
          <YCalendar
            class="actions__calendar"
            data-tour-id="Actions-Calendar"
            is-range
            last-date
            :range
            @change="handleChange"
          />

          <YBaseFilter
            v-model="state.choosenUser"
            class="actions__select actions__select_user"
            data-tour-id="Actions-Filter-Sotrudniki-1"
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
            :additional-categories="catalogActionTypes"
            class="actions__select actions__select_type"
            data-tour-id="Actions-Filter-Filtr2-2"
          />

          <YButton
            class="actions__button"
            data-tour-id="Actions-Button-Sbrosit-1"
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
            :is-error-fetch="stataActions.isErrorFetch"
            :is-loading="stataActions.isLoading"
            :is-paginating="stataActions.isPaginating"
            @unmount-refresh="unmountRefresh"
            @unmount-scroll="formatedCallPagination"
          >
            <template v-if="searchPlaceholder" #search>
              <YSearch
                v-model="searchInput"
                class="actions__search"
                data-testid="Actions-Search"
                data-tour-id="Actions-Search"
                show-history
                :placeholder="searchPlaceholder"
                aria-label="Поиск по объекту действия"
                @enter="applySearch"
              />
            </template>
          </TableAction>
        </div>
      </div>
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
import { useTour } from '@/extensions/use-tour';
import { actionsTour } from './actions.tour';
import BasePage from '@/components/BasePage/BasePage.vue';
import useCalendar from '@/extensions/use-calendar';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onBeforeUnmount,
  ref,
  reactive,
  watch
} from 'vue';
import useActionTable from '@/extensions/actions/use-action-table';
import TableAction from '@/components/Actions/TableAction.vue';
import type { TCroppedUser } from '@/stores/interfaces/users';
import type { OptionsObject } from '@pksep/yui';
import { areDatesEqual, showMessage } from '@/utils';
import FilterActionType from '@/UI/Filters/FilterActionType.vue';
import { ModelUser } from '@pksep/zod-shared';
import {
  actionSearchPlaceholders,
  catalogActionTypes
} from '@/extensions/actions/action-search';
import type {
  ActionHistoryType,
  ActionsHistoryQuery
} from '@/extensions/actions/interface';
import useFilters from '@/extensions/filters/use-filter';
import { IRangeForDatePicker } from '@/utils/interface';
import useUsers from '@/api/users';
import { isClientError } from '@pksep/reqi';

const ModalUsersList = defineAsyncComponent(
  () => import('@/components/Users/ModalListUser.vue')
);

const { setQueries } = useFilters();
const { fetchGetUserById } = useUsers();

const props = defineProps<{
  startDate: string | null | undefined;
  endDate: string | null | undefined;
  responsibleUserIds?: string | string[] | null | undefined;
  typeEntity?: ActionHistoryType | null;
  search?: string;
}>();

const defaultRange: IRangeForDatePicker = {
  start: props.startDate
    ? new Date(props.startDate)
    : props.startDate === null
      ? null
      : new Date(),
  end: props.endDate
    ? new Date(props.endDate)
    : props.endDate === null
      ? null
      : new Date()
};

const { range, handleChange } = useCalendar({
  defaultRange
});

const choosenIdUser = computed(() => state.choosenUser.map(id => Number(id)));

const state = reactive<{
  choosenCategory: ActionHistoryType | null;
  optionsUser: OptionsObject[];
  choosenUser: string[];
  isShowUserChose: boolean;
  isDefaultValue: boolean;
}>({
  choosenCategory: props.typeEntity || null,
  choosenUser: props.responsibleUserIds
    ? Array.isArray(props.responsibleUserIds)
      ? props.responsibleUserIds
      : [props.responsibleUserIds]
    : [],
  isDefaultValue: true,
  isShowUserChose: false,
  optionsUser: []
});

const {
  clearActions,
  fetchActionsWithSkeleton,
  retryLastFetch,
  callPagination,
  state: stataActions
} = useActionTable(true);

const searchInput = ref(props.search?.slice(0, 200) ?? '');
const appliedSearch = ref(searchInput.value.trim());

const searchPlaceholder = computed<string | undefined>(() =>
  state.choosenCategory
    ? actionSearchPlaceholders[state.choosenCategory]
    : 'Название, обозначение или номер'
);

/** Применяет запрос по Enter или из истории. Крестик передаёт пустую строку. */
const applySearch = (value: string): void => {
  appliedSearch.value = value.trim().slice(0, 200);
};

onBeforeUnmount(clearActions);

/** Собирает одинаковые параметры для первой и следующих страниц. */
const getFilters = (): ActionsHistoryQuery => {
  const type = state.choosenCategory || null;
  const usersIds = state.choosenUser.length
    ? state.choosenUser.map(id => Number(id))
    : undefined;

  return {
    typeObject: type,
    relativeActionType: null,
    responsibleId: usersIds,
    rangeDate: range.value,
    entitySearch: searchPlaceholder.value
      ? appliedSearch.value || undefined
      : undefined
  };
};

/**
 * Повторно загружает историю действий с активными фильтрами после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Повторяем точный запрос с сохраненными страницей и фильтрами.
  await retryLastFetch();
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
    () => range.value.end,
    appliedSearch
  ],
  () => {
    if (!searchPlaceholder.value) {
      // Для исключённых типов остаётся обычный просмотр журнала.
      searchInput.value = '';
      appliedSearch.value = '';
    }

    checkDefaultFilters();
    void fetchActionsWithSkeleton(getFilters());

    setPath();
  }
);

const checkDefaultFilters = (): void => {
  let isDefault = true;
  if (isDefault)
    isDefault =
      (state.choosenCategory as string) === '' ||
      state.choosenCategory === null;

  if (isDefault)
    isDefault =
      areDatesEqual(new Date(), range.value.start) &&
      areDatesEqual(new Date(), range.value.end);

  if (isDefault)
    isDefault = state.choosenUser.length === 0 && !appliedSearch.value;
  state.isDefaultValue = isDefault;
};

/** Догружает следующую страницу с теми же фильтрами и строкой поиска. */
const formatedCallPagination = (event: Event): void => {
  void callPagination(event, getFilters());
};

const setPath = (): void => {
  setQueries({
    startDate: range.value?.start ? range.value?.start.toString() : null,
    endDate: range.value?.end ? range.value?.end.toString() : null,
    typeEntity: state.choosenCategory,
    search: getFilters().entitySearch,
    responsibleUserIds: state.choosenUser
  });
};

const resetFilters = (): void => {
  range.value = {
    start: new Date(),
    end: new Date()
  };

  state.choosenUser = [];
  state.choosenCategory = null;
  searchInput.value = '';
  appliedSearch.value = '';
  state.isDefaultValue = true;
};

/**
 * Подгружает пользователей из state и устанавливает для них options в фильтр
 */
const setInitialUserOptions = async (): Promise<void> => {
  try {
    if (!state.choosenUser.length) return;
    const users: ModelUser[] = [];

    const promises = [];
    for (const idString of state.choosenUser) {
      promises.push(
        (async () => {
          const user = await fetchGetUserById({
            id: +idString,
            attributes: ['login', 'initial', 'id'],
            includes: []
          });

          if (user) users.push(user);
        })()
      );
    }

    await Promise.all(promises);

    state.optionsUser = users.map(user => ({
      key: String(user.id),
      value: user.login
    }));
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

onMounted(async () => {
  clearActions();

  if (!searchPlaceholder.value) {
    searchInput.value = '';
    appliedSearch.value = '';
  }

  await Promise.all([
    fetchActionsWithSkeleton(getFilters()),
    setInitialUserOptions()
  ]);

  checkDefaultFilters();
});

const { startThisTour } = useTour('actions-tour', actionsTour);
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
  flex-wrap: wrap;
  gap: 10px;
}

.actions__search {
  max-width: 580px;
}

.actions__table {
  --table-action-height: calc(100vh - 260px);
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

.actions .actions__select_user :deep(.filter__options) {
  display: none;
}

.actions__button {
  padding: 10.5px 13px;
}
</style>
