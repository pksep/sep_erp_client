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
          data-tour-id="ArchiveTable"
          :data="state.data"
          :is-error-fetch="state.isErrorFetch"
          :is-loading="state.loader"
          :search-value="state.searchString"
          @unmount-refresh="unmountRefresh"
          @unmount-scroll="callPagination"
          @unmount-search="handleSearch"
        />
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
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';
import {
  archiveColumnTourSelectors,
  archiveTour
} from '@/views/Archive/archive.tour';

const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const { fetchFilesByParams } = useDocuments();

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
  documentParamsCount: 0
});

const orderedArchiveTour = computed(() =>
  createOrderedTour({
    columnSelectors: archiveColumnTourSelectors,
    orderedColumns: state.data.header.map(item => item.label),
    tour: archiveTour
  })
);

const { startThisTour } = useTour('archive-tour', orderedArchiveTour);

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

const callPagination = (event: Event | null): void => {
  if (
    !event ||
    state.parametrs === null ||
    state.chooseOptions !== ActionEntityTypes.document
  )
    return;
  state.parametrs.callPagination(event);
};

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
        const res = await fetchFilesByParams({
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
  await loadData();
};

const handleSearch = (searchString: string): void => {
  state.searchString = searchString.trim();

  setQueries({
    q: state.searchString
  });

  loadData();
};

watch(
  () => state.chooseOptions,
  async () => {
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
