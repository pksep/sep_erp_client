<template>
  <CrmWorkspace :host="host" />
  <ModalListContact
    v-if="picker?.kind === 'contact'"
    data-testid="CrmContactPicker"
    single
    @change="selectContacts"
    @unmount="cancelPicker"
  />
  <ModalListCompany
    v-if="picker?.kind === 'company'"
    data-testid="CrmCompanyPicker"
    single
    :default-companies="[]"
    @change="selectCompanies"
    @unmount="cancelPicker"
  />
  <ModalListProduct
    v-if="picker?.kind === 'product'"
    data-testid="CrmProductPicker"
    :default-product="null"
    @change="selectProduct"
    @unmount="cancelPicker"
  />
</template>

<script setup lang="ts">
import { onUnmounted, shallowRef } from 'vue';
import CrmWorkspace from './components/CrmWorkspace.vue';
import type { CrmWorkspaceHost } from './interface/crm-workspace';
import '@pksep/erp-widgets/styles';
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
  copyText: (value: string): Promise<void> =>
    copyToClipboard(value, 'Ссылка', 'скопирована'),
  onHelp: startThisTour,
  onUnauthorized: (): void => {
    // Собственный 401 CRM ещё не доказывает завершение ERP-сессии.
    // Канонический refresh сам завершит её только при подтверждённом отказе.
    if (!auth.getAuth) return;

    void auth.refreshAuth().catch((): void => {
      // Ошибку операции показывает CRM; сетевой сбой оставляет ERP доступной.
    });
  }
};

onUnmounted(cancelPicker);
</script>
