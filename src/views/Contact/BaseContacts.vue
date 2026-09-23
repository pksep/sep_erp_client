<template>
  <BasePage
    class="base_contacts"
    data-testid="BaseContacts"
    data-tour-id="BaseContact-Main"
    @unmount-support="startThisTour"
  >
    <template #title>База контактов</template>

    <template #default>
      <section class="base_contacts__content">
        <div class="base_contacts__content__filter">
          <BaseContactFilter
            :initial-company-ids="state.params.companyIds"
            :initial-feature-params="state.params"
            :initial-types="state.params.filterByTypes"
            @update-company="unmountFilterByCompany"
            @update-params="unmountFilterParams"
            @update-types="unmountFilterTypes"
          />
        </div>
        <div>
          <TableContacts
            class="base_contacts__content__table"
            :params="state.params"
            :search-string="state.searchString"
            @select="handleSelectContacts"
            @unmount-search="saveSearchQuery"
          />
          <div class="base_contacts__content__buttons">
            <YButton
              v-permission-disabled="{
                resource: 'catalog.contacts',
                action: 'create'
              }"
              data-tour-id="BaseContact-Buttons-Create"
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
                resource: 'catalog.contacts',
                action: 'archive'
              }"
              data-tour-id="BaseContact-Buttons-Archive"
              size="small"
              type="primary"
              :disabled="!state.selectedIds.length || !canArchiveContacts"
              @click="openArchiveDialog"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="archive" width="16" />
              </template>
              Архив
            </YButton>
          </div>
        </div>

        <ModalContact
          :open="state.showModal"
          @close="state.showModal = false"
        />

        <ModalConfirm
          v-if="state.banDialogOpen"
          :open="state.banDialogOpen"
          @unmount-close="() => (state.banDialogOpen = false)"
          @unmount-confirm="banContact"
        >
          <template #title>Архив</template>

          <template #default>
            Вы уверены, что хотите перенести выбранное в архив?
          </template>
        </ModalConfirm>
      </section>
    </template>
  </BasePage>

  <Loader v-if="state.loader" />
  <ManagerContactEntry />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive } from 'vue';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import TableContacts from '@/views/Contact/TableContacts.vue';
import ManagerContactEntry from '@/components/Contact/ManagerContactEntry.vue';
import { useContactsStore } from '@/stores/contacts';
import { usePermissionsStore } from '@/stores/permissions';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelCompany } from '@pksep/zod-shared';
import { useTour } from '@/extensions/use-tour';
import { contactBaseTour } from './contactbase.tour';
import BaseContactFilter from './BaseContactFilter.vue';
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

const ModalContact = defineAsyncComponent(
  () => import('@/components/Contact/ModalContact.vue')
);
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  contactQ?: QueryProp;
  contactAttention?: QueryProp;
  contactDate?: QueryProp;
  contactOwn?: QueryProp;
  contactInboundSupplier?: QueryProp;
  contactTypes?: QueryProp;
  contactCompanyIds?: QueryProp;
}>();

const permissionsStore = usePermissionsStore();
const route = useRoute();
const { setQueries } = useFilters();
const { startThisTour } = useTour('contact-base-tour', contactBaseTour);

const state = reactive({
  showModal: false,
  banDialogOpen: false,
  loader: false,
  selectedIds: [],
  searchString: getQueryString(route.query.contactQ),
  params: {
    isSortedByAttention: getQueryBoolean(route.query.contactAttention),
    isSortedByDate: getQueryBoolean(route.query.contactDate),
    isSortedByOwn: getQueryBoolean(route.query.contactOwn),
    isFilteredByInboundSupplier: getQueryBoolean(
      route.query.contactInboundSupplier
    ),
    filterByTypes: getQueryStringArray(route.query.contactTypes),
    companyIds: getQueryNumberArray(route.query.contactCompanyIds)
  }
});

const canArchiveContacts = computed(() =>
  permissionsStore.can('catalog.contacts', 'archive')
);

const contactStore = useContactsStore();

/**
 * Сохраняет строку поиска контактов в query.
 * @param searchString Новая строка поиска.
 */
const saveSearchQuery = (searchString: string): void => {
  // Держим локальное состояние синхронизированным с таблицей.
  state.searchString = searchString;

  // Пустая строка удаляется из URL.
  setQueries({
    contactQ: setQueryString(searchString)
  });
};

/**
 * Сохраняет фильтр типов контактов в query.
 * @param types Выбранные типы компаний контакта.
 */
const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };

  // Пустой список очищает query-параметр.
  setQueries({
    contactTypes: setQueryStringArray(types)
  });
};

/**
 * Сохраняет chip-фильтры контактов в query.
 * @param params Новое состояние фильтров.
 */
const unmountFilterParams = async (params: any): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };

  // Сохраняем только активные boolean-фильтры.
  setQueries({
    contactAttention: setQueryBoolean(params.isSortedByAttention),
    contactDate: setQueryBoolean(params.isSortedByDate),
    contactOwn: setQueryBoolean(params.isSortedByOwn),
    contactInboundSupplier: setQueryBoolean(params.isFilteredByInboundSupplier)
  });
};

/**
 * Сохраняет фильтр контактов по компаниям в query.
 * @param companies Выбранные компании.
 */
const unmountFilterByCompany = async (
  companies: ModelCompany[]
): Promise<void> => {
  state.params.companyIds = companies.map(c => c.id);

  // В query достаточно хранить ids выбранных компаний.
  setQueries({
    contactCompanyIds: setQueryNumberArray(state.params.companyIds)
  });
};

const handleSelectContacts = (ids: number[]): void => {
  state.selectedIds = ids;
};

const openArchiveDialog = (): void => {
  if (!state.selectedIds.length || !canArchiveContacts.value) return;
  state.banDialogOpen = true;
};

const banContact = async (): Promise<void> => {
  await contactStore.bulkDeleteContactsById(state.selectedIds);
  state.selectedIds = [];
  state.banDialogOpen = false;
};
</script>

<style scoped>
.base_contacts__content {
  display: flex;
  gap: 13px;
  flex-direction: column;

  & .base_contacts__content__table {
    border-radius: 5px;
    background-color: var(--table-surface);
    padding: 12px;
  }

  & .base_contacts__content__buttons {
    display: flex;
    justify-content: end;
    gap: 10px;
    margin-top: 15px;
    height: 40px;
  }
}

.base_contacts__content__table {
  height: calc(100vh - 330px);
}

@media screen and (width <= 1000px) {
  .base_contacts__content {
    display: grid;
    & .base_contacts__content__filter {
      width: 100%;
    }
    & .base_contacts__content__table {
      width: calc(100vw - 265px);
    }
  }
}
</style>
