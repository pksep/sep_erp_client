<template>
  <BasePage class="archive" data-testid="Archive">
    <template #title>Архив</template>

    <template #default>
      <section class="archive__content" data-testid="Archive-Content">
        <CategoriesFilters
          data-testid="Archive-Content-Category"
          class="archive__categories"
          i18n-name="archiveTable.categories"
          :include-category="includeCategory"
          v-model="state.chooseOptions"
        />

        <ArchiveTable
          data-testid="Archive-Content-Table"
          class="archive__table"
          v-if="state.data !== null"
          :data="state.data"
          @unmount-search="handleSearch"
        />
      </section>

      <Loader data-testid="Archive-Loader" v-if="state.loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import CategoriesFilters from '@/components/Actions/CategoriesFilters.vue';
import ArchiveTable from '@/components/Archive/ArchiveTable.vue';
import { computed, onMounted, reactive, watch } from 'vue';
import Loader from '@/UI/Loader.vue';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useMaterialStore } from '@/stores/material';
import { useProductStore } from '@/stores/product';
import { useUsersStore } from '@/stores/users';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { useFilesStore } from '@/stores/files';
import { $tt } from '@/utils/translate';

const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const documentStore = useFilesStore();

const state = reactive({
  loader: false,
  data: null,
  chooseOptions: ActionEntityTypes.product
});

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

const loadData = async (searchString: string = '') => {
  state.loader = true;

  try {
    switch (state.chooseOptions) {
      case ActionEntityTypes.product:
        await productStore.getAllProductArchive({ searchString });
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
        await cbedStore.getAllCbedArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.designationAndName`),
          body: computed(() => cbedStore.allCbed).value
        };
        break;
      case ActionEntityTypes.detal:
        await detalStore.getAllDetalsArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.designationAndName`),
          body: computed(() => detalStore.allDetal).value
        };
        break;
      case ActionEntityTypes.material:
        await materialStore.fetchGetArchiveMaterials({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'type' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => materialStore.getAllMaterials).value
        };
        break;
      case ActionEntityTypes.user:
        await usersStore.getAllUsersArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [
            { label: 'initial' },
            { label: 'tabel' },
            { label: 'roleName' }
          ],
          placeholder: $tt(
            `archiveTable.placeholders${ActionEntityTypes.user}`
          ),
          body: computed(() => usersStore.getUsers).value
        };
        break;
      case ActionEntityTypes.instrument:
        await instrumentStore.getAllNameInstrumentArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'type' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => instrumentStore.allInstruments).value
        };
        break;
      case ActionEntityTypes.equipment:
        await equipmentStore.fetchAllEquipmentArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => equipmentStore.allEquipment).value
        };
        break;
      case ActionEntityTypes.inventary:
        await inventaryStore.fetchAllNameInventaryArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => inventaryStore.getInventary).value
        };
        break;
      case ActionEntityTypes.document:
        documentStore.fetchFilesByParams({ searchString, ban: true });
        state.data = {
          type: state.chooseOptions,
          placeholder: $tt(`archiveTable.placeholders.name`),
          header: [
            { label: 'name' },
            { label: 'date' },
            { label: 'description' }
          ],
          body: computed(() => documentStore.filesByParams).value
        };
        break;
      default:
        break;
    }
  } catch (error) {
    console.error('Error loading archive data:', error);
  } finally {
    state.loader = false;
  }
};

const handleSearch = (searchString: string): void => {
  loadData(searchString);
};

watch(
  () => state.chooseOptions,
  async () => {
    state.data = null;
    await loadData();
  }
);

onMounted(async () => {
  await loadData();
});
</script>

<style scoped>
.archive__content {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 15px;
}

.archive__categories {
  height: max-content;
}

:deep(.archive-table) {
  & th.archive-table__th.archive-table__designation,
  th.archive-table__th.archive-table__type {
    width: 200px;
  }
}

:deep(.archive-table__product) {
  th.archive-table__th.archive-table__articl {
    width: 200px;
  }
  & th.archive-table__th.archive-table__name {
    width: 820px;
  }
}

:deep(.archive-table__cbed),
:deep(.archive-table__detal) {
  & th.archive-table__th.archive-table__name {
    width: 1073px;
  }
}

:deep(.archive-table__material) {
  & th.archive-table__th.archive-table__name {
    width: 1073px;
  }
}

:deep(.archive-table__material) {
}
</style>
