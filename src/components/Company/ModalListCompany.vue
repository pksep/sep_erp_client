<template>
  <ModalRight
    class="modal-companies right-menu-modal"
    data-tour-id="ModalListCompany-Main"
    width="864px"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @unmount-close="closeModal"
    @unmount-support="startThisTour"
  >
    <template #title>
      <span data-tour-id="ModalListCompany-Title">Компании</span>
    </template>

    <template #default>
      <div
        class="modal-companies-content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <SelectCompanyTable
          :data-testid="`${props.dataTestid}-SelectCompanyTable`"
          :selected-companies="state.selectedCompanies"
          @select="selectCompany"
        />

        <YTable
          v-if="state.selectedCompanies.length > 0"
          class="modal-companies__table"
          data-tour-id="ModalListCompany-Selected"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <template #head>
            <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-TableRow`">
              <YTableTh
                class="table-yui-kit__th modal-companies__th colored"
                data-tour-id="ModalListCompany-Column-Naimenovanie-1"
                width="740"
                :data-testid="`${props.dataTestid}-Thead-Name`"
              >
                Наименование
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th modal-companies__th colored"
                data-tour-id="ModalListCompany-Column-Stolbec2-2"
                width="50"
                :data-testid="`${props.dataTestid}-Thead-CompanyId`"
              />
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              v-for="company of state.selectedCompanies"
              :key="company.id"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${company.id}`"
            >
              <YTableTd
                class="modal-companies__td"
                :data-testid="`${props.dataTestid}-Tbody-Name${company.id}`"
              >
                {{ company.name }}

                <AlertTriangle
                  v-if="company?.attention"
                  :text="company?.description"
                />
              </YTableTd>

              <YTableTd
                class="modal-companies__td"
                :data-testid="`${props.dataTestid}-Tbody-Company${company.id}`"
                @click="unselect(company.id)"
              >
                <div class="modal-companies__wrapper center">
                  <YIcon
                    class="modal-companies__trash"
                    height="24"
                    name="trash-small"
                    width="24"
                    :data-tour-id="
                      company.id === state.selectedCompanies[0]?.id
                        ? 'ModalListCompany-Remove'
                        : undefined
                    "
                  />
                </div>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
    </template>

    <template #bottom>
      <p v-if="props.single && state.selectedCompanies.length > 1" role="alert">
        Выберите одну компанию.
      </p>
      <div
        class="base-modal__section-button-return"
        :data-testid="`${props.dataTestid}-Footer-ButtonReturn`"
      >
        <YButton
          data-tour-id="ModalListCompany-Button-Otmenit-1"
          type="outline"
          :data-testid="`${props.dataTestid}-Button-Cancel`"
          @click="closeModal"
        >
          Отменить
        </YButton>
        <YButton
          data-tour-id="ModalListCompany-Button-Dobavit-2"
          :data-testid="`${props.dataTestid}-Button-Add`"
          :disabled="props.single && state.selectedCompanies.length !== 1"
          @click="unmountCompanies"
        >
          Добавить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalListCompanyTour } from './modal-list-company.tour';
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { reactive, watch } from 'vue';
import SelectCompanyTable from '@/components/Company/SelectCompanyTable.vue';
import type {
  IModalListCompanyProps,
  IModalListCompanyState
} from './interfaces/interface.ts';
import ModalRight from '@/UI/ModalRight.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { ModelCompany } from '@pksep/zod-shared';

const props = withDefaults(defineProps<IModalListCompanyProps>(), {
  defaultCompanies: () => [],
  dataTestid: 'ModalListCompany',
  open: true,
  single: false
});

const emits = defineEmits(['unmount', 'change']);

const state = reactive<IModalListCompanyState>({
  openModal: false,
  selectedCompanies: []
});

/** Сохраняет выбранные компании в штатном окне ERP. */
const selectCompany = (companies: ModelCompany[]): void => {
  state.selectedCompanies = [...companies];
};

watch(
  () => props.defaultCompanies,
  () => {
    state.selectedCompanies = props.defaultCompanies;
  }
);

/** Убирает выбор, не удаляя компанию. */
const unselect = (id: number): void => {
  state.selectedCompanies = state.selectedCompanies.filter(p => p.id !== id);
};

/** CRM использует одну компанию; прежние потребители сохраняют множественный выбор. */
const unmountCompanies = (): void => {
  if (props.single && state.selectedCompanies.length !== 1) return;
  emits('change', state.selectedCompanies);
  closeModal();
};

/** Отмена закрывает окно без записи данных ERP. */
const closeModal = (): void => {
  // ModalRight также отправляет событие закрытия при удалении компонента.
  if (!state.openModal) return;

  state.openModal = false;

  emits('unmount');
};

watch(
  () => props.open,
  (isOpen): void => {
    // Каждое открытие восстанавливает входной выбор компаний.
    if (isOpen) state.selectedCompanies = props.defaultCompanies;

    state.openModal = isOpen;
  },
  { immediate: true }
);

const { startThisTour } = useTour(
  'modal-list-company-tour',
  modalListCompanyTour
);
</script>

<style scoped>
.modal-companies {
  & .modal-companies-content {
    display: grid;
    justify-items: left;
    gap: 15px;

    & > h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
    }

    & > h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 400;
      line-height: 21.78px;
    }
  }
}

.modal-companies__content {
  position: relative;

  display: flex;
  flex-direction: column;
  gap: 30px;
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--surface-overlay);
  margin-bottom: 30px;
}

.base-modal__section-button-return {
  position: sticky;
  bottom: 30px;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.table-yui-kit {
  overflow: hidden;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

table.table-yui-kit td.table-yui-kit__td div.badges > div {
  margin: 0;
}

:deep(.select-company-table__table) {
  height: calc(100vh - 395px);
}

.modal-companies__table {
  max-width: 815px;
}
.modal-companies__th {
  height: 40px;
}

.modal-companies__trash {
  color: var(--status-error);
}

.modal-companies__td {
  --td-vertical-padding: 7px;
}
</style>
