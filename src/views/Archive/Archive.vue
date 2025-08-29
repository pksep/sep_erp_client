<template>
  <BasePage class="archive" data-testid="Archive-Container">
    <template #title>Архив</template>

    <template #default>
      <section class="archive__content">
        <div class="archive__row">
          <CategoriesFilters
            ref="categoriesRef"
            class="actions__categories"
            :include-category="includeCategory"
            v-model="state.chooseOptions"
          />

          <div class="archive__table-container">
            <ArchiveTable
              v-if="state.data !== null"
              :data="state.data"
              @unmount-search="handleSearch"
            />
          </div>
        </div>
      </section>

      <Loader data-testid="Archive-Loader" v-if="state.loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import CategoriesFilters from '@/components/Actions/CategoriesFilters.vue';
import ArchiveTable from '@/components/Archive/ArchiveTable.vue';
import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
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

const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const state = reactive({
  loader: false,
  searchString: '',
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

const categoriesRef =
  useTemplateRef<InstanceType<typeof CategoriesFilters>>('categoriesRef');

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
          body: computed(() => productStore.allProduct).value
        };
        break;
      case ActionEntityTypes.cbed:
        await cbedStore.getAllCbedArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          body: computed(() => cbedStore.allCbed).value
        };
        break;
      case ActionEntityTypes.detal:
        await detalStore.getAllDetalsArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          body: computed(() => detalStore.allDetal).value
        };
        break;
      case ActionEntityTypes.material:
        await materialStore.fetchGetArchiveMaterials({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'type' }, { label: 'name' }],
          body: computed(() => materialStore.getAllMaterials).value
        };
        break;
      case ActionEntityTypes.user:
        await usersStore.getAllUsersArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          body: computed(() => materialStore.getAllMaterials).value
        };
        break;
      case ActionEntityTypes.instrument:
        await instrumentStore.getAllNameInstrumentArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          body: computed(() => materialStore.getAllMaterials).value
        };
        break;
      case ActionEntityTypes.equipment:
        await equipmentStore.fetchAllEquipmentArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          body: computed(() => materialStore.getAllMaterials).value
        };
        break;
      case ActionEntityTypes.inventary:
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          body: computed(() => materialStore.getAllMaterials).value
        };
        await inventaryStore.fetchAllNameInventaryArchive({ searchString });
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

/*
const handleNavigationChange = (number: number) => {
  state.selectItem = number;
  state.selectedType = number;
  loadData(state.searchString);
};
 */

const handleSearch = (searchString: string) => {
  state.searchString = searchString;
  loadData(searchString);
};

/*
const resetFilters = (): void => {
  state.searchString = '';
  state.selectedType = 1;
  state.selectItem = 1;
  state.isDefaultValue = true;
  loadData('');
};

// Проверка, являются ли фильтры значениями по умолчанию
const checkDefaultValues = (): void => {
  let isDefault = true;

  if (isDefault) isDefault = state.selectedType === 1;
  if (isDefault) isDefault = state.searchString === '';

  state.isDefaultValue = isDefault;
};

// Слежу за изменениями фильтров
watch([() => state.selectedType, () => state.searchString], () => {
  checkDefaultValues();
});

*/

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
.archive {
  --base-page-font-size: 16px;
}

.archive__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.archive__filters {
  display: flex;
  gap: 10px;
  align-items: center;
}

.archive__table-container {
  flex: 1;
  overflow: auto;
  height: 700px;
}

.archive__row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.archive__navigation {
  min-height: 395px;
  height: 100%;
  max-height: calc(100vh - 217px);
  width: 236px;
  flex-shrink: 0;
}

.archive__select {
  --filter-padding: 11px 10px;
  width: auto;
}

.archive__select :deep(.filter__options) {
  display: none;
}

.archive__button {
  padding: 10.5px 13px;
}

.archive :deep(.table_content) {
  margin-left: 0;
  width: 100%;
}

.archive :deep(.table_content table) {
  width: 100%;
}
</style>
