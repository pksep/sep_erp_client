<template>
  <BasePage
    class="archive"
    data-testid="Archive"
    data-tour-id="Archive-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Архив</template>

    <template #default>
      <section class="archive__content" data-testid="Archive-Content">
        <FilterActionType
          v-model="state.chooseOptions"
          class="actions__select actions__select_type"
          data-tour-id="Archive-EntityTypeFilter"
          :include-category="includeCategory"
          :is-posible-to-clear="false"
        />

        <ArchiveTable
          class="archive__table"
          data-testid="Archive-Content-Table"
          :data="state.data"
          :is-error-fetch="state.isErrorFetch"
          :is-loading="state.loader"
          :search-value="state.searchString"
          @unmount-refresh="unmountRefresh"
          @unmount-scroll="callPagination"
          @unmount-search="handleSearch"
          @unmount-select="handleSelectArchiveItem"
        />

        <div class="archive__actions" data-testid="Archive-Content-Actions">
          <YTooltip
            position="top-right"
            :hint="restoreUnavailableTypeTooltip"
            :is-can-show="isRestoreTypeUnavailable"
          >
            <YButton
              data-testid="Archive-Content-Actions-Restore"
              data-tour-id="Archive-RestoreButton"
              size="small"
              :disabled="
                !isCanRestoreSelectedArchiveItem || state.isRestoreLoading
              "
              @click="openRestoreConfirmModal"
            >
              <template #left-icon>
                <YIcon height="20" name="reset" width="20" />
              </template>

              <template #default> Восстановить </template>
            </YButton>
          </YTooltip>
        </div>

        <ModalConfirm
          data-testid="Archive-Content-RestoreConfirm"
          :open="state.isRestoreConfirmOpen"
          @unmount-close="closeRestoreConfirmModal"
          @unmount-confirm="handleConfirmRestoreArchiveItem"
        >
          <template #title>Восстановить из архива</template>
          <template #default>
            Вы уверены, что хотите восстановить «{{ selectedArchiveItemName }}»?
          </template>
        </ModalConfirm>
      </section>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import ArchiveTable from '@/components/Archive/ArchiveTable.vue';
import { computed, onMounted, reactive, watch } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useMaterialStore } from '@/stores/material';
import { useProductStore } from '@/stores/product';
import { useUsersStore } from '@/stores/users';
import { ActionEntityTypes, FileCategory } from '@pksep/zod-shared';
import { $tt } from '@/utils/translate';
import { usePagination } from '@/extensions/use-pagination';
import FilterActionType from '@/UI/Filters/FilterActionType.vue';
import useFilters from '@/extensions/filters/use-filter';
import useDocuments from '@/api/documents';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import useProductApi from '@/api/product';
import useCbedApi from '@/api/cbed';
import useDetalApi from '@/api/detal';
import useMaterialsApi from '@/api/materials';
import useUsersApi from '@/api/users';
import useInstrumentApi from '@/api/instrument';
import useEquipmentApi from '@/api/equipment';
import useInventaryApi from '@/api/inventary';
import { useTour } from '@/extensions/use-tour';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import {
  archiveColumnTourSelectors,
  archiveTour
} from '@/views/Archive/archive.tour';
import type { TourStep } from '@/stores/onboarding';

const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const { fetchArchiveFiles } = useDocuments();
const { fetchUnarchiveProduct } = useProductApi();
const { fetchUnarchiveCbed } = useCbedApi();
const { fetchUnarchiveDetal } = useDetalApi();
const { fetchUnarchiveMaterial } = useMaterialsApi();
const { fetchUnarchiveUser } = useUsersApi();
const { fetchUnarchiveInstrument } = useInstrumentApi();
const { fetchUnarchiveEquipment } = useEquipmentApi();
const { fetchUnarchiveInventary } = useInventaryApi();

const { setQueries } = useFilters();

const props = withDefaults(
  defineProps<{
    type?: ActionEntityTypes;
    q?: string;
  }>(),
  {
    type: ActionEntityTypes.product,
    q: ''
  }
);

const state = reactive({
  loader: false,
  isErrorFetch: false,
  data: {
    type: props.type,
    header: [{ label: 'designation' }, { label: 'articl' }, { label: 'name' }],
    placeholder: $tt(`archiveTable.placeholders.${props.type}`),
    body: []
  },
  parametrs: null,
  chooseOptions: props.type,
  searchString: props.q,
  documentParams: [],
  documentParamsCount: 0,
  selectedId: null as number | null,
  isRestoreConfirmOpen: false,
  isRestoreLoading: false
});

/** Собирает шаги тура в порядке колонок выбранной категории архива. */
const currentArchiveTour = computed<TourStep[]>((): TourStep[] => {
  // Номер строки отображается в каждой категории перед её собственными колонками.
  const orderedColumns = [
    'number',
    ...state.data.header.map(column => column.label)
  ];

  // Готовый helper оставляет общие шаги перед таблицей, а восстановление — после неё.
  return createOrderedTour({
    tour: archiveTour,
    columnSelectors: archiveColumnTourSelectors,
    orderedColumns,
    footerSelectors: ['[data-tour-id="Archive-RestoreButton"]']
  });
});

const { startThisTour } = useTour('archive-tour', currentArchiveTour);

const includeCategory = computed(() => [
  ActionEntityTypes.product,
  ActionEntityTypes.cbed,
  ActionEntityTypes.detal,
  ActionEntityTypes.material,
  ActionEntityTypes.user,
  ActionEntityTypes.instrument,
  ActionEntityTypes.equipment,
  ActionEntityTypes.inventary,
  ActionEntityTypes.document
]);

const restorableArchiveTypes = new Set<ActionEntityTypes>([
  ActionEntityTypes.product,
  ActionEntityTypes.cbed,
  ActionEntityTypes.detal,
  ActionEntityTypes.material,
  ActionEntityTypes.user,
  ActionEntityTypes.instrument,
  ActionEntityTypes.equipment,
  ActionEntityTypes.inventary
]);

/**
 * Определяет, поддерживает ли текущий тип архива восстановление через кнопку.
 */
const isRestorableArchiveType = computed<boolean>(() => {
  // Тип берём из фильтра, потому что кнопка относится к текущей категории архива.
  return restorableArchiveTypes.has(state.chooseOptions);
});

/**
 * Определяет, нужно ли показывать подсказку о невозможности восстановления.
 */
const isRestoreTypeUnavailable = computed<boolean>(() => {
  // Подсказка нужна только для типов, которые не входят в разрешённый список.
  return !isRestorableArchiveType.value;
});

/**
 * Определяет, может ли пользователь нажать кнопку восстановления.
 */
const isCanRestoreSelectedArchiveItem = computed<boolean>(() => {
  // Кнопка активна только для поддержанного типа и выбранной строки.
  return isRestorableArchiveType.value && state.selectedId !== null;
});

const restoreUnavailableTypeTooltip =
  'Данный тип нельзя восстановить из архива';

const restoreSuccessMessages: Partial<Record<ActionEntityTypes, string>> = {
  [ActionEntityTypes.product]: 'Изделие восстановлено из архива',
  [ActionEntityTypes.cbed]: 'Сборка восстановлена из архива',
  [ActionEntityTypes.detal]: 'Деталь восстановлена из архива',
  [ActionEntityTypes.material]: 'Материал восстановлен из архива',
  [ActionEntityTypes.user]: 'Пользователь восстановлен из архива',
  [ActionEntityTypes.instrument]: 'Инструмент восстановлен из архива',
  [ActionEntityTypes.equipment]: 'Оборудование восстановлено из архива',
  [ActionEntityTypes.inventary]: 'Инвентарь восстановлен из архива'
};

/**
 * Возвращает выбранную архивную сущность из текущей таблицы.
 */
const selectedArchiveItem = computed<Record<string, unknown> | null>(() => {
  // Без выбранного id нельзя определить строку для подтверждения.
  if (state.selectedId === null) return null;

  // Ищем выбранную строку в текущих данных, чтобы показать имя в модалке.
  return (
    (state.data.body as Record<string, unknown>[]).find(
      (item: Record<string, unknown>): boolean => item.id === state.selectedId
    ) ?? null
  );
});

/**
 * Возвращает читаемое название выбранной архивной сущности.
 */
const selectedArchiveItemName = computed<string>(() => {
  // Для большинства типов используется поле name.
  const name = selectedArchiveItem.value?.name;

  // У пользователей в архивной таблице отображается initial вместо name.
  const initial = selectedArchiveItem.value?.initial;

  // Возвращаем найденное строковое значение или id как резервный вариант.
  return String(name || initial || state.selectedId || '');
});

/**
 * Возвращает сообщение успешного восстановления для текущего типа архива.
 */
const getRestoreSuccessMessage = (): string => {
  // Для поддержанных типов показываем конкретный тип вместо общего слова "сущность".
  return (
    restoreSuccessMessages[state.chooseOptions] ||
    'Запись восстановлена из архива'
  );
};

/**
 * Загружает данные выбранной категории архива.
 */
const loadData = async (): Promise<void> => {
  // Показываем загрузку и скрываем предыдущую ошибку перед запросом.
  state.loader = true;
  state.isErrorFetch = false;

  try {
    switch (state.chooseOptions) {
      case ActionEntityTypes.product:
        await productStore.getAllProductArchive({
          searchString: state.searchString
        });
        state.data = {
          type: state.chooseOptions,
          header: [
            { label: 'designation' },
            { label: 'articl' },
            { label: 'name' }
          ],
          placeholder: $tt(`archiveTable.placeholders.${state.chooseOptions}`),
          body: computed(() => productStore.allProduct).value
        };
        break;
      case ActionEntityTypes.cbed:
        await cbedStore.getAllCbedArchive({ searchString: state.searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.designationAndName`),
          body: computed(() => cbedStore.allCbed).value
        };
        break;
      case ActionEntityTypes.detal:
        await detalStore.getAllDetalsArchive({
          searchString: state.searchString
        });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.designationAndName`),
          body: computed(() => detalStore.allDetal).value
        };
        break;
      case ActionEntityTypes.material:
        await materialStore.fetchGetArchiveMaterials({
          searchString: state.searchString
        });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'type' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => materialStore.getAllMaterials).value
        };
        break;
      case ActionEntityTypes.user:
        await usersStore.getAllUsersArchive({
          searchString: state.searchString
        });
        state.data = {
          type: state.chooseOptions,
          header: [
            { label: 'tabel' },
            { label: 'roleName' },
            { label: 'initial' }
          ],
          placeholder: $tt(
            `archiveTable.placeholders.${ActionEntityTypes.user}`
          ),
          body: computed(() => usersStore.getUsers).value
        };
        break;
      case ActionEntityTypes.instrument:
        await instrumentStore.getAllNameInstrumentArchive({
          searchString: state.searchString
        });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'type' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => instrumentStore.allInstruments).value
        };
        break;
      case ActionEntityTypes.equipment:
        await equipmentStore.fetchAllEquipmentArchive({
          searchString: state.searchString
        });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => equipmentStore.allEquipment).value
        };
        break;
      case ActionEntityTypes.inventary:
        await inventaryStore.fetchAllNameInventaryArchive({
          searchString: state.searchString
        });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => inventaryStore.getInventary).value
        };
        break;
      case ActionEntityTypes.document:
        await fetchDocuments(state.searchString);
        break;
      default:
        break;
    }
  } catch (error) {
    // Сохраняем текущие строки и показываем встроенную ошибку таблицы.
    state.isErrorFetch = true;
    console.error('Error loading archive data:', error);
  } finally {
    state.loader = false;
  }
};

/**
 * Передаёт scroll-событие пагинации архивных документов.
 * @param event событие прокрутки таблицы
 */
const callPagination = (event: Event | null): void => {
  // Пагинация нужна только документам и только после инициализации параметров.
  if (
    !event ||
    state.parametrs === null ||
    state.chooseOptions !== ActionEntityTypes.document
  )
    return;
  state.parametrs.callPagination(event);
};

/**
 * Загружает архивные документы с серверной пагинацией.
 * @param searchString поисковая строка для фильтрации документов
 */
const fetchDocuments = async (searchString: string = ''): Promise<void> => {
  // Новую выборку документов собираем отдельно от отображаемых строк.
  let loadedDocuments = [];
  let loadedDocumentsCount = 0;

  state.parametrs = usePagination({
    type: state.chooseOptions,
    itemsCount: state.documentParamsCount,
    itemsLength: state.documentParams.length,
    paginationFunction: async ({ page }) => {
      try {
        const res = await fetchArchiveFiles({
          searchString,
          page,
          filterOptions: {
            category: FileCategory.ban,
            typeFile: null
          }
        });

        // Добавляем страницу во временную выборку только после успешного ответа.
        loadedDocuments = loadedDocuments.concat(res.rows);
        loadedDocumentsCount = res.count;

        // Заменяем отображаемые документы готовой успешной выборкой.
        state.documentParams = [...loadedDocuments];
        state.documentParamsCount = loadedDocumentsCount;

        state.data = {
          type: state.chooseOptions,
          placeholder: $tt(`archiveTable.placeholders.name`),
          header: [
            { label: 'type' },
            { label: 'name' },
            { label: 'updatedAt' },
            { label: 'description' }
          ],
          body: state.documentParams
        };
      } catch (error) {
        // Сохраняем предыдущие строки и показываем ошибку таблицы.
        state.isErrorFetch = true;

        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }
      }
    }
  });
  state.loader = true;
  await state.parametrs.update();
  state.parametrs.updateItemsCount({
    count: state.documentParamsCount,
    length: state.documentParams.length
  });
  state.loader = false;
};

/**
 * Повторно загружает выбранную категорию архива после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Повторяем запрос с текущей категорией и поисковой строкой.
  resetSelectedArchiveItem();
  await loadData();
};

/**
 * Открывает модальное окно подтверждения восстановления.
 */
const openRestoreConfirmModal = (): void => {
  // Модалка открывается только для выбранной строки поддержанного типа.
  if (!isCanRestoreSelectedArchiveItem.value) return;

  // Показываем подтверждение перед фактическим запросом разархивации.
  state.isRestoreConfirmOpen = true;
};

/**
 * Закрывает модальное окно подтверждения восстановления.
 */
const closeRestoreConfirmModal = (): void => {
  // Скрываем confirm-модалку без изменения выбранной строки.
  state.isRestoreConfirmOpen = false;
};

/**
 * Отправляет запрос разархивации для текущего типа и выбранного id.
 * @param id идентификатор выбранной архивной сущности
 */
const restoreArchiveItemByType = async (id: number): Promise<void> => {
  // Выбор endpoint зависит от текущего фильтра архива.
  switch (state.chooseOptions) {
    case ActionEntityTypes.product:
      await fetchUnarchiveProduct(id);
      break;
    case ActionEntityTypes.cbed:
      await fetchUnarchiveCbed(id);
      break;
    case ActionEntityTypes.detal:
      await fetchUnarchiveDetal(id);
      break;
    case ActionEntityTypes.material:
      await fetchUnarchiveMaterial(id);
      break;
    case ActionEntityTypes.user:
      await fetchUnarchiveUser(id);
      break;
    case ActionEntityTypes.instrument:
      await fetchUnarchiveInstrument(id);
      break;
    case ActionEntityTypes.equipment:
      await fetchUnarchiveEquipment(id);
      break;
    case ActionEntityTypes.inventary:
      await fetchUnarchiveInventary(id);
      break;
    default:
      // Неподдержанные типы не должны доходить до запроса.
      throw new Error(restoreUnavailableTypeTooltip);
  }
};

/**
 * Выполняет восстановление выбранной архивной сущности после подтверждения.
 */
const handleConfirmRestoreArchiveItem = async (): Promise<void> => {
  // Запрос возможен только при выбранном id и поддержанном типе архива.
  if (!isCanRestoreSelectedArchiveItem.value || state.selectedId === null) {
    return;
  }

  // Запоминаем id до await, потому что состояние может измениться после событий модалки.
  const selectedId = state.selectedId;

  // Блокируем повторное нажатие на время запроса.
  state.isRestoreLoading = true;

  try {
    // Отправляем запрос в API-слой по текущему типу.
    await restoreArchiveItemByType(selectedId);

    // Сообщаем пользователю об успешном восстановлении.
    showMessage('', getRestoreSuccessMessage(), 's');

    // Удаляем восстановленную запись из уже загруженного массива без повторного запроса.
    removeArchiveItemFromLoadedData(selectedId);

    // После успешного восстановления выбранная строка больше не должна быть активной.
    resetSelectedArchiveItem();
  } catch (error) {
    // Серверные клиентские ошибки показываем сообщением из API.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');

      return;
    }

    // Для остальных ошибок оставляем единый пользовательский текст.
    showMessage('', 'Не удалось восстановить сущность из архива', 'e');
  } finally {
    // Возвращаем кнопку в рабочее состояние после завершения запроса.
    state.isRestoreLoading = false;
  }
};

/**
 * Удаляет восстановленную сущность из текущих данных таблицы архива.
 * @param id идентификатор восстановленной сущности
 */
const removeArchiveItemFromLoadedData = (id: number): void => {
  // Фильтруем текущий загруженный массив, чтобы не делать повторную загрузку архива.
  const filteredBody = state.data.body.filter(
    (item: { id?: number }): boolean => item.id !== id
  );

  // Заменяем объект data целиком, чтобы ArchiveTable получил новый prop и перестроил строки.
  state.data = {
    ...state.data,
    body: filteredBody
  };
};

/**
 * Сохраняет выбранный в таблице архива идентификатор.
 */
const handleSelectArchiveItem = (id: number | null): void => {
  // Значение приходит из ArchiveTable после клика по строке.
  state.selectedId = id;
};

/**
 * Сбрасывает выбранную строку архива.
 */
const resetSelectedArchiveItem = (): void => {
  // Сброс нужен при смене категории, поиске и повторной загрузке данных.
  state.selectedId = null;
};

/**
 * Обновляет поисковую строку архива и перезагружает выбранную категорию.
 * @param searchString новая поисковая строка из таблицы
 */
const handleSearch = (searchString: string): void => {
  // Новая выборка сбрасывает выбранную строку, чтобы id не ссылался на старые данные.
  resetSelectedArchiveItem();

  // В запрос и query-параметр передаём строку без крайних пробелов.
  state.searchString = searchString.trim();

  // Сохраняем поиск в адресной строке для восстановления состояния страницы.
  setQueries({
    q: state.searchString
  });

  // Перезагружаем текущий тип архива с новой строкой поиска.
  loadData();
};

watch(
  () => state.chooseOptions,
  async () => {
    resetSelectedArchiveItem();

    setQueries({
      type: state.chooseOptions
    });
    await loadData();
  }
);

onMounted(async () => {
  await loadData();
});
</script>

<style scoped>
.archive__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  max-width: 100%;
}

.archive__categories {
  height: max-content;
}

.archive__actions {
  display: flex;
  justify-content: flex-end;
}

:deep(.archive-table),
:deep(.archive-table__table) {
  min-width: 0;
  max-width: 100%;
}

:deep(.archive-table) {
  & th.uni-table__th.uni-table__number {
    width: 68px;
  }
  & td.uni-table__td.uni-table__number {
    text-align: center;
  }
  & th.uni-table__th.uni-table__designation,
  th.uni-table__th.uni-table__type {
    width: clamp(140px, 16vw, 200px);
  }
}

:deep(.archive-table__product) {
  th.uni-table__th.uni-table__articl {
    width: clamp(140px, 16vw, 200px);
  }
  & th.uni-table__th.uni-table__name {
    width: auto;
  }
}

:deep(.archive-table__cbed),
:deep(.archive-table__detal) {
  & th.uni-table__th.uni-table__name {
    width: auto;
  }
}

:deep(.archive-table__material),
:deep(.archive-table__equipment),
:deep(.archive-table__inventary),
:deep(.archive-table__instrument) {
  & th.uni-table__th.uni-table__name {
    width: auto;
  }
}

:deep(.archive-table__user) {
  & th.uni-table__th.uni-table__tabel {
    width: clamp(140px, 16vw, 200px);
  }
  & th.uni-table__th.uni-table__roleName {
    width: clamp(180px, 18vw, 300px);
  }
  & th.uni-table__th.uni-table__initial {
    width: auto;
  }
}

:deep(.archive-table__document) {
  & td.uni-table__td.uni-table__type {
    text-align: center;
  }
  & td.uni-table__td.uni-table__updatedAt {
    text-align: center;
  }
  & th.uni-table__th.uni-table__type {
    width: clamp(120px, 12vw, 150px);
  }

  & th.uni-table__th.uni-table__name {
    width: auto;
  }
  & th.uni-table__th.uni-table__updatedAt {
    width: clamp(140px, 16vw, 200px);
  }
  & th.uni-table__th.uni-table__description {
    width: clamp(220px, 24vw, 360px);
  }
}
</style>
