<template>
  <CrmWorkspace :host="host" />
  <ModalListContact
    v-if="picker?.kind === 'contact'"
    single
    data-testid="CrmContactPicker"
    @change="selectContacts"
    @unmount="cancelPicker"
  />
  <ModalListCompany
    v-if="picker?.kind === 'company'"
    single
    :default-companies="[]"
    data-testid="CrmCompanyPicker"
    @change="selectCompanies"
    @unmount="cancelPicker"
  />
  <ModalListProduct
    v-if="picker?.kind === 'product'"
    :default-product="null"
    data-testid="CrmProductPicker"
    @change="selectProduct"
    @unmount="cancelPicker"
  />
</template>

<script setup lang="ts">
import { markRaw, onUnmounted, shallowRef } from 'vue';
import { CrmWorkspace, type CrmWorkspaceHost } from '@pksep/crm-client';
import '@pksep/erp-widgets/styles';
import '@pksep/crm-client/styles';
import type { CrmReference } from '@pksep/crm-contracts';
import type {
  ModelCompany,
  ModelContact,
  ModelProduct
} from '@pksep/zod-shared';
import { useAuthStore } from '@/stores/auth';
import ModalListContact from '@/components/Contact/ModalListContact.vue';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';
import ModalListProduct from '@/components/BaseProduct/ModalListProduct.vue';
import CrmComments from './CrmComments.vue';
import CrmAttributeControl from './CrmAttributeControl.vue';
import CrmHistoryFeed from './CrmHistoryFeed.vue';
import CrmDescription from './CrmDescription.vue';
import CrmExcelExport from './CrmExcelExport.vue';
import CrmContactLink from './CrmContactLink.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TaskBoardViewSwitch from '@/views/TaskBoard/TaskBoardViewSwitch.vue';
import TaskCard from '@/views/TaskBoard/TaskCard.vue';
import TaskBoardFilters from '@/views/TaskBoard/TaskBoardFilters.vue';
import TaskDetailLayout from '@/views/TaskBoard/TaskDetailLayout.vue';
import TaskDetailHeader from '@/views/TaskBoard/TaskDetailHeader.vue';
import TaskAttributeRow from '@/views/TaskBoard/TaskAttributeRow.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import type { CrmPickerState } from './interface/crm-host';
import { useTour } from '@/extensions/use-tour';
import { crmHostTour } from './crm-host.tour';

const auth = useAuthStore();
const picker = shallowRef<CrmPickerState | null>(null);
const { startThisTour } = useTour('crm-workspace', crmHostTour);

/** Отмена выбора не создаёт и не изменяет справочник ERP. */
function cancelPicker(): void {
  picker.value?.resolve(null);
  picker.value = null;
}

/** Открывает штатное окно выбора и возвращает только ссылку на выбранную запись. */
function choose(kind: CrmPickerState['kind']): Promise<CrmReference | null> {
  cancelPicker();

  return new Promise(resolve => {
    picker.value = { kind, resolve };
  });
}

/** Возвращает один контакт из штатного окна ERP в одиночном режиме. */
function selectContacts(rows: ModelContact[]): void {
  const value = rows.length === 1 ? rows[0] : undefined;
  picker.value?.resolve(value ? { id: value.id, label: value.initial } : null);
  picker.value = null;
}

/** Возвращает компанию из существующей базы ERP. */
function selectCompanies(rows: ModelCompany[]): void {
  const value = rows.length === 1 ? rows[0] : undefined;
  picker.value?.resolve(value ? { id: value.id, label: value.name } : null);
  picker.value = null;
}

/** Возвращает изделие, не создавая для CRM второй каталог продукции. */
function selectProduct(value: ModelProduct | null): void {
  picker.value?.resolve(value ? { id: value.id, label: value.name } : null);
  picker.value = null;
}

const host: CrmWorkspaceHost = {
  currentUserId: (): number => Number(auth.getAuth?.id),
  selectContact: (): Promise<CrmReference | null> => choose('contact'),
  selectCompany: (): Promise<CrmReference | null> => choose('company'),
  selectProduct: (): Promise<CrmReference | null> => choose('product'),
  commentsComponent: markRaw(CrmComments),
  pageComponent: markRaw(BasePage),
  titleComponent: markRaw(BaseTitle),
  tableSortComponent: markRaw(TableThSort),
  viewSwitchComponent: markRaw(TaskBoardViewSwitch),
  exportComponent: markRaw(CrmExcelExport),
  contactComponent: markRaw(CrmContactLink),
  taskCardComponent: markRaw(TaskCard),
  boardFiltersComponent: markRaw(TaskBoardFilters),
  recordLayoutComponent: markRaw(TaskDetailLayout),
  recordHeaderComponent: markRaw(TaskDetailHeader),
  attributeRowComponent: markRaw(TaskAttributeRow),
  attributeControlComponent: markRaw(CrmAttributeControl),
  tagsSelectComponent: markRaw(TaskTagsSelect),
  descriptionComponent: markRaw(CrmDescription),
  historyComponent: markRaw(CrmHistoryFeed),
  copyText: (value: string): Promise<void> =>
    copyToClipboard(value, 'Ссылка', 'скопирована'),
  onHelp: startThisTour,
  onUnauthorized: (): void => auth.handleUnauthorized()
};

onUnmounted(cancelPicker);
</script>
