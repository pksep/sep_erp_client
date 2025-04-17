<template>
  <main class="base-company">
    <h3>База компаний</h3>
    <section class="base-company__content">
      <div class="base-company__content__filter">
        <h3>Фильтрация</h3>
        <div>
          <FilterType
            label="По типу:"
            placeholder="Тип:"
            is="companyType"
            @change="unmountFilterTypes"
          />
          <FilterByFeatures
            class="base-company__content__filter_component"
            @unmount="unmountFilterParams"
            label="По особенностям:"
            disable-sort-by-own
          />
          <div class="divider" />
          <FilterByAttachment
            @unmount="unmountFilterByAttachment"
            label="По поставке/покупке:"
          />
        </div>
      </div>
      <div>
        <div class="base-company__content__table">
          <TableCompany
            @select="handleSelectCompanies"
            :params="state.params"
          />
        </div>
        <div class="base-company__content__buttons">
          <YButton
            class="base-company__button"
            size="small"
            type="primary"
            @click="state.showModal = true"
          >
            <template v-slot:left-icon>
              <YIcon
                class="base-company__button-icon"
                width="16"
                height="16"
                name="plus16"
              />
            </template>
            Создать
          </YButton>
          <YButton
            size="small"
            type="primary"
            :disabled="!state.selectedIds.length"
            @click="state.banDialogOpen = true"
          >
            <template v-slot:left-icon>
              <YIcon width="16" height="16" name="archive" />
            </template>
            Архив
          </YButton>
        </div>
      </div>

      <ModalCompany v-if="state.showModal" @close="state.showModal = false" />

      <BanDialog
        :dialogOpen="state.banDialogOpen"
        name="компании"
        @ban="banCompanies"
        @cancel="() => (state.banDialogOpen = false)"
      />
    </section>

    <Loader v-if="state.loader" />
  </main>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import TableCompany from '@/views/Company/TableCompany.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import BanDialog from '@/UI/BanDialog.vue';
import { useCompanyStore } from '@/stores/company';
import FilterType from '@/UI/FilterType.vue';
import FilterByAttachment from '@/components/Company/FilterByAttachment.vue';
import { IFilterAttachmentList } from '@/components/Company/interfaces/interface';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';

const authStore = useAuthStore();
const state = reactive({
  hasAccess: computed(() =>
    authStore.hasRoleAccess('companyBase', 'changeEverything')
  ),
  showModal: false,
  banDialogOpen: false,
  loader: false,
  selectedIds: [],
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    filterByTypes: [],
    filterByEntities: {
      equipmentIds: [],
      instrumentIds: [],
      inventaryIds: [],
      materialIds: []
    }
  }
});

const companyStore = useCompanyStore();

const unmountFilterParams = async (params): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };
};

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };
};

const unmountFilterByAttachment = async (
  obj: IFilterAttachmentList
): Promise<void> => {
  state.params.filterByEntities.materialIds = obj.material.map(m => m.id);
  state.params.filterByEntities.equipmentIds = obj.equipment.map(e => e.id);
  state.params.filterByEntities.instrumentIds = obj.instrument.map(i => i.id);
  state.params.filterByEntities.inventaryIds = obj.inventary.map(i => i.id);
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
h3 {
  font-size: 18px;
  margin-top: 10px;
  margin-bottom: 15px;
}

.base-company__content {
  display: flex;
  gap: 13px;

  & .base-company__content__filter {
    flex-shrink: 0;
    width: 467px;
    height: min-content;
    border-radius: 5px;
    background-color: var(--white);
    padding: 20px;

    & > h3 {
      margin-top: 0;
    }

    & > div {
      display: grid;
      gap: 15px;
    }

    & .base-company__content__filter_component {
      flex-wrap: wrap;
      gap: 5px;
    }

    & .divider {
      width: 100%;
      height: 1px;
      background-color: var(--grey3);
    }
  }

  & .base-company__content__table {
    border-radius: 5px;
    background-color: var(--white);
    padding: 12px;
  }

  & .base-company__content__buttons {
    display: flex;
    justify-content: end;
    gap: 10px;
    margin-top: 15px;
    height: 40px;
  }
}

:deep(.base-company__button span:first-child) {
  display: flex;
  align-items: center;
}
</style>
