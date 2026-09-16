<template>
  <YTable
    ref="table"
    class="table-contacts"
    :is-error="state.isErrorFetch"
    @error-handler="unmountRefresh"
    @unmount-scroll="callPagination"
  >
    <template #colspan>
      <col class="table-contacts__th_checkbox" />
      <col class="table-contacts__initials" />
      <col class="table-contacts__company" />
      <col class="table-contacts__mail" />
      <col class="table-contacts__type" />
      <col class="table-contacts__date" />
    </template>
    <template #head>
      <YHeadTableRow>
        <YTableTh class="table-contacts__th">
          <div
            class="table-contacts__wrapper"
            data-tour-id="BaseContact-Table-Check"
          >
            <YCheckbox
              size="small"
              :model-value="isCheckedAll()"
              @update:model-value="checked => checkContactsAll(checked)"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="table-contacts__th"
          data-tour-id="BaseContact-Table-FIO"
          >ФИО</YTableTh
        >

        <YTableTh
          class="table-contacts__th"
          data-tour-id="BaseContact-Table-Company"
          >Компания</YTableTh
        >

        <YTableTh
          class="table-contacts__th"
          data-tour-id="BaseContact-Table-Email"
          >E-mail</YTableTh
        >

        <YTableTh
          class="table-contacts__th"
          data-tour-id="BaseContact-Table-Type"
          >Тип</YTableTh
        >

        <YTableTh
          class="table-contacts__th"
          data-tour-id="BaseContact-Table-Date"
          >Дата создания</YTableTh
        >
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="table-contacts__search"
        data-tour-id="BaseContact-Table-Search"
        show-history
        :placeholder="`Поиск по ФИО`"
        @enter="keySearch"
      />
    </template>

    <template #body>
      <template v-if="state.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="table-contacts__tr"
          :data-testid="`TableContacts-Tbody-SkeletonRow${row}`"
        >
          <YTableTd
            v-for="column in CONTACT_TABLE_COLUMNS_COUNT"
            :key="column"
            class="table-contacts__td"
            :data-testid="`TableContacts-Tbody-SkeletonRow${row}-Cell${column}`"
          >
            <YSkeleton class="table-contacts__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="contact in state.allContacts"
          :key="contact.id"
          class="table-contacts__tr"
          @click="checkContact(contact.id)"
        >
          <YTableTd class="table-contacts__td">
            <div class="table-contacts__wrapper">
              <YCheckbox
                class="table-contacts__checkbox"
                size="small"
                :model-value="isChecked(contact.id)"
                @click.stop
                @update:model-value="checkContact(contact.id)"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="table-contacts__td link"
            @click.stop="openContactInfo(contact.id)"
          >
            <span>
              {{ contact.initial }}
            </span>

            <AlertTriangle
              v-if="contact?.attention"
              :text="contact?.description"
            />
          </YTableTd>

          <YTableTd
            v-permission-disabled="{
              resource: 'catalog.companies',
              action: 'view'
            }"
            class="table-contacts__td"
            @click.stop="
              contact.companies[0] && viewCompany(contact.companies[0].id)
            "
          >
            <ol v-if="contact.companies.length > 1">
              <li
                v-for="company in contact.companies"
                :key="company.id"
                class="link"
                @click.stop="viewCompany(company.id)"
              >
                <div class="company">
                  {{ company.name }}

                  <AlertTriangle
                    v-if="company?.attention"
                    :text="company?.description"
                  />
                </div>
              </li>
            </ol>

            <p v-else-if="contact.companies.length" class="company link">
              {{ contact.companies[0].name }}

              <AlertTriangle
                v-if="contact.companies[0]?.attention"
                :text="contact.companies[0]?.description"
              />
            </p>
          </YTableTd>

          <YTableTd class="table-contacts__td">
            {{ getEmails(contact.requisites) }}
          </YTableTd>

          <YTableTd class="table-contacts__td">
            <div class="badges">
              <YBadges
                v-if="contact.type?.includes(EnumCompanyType.buyer)"
                text="Покупатель"
                type="green"
                disabled
                readonly
              />
              <YBadges
                v-if="contact.type?.includes(EnumCompanyType.provider)"
                text="Поставщик"
                type="blue"
                disabled
                readonly
              />
              <YBadges
                v-if="contact.type?.includes(EnumCompanyType.dealer)"
                text="Дилер"
                type="violet"
                disabled
                readonly
              />
              <YBadges
                v-if="!contact.type || contact.type?.length === 0"
                text="Не выбрано"
                type="orange"
                readonly
              />
            </div>
          </YTableTd>

          <YTableTd class="table-contacts__td">
            {{ getLocalDate(contact.createdAt, '-') }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        v-if="state.isPaginating && !state.isLoading"
        class="table-contacts__tr"
        data-testid="TableContacts-Tbody-PaginationSkeletonRow"
      >
        <YTableTd
          v-for="column in CONTACT_TABLE_COLUMNS_COUNT"
          :key="column"
          class="table-contacts__td"
          :data-testid="`TableContacts-Tbody-PaginationSkeletonCell${column}`"
        >
          <YSkeleton class="table-contacts__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalContact
          :id="state.selectedContactId"
          :open="state.showModal"
          @close="closeModal"
          @update="unmountUpdateContact"
        />

        <ModalCompany
          v-if="canViewCompanies"
          :id="state.selectedCompanyId"
          :open="state.showCompanyModal"
          @close="closeCompanyModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { useRoute, useRouter } from 'vue-router';
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { useContactsStore } from '@/stores/contacts';
import { ITableContactProps } from '@/views/Contact/interfaces/interface';
import { getEmails } from '@/utils/requisites';
import { EnumCompanyType } from '@pksep/zod-shared';
import { IContactWithCompany } from '@/stores/interfaces/contacts';
import { TableNew } from '@pksep/yui';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils/helpers/show-message';
import { isAbortError } from '@/utils/helpers/is-abort-error';

const ModalContact = defineAsyncComponent(
  () => import('@/components/Contact/ModalContact.vue')
);
const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);

const contactStore = useContactsStore();
const route = useRoute();
const router = useRouter();
const permissionsStore = usePermissionsStore();
const canViewCompanies = computed(() =>
  permissionsStore.can('catalog.companies', 'view')
);

const emit = defineEmits(['select', 'unmount-search']);

const props = withDefaults(defineProps<ITableContactProps>(), {
  params: () => ({
    isSortedByAttention: false,
    isSortedByDate: false
  }),
  searchString: ''
});

const SKELETON_ROWS_COUNT = 25;
const CONTACT_TABLE_COLUMNS_COUNT = 6;

const state = reactive({
  currentPage: 0,
  searchString: props.searchString,
  isLoading: false,
  isPaginating: false,
  isErrorFetch: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  allContacts: computed(() => contactStore.allContacts),
  allContactsCount: computed(() => contactStore.allContactsCount),
  selectedContactId: null,
  selectedCompanyId: null,
  showModal: false,
  showCompanyModal: false,
  checkedIds: [],
  params: JSON.parse(JSON.stringify(props.params))
});

const tableRef = useTemplateRef<InstanceType<typeof TableNew> | null>('table');

const isChecked = (id: number) => state.checkedIds.includes(id);

const checkContact = (id: number) => {
  if (!isChecked(id)) {
    state.checkedIds = [...state.checkedIds, id];
  } else {
    state.checkedIds = [...state.checkedIds.filter(c => c !== id)];
  }

  emit('select', state.checkedIds);
};

const unmountUpdateContact = async (
  contact: IContactWithCompany
): Promise<void> => {
  const id = contact.id;
  await contactStore.updateContactInList(id);
};

const isCheckedAll = () => {
  return (
    state.allContacts.length === state.checkedIds.length &&
    state.allContacts.length > 0
  );
};

const checkContactsAll = (checked: boolean) => {
  if (checked) {
    state.checkedIds = state.allContacts.map(c => c.id);
  } else {
    state.checkedIds = [];
  }

  emit('select', state.checkedIds);
};

/** Закрывает штатную карточку и удаляет параметр прямой ссылки из чата. */
const closeModal = () => {
  state.selectedContactId = null;
  state.showModal = false;
  // Остальные фильтры базы контактов сохраняются.
  if (route.query.contactId !== undefined) {
    const query = { ...route.query };
    delete query.contactId;
    void router.replace({ query });
  }
};

const viewCompany = (id: number): void => {
  if (!canViewCompanies.value) return;

  state.selectedCompanyId = id;
  state.showCompanyModal = true;
};

const closeCompanyModal = () => {
  state.selectedCompanyId = null;
  state.showCompanyModal = false;
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  emit('unmount-search', key);

  // Поиск перезагружает первую страницу, поэтому используем полный skeleton.
  await reloadFirstPageWithSkeleton();
};

/**
 * Загружает текущую страницу контактов с сохраненными поиском и фильтрами.
 */
const updateData = async (): Promise<boolean> => {
  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;

  // Выполняем запрос текущей страницы без предварительного удаления строк.
  const isLoaded = await contactStore.fetchAllContactsPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });

  if (!isLoaded) {
    // Показываем штатное уведомление вместо создания искусственной ошибки.
    showMessage('', 'Не удалось загрузить контакты', 'e');

    // Оставляем текущие строки и включаем возможность повторного запроса.
    state.isErrorFetch = true;
    return false;
  }

  // Сообщаем вызывающей функции об успешной загрузке страницы.
  return true;
};

/**
 * Устанавливает состояние ошибки, кроме штатной отмены запроса.
 * @param error Ошибка загрузки контактов.
 */
const setFetchError = (error: unknown): void => {
  // Отмена запроса не должна отображаться как ошибка таблицы.
  if (isAbortError(error)) return;

  // Показываем встроенный блок ошибки с возможностью повторной загрузки.
  state.isErrorFetch = true;
};

/**
 * Загружает следующую страницу контактов без управления состоянием skeleton.
 */
const paginationFetch = async (): Promise<void> => {
  state.currentPage += 1;
  await updateData();
};

/**
 * Загружает следующую страницу контактов и показывает skeleton пагинации.
 */
const paginationWithLoad = async (): Promise<void> => {
  // Если идет полная загрузка, нижний skeleton не нужен.
  state.isPaginating = !state.isLoading;

  try {
    // Добавляем следующую страницу к текущему списку контактов.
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
 * Перезагружает первую страницу контактов с полным skeleton.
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
    itemsCount: state.allContactsCount,
    itemsLength: state.allContacts.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const openContactInfo = (id: number) => {
  state.selectedContactId = id;
  state.showModal = true;
};

/** Открывает контакт из СЭП Чата через ту же карточку и серверную загрузку. */
const openContactFromLink = (value: unknown): void => {
  // Принимаем только положительный целочисленный идентификатор.
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return;
  const id = Number(value);
  if (!Number.isSafeInteger(id)) return;
  openContactInfo(id);
};

watch(
  () => route.query.contactId,
  (value, previous) => {
    // Возврат назад из прямой ссылки закрывает её карточку.
    if (value === undefined && previous !== undefined) closeModal();
    else openContactFromLink(value);
  },
  { immediate: true }
);

const checkFirstOpenTable = async (): Promise<void> => {
  if (tableRef.value) {
    const clientHeight = tableRef.value.$el.clientHeight;

    const children = tableRef.value.$el.querySelectorAll('.table-contacts__tr');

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

watch(
  () => props.params,
  async () => {
    state.params = JSON.parse(JSON.stringify(props.params));
    state.currentPage = 0;
    state.checkedIds = [];

    // Смена фильтров перезагружает первую страницу, поэтому используем полный skeleton.
    await reloadFirstPageWithSkeleton();
  },
  { deep: true }
);
</script>
<style scoped>
.table-yui-kit__td ol {
  padding-left: 16px;
}

.company {
  margin: 0;

  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  word-break: break-all;
}

.link {
  text-decoration: underline;
  text-decoration-skip-ink: none;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

.table-contacts {
  color: var(--text-primary);
}

.table-contacts__wrapper {
  display: flex;
  justify-content: center;
}

.table-contacts__search {
  width: 590px !important;
}

.table-contacts__th {
  height: 66px;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.table-contacts__td {
  height: 40px;
}

.table-contacts__skeleton {
  min-height: 1lh;
}

.table-contacts__th_checkbox {
  width: 52px;
}

.table-contacts__initials {
  width: 250px;
}

.table-contacts__company {
  width: 285px;
}

.table-contacts__mail {
  width: 158px;
}

.table-contacts__type {
  width: 93px;
}

.table-contacts__date {
  width: 130px;
}
</style>
