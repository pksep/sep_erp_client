<template>
  <BasePage
    class="base_company"
    data-testid="BaseCompany"
    data-tour-id="BaseCompany-Main"
    @unmount-support="startThisTour"
  >
    <template #title>База компаний</template>

    <template #default>
      <section class="base_company__content">
        <div class="base_company__content__filter">
          <BaseCompanyFilter
            :initial-attachment-ids="state.params.filterByEntities"
            :initial-feature-params="state.params"
            :initial-types="state.params.filterByTypes"
            @update-attachment="unmountFilterByAttachment"
            @update-params="unmountFilterParams"
            @update-types="unmountFilterTypes"
          />
        </div>
        <div>
          <TableCompany
            class="base_company__content__table"
            :params="state.params"
            :search-string="state.searchString"
            @select="handleSelectCompanies"
            @unmount-search="saveSearchQuery"
          />
          <div class="base_company__content__buttons">
            <YButton
              v-permission-disabled="{
                resource: 'catalog.companies',
                action: 'create'
              }"
              data-tour-id="BaseCompany-Buttons-Create"
              size="small"
              type="primary"
              @click="state.showModal = true"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="plus" width="16" />
              </template>
              Создать
            </YButton>
            <YButton
              v-permission-disabled="{
                resource: 'catalog.companies',
                action: 'archive'
              }"
              data-tour-id="BaseCompany-Buttons-Archive"
              size="small"
              type="primary"
              :disabled="!state.selectedIds.length"
              @click="state.banDialogOpen = true"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="archive" width="16" />
              </template>
              Архив
            </YButton>
          </div>
        </div>

        <ModalCompany
          :open="state.showModal"
          @close="state.showModal = false"
        />

        <ModalConfirm
          :open="state.banDialogOpen"
          @unmount-close="state.banDialogOpen = false"
          @unmount-confirm="banCompanies"
        >
          <template #title>Архив</template>

          <template #default>
            Вы уверены, что хотите перенести в архив “компании”?
          </template>
        </ModalConfirm>
      </section>
    </template>
  </BasePage>

  <Loader v-if="state.loader" />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import TableCompany from '@/views/Company/TableCompany.vue';
import { useCompanyStore } from '@/stores/company';
import { IFilterAttachmentList } from '@/components/Company/interfaces/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { companyBaseTour } from './companybase.tour';
import BaseCompanyFilter from './BaseCompanyFilter.vue';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  getQueryNumberArray,
  getQueryString,
  getQueryStringArray,
  setQueryBoolean,
  setQueryNumberArray,
  setQueryString,
  setQueryStringArray
} from '@/extensions/filters/query-filter-utils';

const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  companyQ?: QueryProp;
  companyAttention?: QueryProp;
  companyDate?: QueryProp;
  companyOwn?: QueryProp;
  companyTypes?: QueryProp;
  companyEquipmentIds?: QueryProp;
  companyInstrumentIds?: QueryProp;
  companyInventaryIds?: QueryProp;
  companyMaterialIds?: QueryProp;
}>();

const authStore = useAuthStore();
const companyStore = useCompanyStore();
const route = useRoute();
const { setQueries } = useFilters();
const { startThisTour } = useTour('company-base-tour', companyBaseTour);

defineEmits(['update-types', 'update-params', 'update-attachment']);

const state = reactive({
  hasAccess: computed(() =>
    authStore.hasRoleAccess('companyBase', 'changeEverything')
  ),
  showModal: false,
  banDialogOpen: false,
  loader: false,
  selectedIds: [],
  searchString: getQueryString(route.query.companyQ),
  params: {
    isSortedByAttention: getQueryBoolean(route.query.companyAttention),
    isSortedByDate: getQueryBoolean(route.query.companyDate),
    isSortedByOwn: getQueryBoolean(route.query.companyOwn),
    filterByTypes: getQueryStringArray(route.query.companyTypes),
    filterByEntities: {
      equipmentIds: getQueryNumberArray(route.query.companyEquipmentIds),
      instrumentIds: getQueryNumberArray(route.query.companyInstrumentIds),
      inventaryIds: getQueryNumberArray(route.query.companyInventaryIds),
      materialIds: getQueryNumberArray(route.query.companyMaterialIds)
    }
  }
});

/**
 * Сохраняет строку поиска компаний в query.
 * @param searchString Новая строка поиска.
 */
const saveSearchQuery = (searchString: string): void => {
  // Локальное состояние нужно для восстановления поиска при перерисовке таблицы.
  state.searchString = searchString;

  // Пустая строка удаляет query-параметр.
  setQueries({
    companyQ: setQueryString(searchString)
  });
};

/**
 * Сохраняет chip-фильтры компаний в query.
 * @param params Новое состояние фильтров.
 */
const unmountFilterParams = async (params): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };

  // Сохраняем только активные boolean-фильтры.
  setQueries({
    companyAttention: setQueryBoolean(params.isSortedByAttention),
    companyDate: setQueryBoolean(params.isSortedByDate),
    companyOwn: setQueryBoolean(params.isSortedByOwn)
  });
};

/**
 * Сохраняет фильтр типов компаний в query.
 * @param types Выбранные типы компаний.
 */
const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };

  // Пустой список типов очищает query.
  setQueries({
    companyTypes: setQueryStringArray(types)
  });
};

/**
 * Сохраняет фильтр связанных объектов компаний в query.
 * @param entity Выбранные связанные объекты.
 */
const unmountFilterByAttachment = async (
  entity: IFilterAttachmentList
): Promise<void> => {
  state.params.filterByEntities.materialIds = entity.material.map(m => m.id);
  state.params.filterByEntities.equipmentIds = entity.equipment.map(e => e.id);
  state.params.filterByEntities.instrumentIds = entity.instrument.map(
    i => i.id
  );
  state.params.filterByEntities.inventaryIds = entity.inventary.map(i => i.id);

  // В URL храним только идентификаторы выбранных объектов.
  setQueries({
    companyMaterialIds: setQueryNumberArray(
      state.params.filterByEntities.materialIds
    ),
    companyEquipmentIds: setQueryNumberArray(
      state.params.filterByEntities.equipmentIds
    ),
    companyInstrumentIds: setQueryNumberArray(
      state.params.filterByEntities.instrumentIds
    ),
    companyInventaryIds: setQueryNumberArray(
      state.params.filterByEntities.inventaryIds
    )
  });
};

const handleSelectCompanies = (ids: number[]): void => {
  state.selectedIds = ids;
};

const banCompanies = async (): Promise<void> => {
  await companyStore.bulkDeleteCompaniesById(state.selectedIds);
  state.selectedIds = [];
  state.banDialogOpen = false;
};
</script>

<style scoped>
.base_company__content {
  display: flex;
  gap: 13px;
  flex-direction: column;

  & .base_company__content__table {
    border-radius: 5px;
    background-color: var(--surface-overlay);
    padding: 12px;
  }

  & .base_company__content__buttons {
    display: flex;
    justify-content: end;
    gap: 10px;
    margin-top: 15px;
    height: 40px;
  }
}

.base_company__content__table {
  height: calc(100vh - 330px);
}

@media screen and (width <= 1000px) {
  .base_company__content {
    display: grid;
    & .base_company__content__filter {
      width: 100%;
    }
    & .base_company__content__table {
      width: calc(100vw - 265px);
    }
  }
}
</style>
