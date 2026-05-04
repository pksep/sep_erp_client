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
            @update-company="unmountFilterByCompany"
            @update-params="unmountFilterParams"
            @update-types="unmountFilterTypes"
          />
        </div>
        <div>
          <TableContacts
            class="base_contacts__content__table"
            :params="state.params"
            @select="handleSelectContacts"
          />
          <div class="base_contacts__content__buttons">
            <YButton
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
              data-tour-id="BaseContact-Buttons-Archive"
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
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import TableContacts from '@/views/Contact/TableContacts.vue';
import { useContactsStore } from '@/stores/contacts';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelCompany } from '@pksep/zod-shared';
import { useTour } from '@/extensions/use-tour';
import { contactBaseTour } from './contactbase.tour';
import BaseContactFilter from './BaseContactFilter.vue';

const ModalContact = defineAsyncComponent(
  () => import('@/components/Contact/ModalContact.vue')
);
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

const authStore = useAuthStore();
const { startThisTour } = useTour('contact-base-tour', contactBaseTour);

const state = reactive({
  hasAccess: computed(() =>
    authStore.hasRoleAccess('contactBase', 'changeEverything')
  ),
  showModal: false,
  banDialogOpen: false,
  loader: false,
  selectedIds: [],
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    isFilteredByInboundSupplier: false,
    filterByTypes: [],
    companyIds: []
  }
});

const contactStore = useContactsStore();

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };
};

const unmountFilterParams = async (params: any): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };
};

const unmountFilterByCompany = async (
  companies: ModelCompany[]
): Promise<void> => {
  state.params.companyIds = companies.map(c => c.id);
};

const handleSelectContacts = (ids: number[]): void => {
  state.selectedIds = ids;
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
    background-color: var(--white);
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
