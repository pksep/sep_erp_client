<template>
  <YTable
    ref="table"
    class="table-company"
    :is-error="state.isErrorFetch"
    @error-handler="unmountRefresh"
    @unmount-scroll="callPagination"
  >
    <template #colspan>
      <col style="width: 52px" />
      <col style="width: 162px" />
      <col style="min-width: 300px" />
      <col style="width: 280px" />
      <col style="width: 130px" />
    </template>

    <template #head>
      <YHeadTableRow>
        <YTableTh class="table-company__th">
          <div
            class="table-company__wrapper"
            data-tour-id="BaseCompany-Table-Check"
          >
            <YCheckbox
              size="small"
              :model-value="isCheckedAll()"
              @update:model-value="checked => checkCompaniesAll(checked)"
            />
          </div>
        </YTableTh>

        <YTableTh class="table-company__th" data-tour-id="BaseCompany-Table-INN"
          >ИНН</YTableTh
        >

        <YTableTh
          class="table-company__th"
          data-tour-id="BaseCompany-Table-Name"
          >Наименование</YTableTh
        >

        <YTableTh
          class="table-company__th"
          data-tour-id="BaseCompany-Table-Type"
          >Тип компании</YTableTh
        >

        <YTableTh
          class="table-company__th"
          data-tour-id="BaseCompany-Table-Date"
          >Дата создания</YTableTh
        >
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="table-company__search"
        data-tour-id="BaseCompany-Table-Search"
        show-history
        :placeholder="`Поиск по ИНН и наименованию`"
        @enter="keySearch"
      />
    </template>

    <template #body>
      <template v-if="state.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="table-company__tr"
          :data-testid="`TableCompany-Tbody-SkeletonRow${row}`"
        >
          <YTableTd
            v-for="column in COMPANY_TABLE_COLUMNS_COUNT"
            :key="column"
            class="table-company__td"
            :data-testid="`TableCompany-Tbody-SkeletonRow${row}-Cell${column}`"
          >
            <YSkeleton class="table-company__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="company in state.allCompanies"
          :key="company.id"
          class="table-company__tr"
          @click="checkCompany(company.id)"
        >
          <YTableTd class="table-company__td">
            <div class="table-company__wrapper">
              <YCheckbox
                class="table-company__checkbox"
                size="small"
                :model-value="isChecked(company.id)"
                @click.stop
                @update:model-value="checkCompany(company.id)"
              />
            </div>
          </YTableTd>

          <YTableTd class="table-company__td">
            {{ company.inn }}
          </YTableTd>

          <YTableTd
            class="table-company__td"
            @click.stop="openCompanyInfo(company.id)"
          >
            <span class="link">
              {{ company.name }}
            </span>

            <AlertTriangle
              v-if="company?.attention"
              :text="company?.description"
            />
          </YTableTd>

          <YTableTd class="table-company__td">
            <div class="badges">
              <YBadges
                v-if="company.type.includes(EnumCompanyType.buyer)"
                text="Покупатель"
                type="green"
                disabled
                readonly
              />
              <YBadges
                v-if="company.type.includes(EnumCompanyType.provider)"
                text="Поставщик"
                type="blue"
                disabled
                readonly
              />
              <YBadges
                v-if="company.type.includes(EnumCompanyType.dealer)"
                text="Дилер"
                type="violet"
                disabled
                readonly
              />
              <YBadges
                v-if="company.type.length === 0"
                text="Не выбрано"
                type="orange"
                readonly
              />
            </div>
          </YTableTd>

          <YTableTd class="table-company__td">
            {{ getLocalDate(company?.createdAt, '-') }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        v-if="state.isPaginating && !state.isLoading"
        class="table-company__tr"
        data-testid="TableCompany-Tbody-PaginationSkeletonRow"
      >
        <YTableTd
          v-for="column in COMPANY_TABLE_COLUMNS_COUNT"
          :key="column"
          class="table-company__td"
          :data-testid="`TableCompany-Tbody-PaginationSkeletonCell${column}`"
        >
          <YSkeleton class="table-company__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCompany
          :id="state.selectedCompanyId"
          :open="state.showModal"
          @close="closeModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { useCompanyStore } from '@/stores/company';
import { EnumCompanyType } from '@pksep/zod-shared';
import { ITableCompanyProps } from '@/views/Company/interfaces/interface';
import { TableNew } from '@pksep/yui';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { showMessage } from '@/utils/helpers/show-message';
import { isAbortError } from '@/utils/helpers/is-abort-error';

const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);

const companyStore = useCompanyStore();

const emit = defineEmits(['select', 'unmount-search']);

const props = withDefaults(defineProps<ITableCompanyProps>(), {
  params: () => ({
    isSortedByAttention: false,
    isSortedByDate: false
  }),
  searchString: ''
});

const SKELETON_ROWS_COUNT = 25;
const COMPANY_TABLE_COLUMNS_COUNT = 5;

const state = reactive({
  currentPage: 0,
  searchString: props.searchString,
  isLoading: false,
  isPaginating: false,
  isErrorFetch: false,
  isScrolling: false,
  allCompanies: computed(() => companyStore.allCompanies),
  allCompaniesCount: computed(() => companyStore.allCompaniesCount),
  selectedCompanyId: null,
  showModal: false,
  checkedIds: [],
  params: JSON.parse(JSON.stringify(props.params)),
  isFirstLoad: true
});

const tableRef = useTemplateRef<InstanceType<typeof TableNew> | null>('table');

watch(
  () => props.params,
  async () => {
    state.params = JSON.parse(JSON.stringify(props.params));
    state.currentPage = 0;
    state.checkedIds = [];
    state.isFirstLoad = true;

    // Смена фильтров перезагружает первую страницу, поэтому используем полный skeleton.
    await reloadFirstPageWithSkeleton();
  },
  { deep: true }
);

const isChecked = (id: number) => state.checkedIds.includes(id);

const checkCompany = (id: number) => {
  if (!isChecked(id)) {
    state.checkedIds = [...state.checkedIds, id];
  } else {
    state.checkedIds = [...state.checkedIds.filter(c => c !== id)];
  }

  emit('select', state.checkedIds);
};

const isCheckedAll = () => {
  return (
    state.allCompanies.length === state.checkedIds.length &&
    state.allCompanies.length > 0
  );
};

const checkCompaniesAll = (checked: boolean) => {
  if (checked) {
    state.checkedIds = state.allCompanies.map(c => c.id);
  } else {
    state.checkedIds = [];
  }

  emit('select', state.checkedIds);
};

const closeModal = () => {
  state.selectedCompanyId = null;
  state.showModal = false;
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  state.isFirstLoad = true;
  emit('unmount-search', key);

  // Поиск перезагружает первую страницу, поэтому используем полный skeleton.
  await reloadFirstPageWithSkeleton();
};

/**
 * Загружает текущую страницу компаний с сохраненными поиском и фильтрами.
 */
const updateData = async (): Promise<boolean> => {
  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;

  // Выполняем запрос без предварительной очистки отображаемых компаний.
  const isLoaded = await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });

  if (!isLoaded) {
    // Показываем штатное уведомление вместо создания искусственной ошибки.
    showMessage('', 'Не удалось загрузить компании', 'e');

    // Оставляем текущие строки и включаем возможность повторного запроса.
    state.isErrorFetch = true;
    return false;
  }

  if (state.isFirstLoad) {
    state.isFirstLoad = false;
  }

  // Сообщаем вызывающей функции об успешной загрузке страницы.
  return true;
};

/**
 * Устанавливает состояние ошибки, кроме штатной отмены запроса.
 * @param error Ошибка загрузки компаний.
 */
const setFetchError = (error: unknown): void => {
  // Отмена запроса не должна отображаться как ошибка таблицы.
  if (isAbortError(error)) return;

  // Показываем встроенный блок ошибки с возможностью повторной загрузки.
  state.isErrorFetch = true;
};

/**
 * Загружает следующую страницу компаний без управления состоянием skeleton.
 */
const paginationFetch = async (): Promise<void> => {
  state.currentPage += 1;
  await updateData();
};

/**
 * Загружает следующую страницу компаний и показывает skeleton пагинации.
 */
const paginationWithLoad = async (): Promise<void> => {
  // Если идет полная загрузка, нижний skeleton не нужен.
  state.isPaginating = !state.isLoading;

  try {
    // Добавляем следующую страницу к текущему списку компаний.
    await paginationFetch();
  } catch (error) {
    // Сохраняем текущие строки и разрешаем повторить ошибочную страницу.
    setFetchError(error);
  } finally {
    // Снимаем skeleton пагинации после завершения запроса.
    state.isPaginating = false;
  }
};

/**
 * Перезагружает первую страницу компаний с полным skeleton.
 */
const reloadFirstPageWithSkeleton = async (): Promise<void> => {
  // Полный skeleton показываем только на время запроса первой страницы.
  state.isLoading = true;

  let isLoaded = false;

  try {
    // Загружаем первую страницу с текущими поиском и фильтрами.
    // Разрешаем проверку высоты только после успешной загрузки.
    isLoaded = await updateData();
  } catch (error) {
    // При ошибке сохраняем отображаемые строки и показываем кнопку обновления.
    setFetchError(error);
  } finally {
    // Снимаем skeleton до проверки высоты, чтобы в DOM появились реальные строки.
    state.isLoading = false;
  }

  // Не запускаем автоматическую пагинацию после неуспешной загрузки.
  if (!isLoaded) return;

  // Ждем отрисовку строк после выключения skeleton.
  await nextTick();

  // Дозагружаем данные, если первая страница не заполнила высоту таблицы.
  await checkFirstOpenTable();
};

/**
 * Повторяет ошибочный запрос с текущей страницей, поиском и фильтрами.
 */
const unmountRefresh = async (): Promise<void> => {
  // Для первой страницы используем полный skeleton и стандартную проверку высоты.
  if (state.currentPage === 0) {
    await reloadFirstPageWithSkeleton();
    return;
  }

  // Для повторной загрузки следующей страницы показываем нижний skeleton.
  state.isPaginating = true;

  try {
    // Повторяем текущую страницу без увеличения номера пагинации.
    await updateData();
  } catch (error) {
    // Повторная ошибка оставляет доступной кнопку обновления.
    setFetchError(error);
  } finally {
    // Снимаем skeleton после завершения повторного запроса.
    state.isPaginating = false;
  }
};

/**
 * Обрабатывает scroll таблицы и запускает догрузку следующей страницы.
 * @param event Событие прокрутки таблицы.
 */
const callPagination = async (event: Event): Promise<void> => {
  // handleScroll сам проверяет, достигнут ли низ таблицы.
  await handleScroll({
    event,
    fetchFunction: paginationWithLoad,
    itemsCount: state.allCompaniesCount,
    itemsLength: state.allCompanies.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const openCompanyInfo = (id: number) => {
  state.selectedCompanyId = id;
  state.showModal = true;
};

const checkFirstOpenTable = async (): Promise<void> => {
  if (tableRef.value) {
    const clientHeight = tableRef.value.$el.clientHeight;

    const children = tableRef.value.$el.querySelectorAll('.table-company__tr');
    const tr = children[0];

    if (tr) {
      const rect = tr.getBoundingClientRect();

      const totalHeight = rect.height * children.length;
      if (totalHeight < clientHeight) {
        await paginationWithLoad();
      }
    }
  }
};

onMounted(async () => {
  state.searchString = props.searchString;

  // Первая загрузка таблицы должна отображать полный skeleton.
  await reloadFirstPageWithSkeleton();

  // Синхронизируем локальные параметры после первичной загрузки.
  state.params = JSON.parse(JSON.stringify(props.params));
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.table-company {
  color: #1d2433;
}
.table-company__wrapper {
  display: flex;
  justify-content: center;
}
.table-company__search {
  width: 590px !important;
}

.badges {
  display: flex;
  gap: 8px;
}

.table-company__tr:nth-child(2n) {
  background-color: var(--background-light-color);
}

.table-company__tr:hover {
  background-color: var(--primary-hover-light-color);
}

.table-company:not(:has(.table-company__checkbox:active))
  .table-company__tr:active {
  background-color: var(--background-primary-color);
}

.table-company__th {
  --th-vertical-padding: 19px;
}

.table-company__td {
  --td-vertical-padding: 10px;
}

.table-company__skeleton {
  min-height: 1lh;
}
</style>
