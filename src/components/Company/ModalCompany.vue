<template>
  <ModalRight
    v-bind="props"
    class="right-menu-modal"
    data-tour-id="ModalCompany-Main"
    width="1121px"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    @unmount-close="closeModal"
    @unmount-refresh="loadCompany"
    @unmount-support="startThisTour"
  >
    <template #title>
      <span data-tour-id="ModalCompany-Title">
        <template v-if="!state.isEdit">
          Подробная информация о компании
        </template>

        <template v-else-if="state.action === ActionsEnum.create">
          Создание подробной информации о компании
        </template>

        <template v-else>
          Редактирование подробной информации о компании
        </template>
      </span>
    </template>
    <div
      v-if="state.entity"
      class="company-modal"
      :data-testid="`${props.dataTestid}-Company`"
    >
      <div
        id="company-content"
        class="company-modal-content"
        :data-testid="`${props.dataTestid}-ModalContent`"
      >
        <div class="company-modal-content__header">
          <div
            class="company-modal-content__header-cell"
            :data-testid="`${props.dataTestid}-ModalCompany-Heading`"
          >
            <YButton
              class="company-modal-content__info__left__history-button no-print"
              size="small"
              type="outline"
              :data-testid="`${props.dataTestid}-ModalCompany-Button`"
              :data-tour-id="props.id ? 'ModalCompany-History' : undefined"
              @click="state.historyModal = true"
            >
              История изменений
            </YButton>

            <div
              v-if="state.isEdit"
              class="company-modal-content__inputs__attention"
              :data-testid="`${props.dataTestid}-ModalCompany-Attention`"
            >
              <div
                class="company-modal-content__checkbox-wrapper company-modal-content__checkbox-wrapper_gap"
              >
                <label
                  class="company-modal-content__inputs__attention__label"
                  for="attention"
                  :data-testid="`${props.dataTestid}-Attention-Label`"
                >
                  Выделить в поиске
                </label>

                <YCheckbox
                  id="attention"
                  v-model="state.entity.attention"
                  data-tour-id="ModalCompany-Attention"
                  :data-testid="`${props.dataTestid}-Attention-Checkbox`"
                />
              </div>
            </div>
          </div>

          <div
            class="company-modal-content__header-cell"
            :data-testid="`${props.dataTestid}-ModalContentRight-Heading`"
          >
            <div
              class="company-modal-content__checkbox-wrapper"
              :data-testid="`${props.dataTestid}-Heading-Buyers`"
            >
              <label
                for="provider"
                :data-testid="`${props.dataTestid}-Provider-Paragraph`"
              >
                Поставщик
              </label>
              <YCheckbox
                id="provider"
                data-tour-id="ModalCompany-Provider"
                :data-testid="`${props.dataTestid}-Provider-Checkbox`"
                :disabled="!state.isEdit"
                :model-value="
                  state.entity.type.includes(EnumCompanyType.provider)
                "
                @update:model-value="toggleType(EnumCompanyType.provider)"
              />
            </div>

            <div
              class="company-modal-content__checkbox-wrapper"
              :data-testid="`${props.dataTestid}-Buyer`"
            >
              <label
                for="buyer"
                :data-testid="`${props.dataTestid}-Buyer-Title`"
              >
                Покупатель
              </label>
              <YCheckbox
                id="buyer"
                data-tour-id="ModalCompany-Buyer"
                :data-testid="`${props.dataTestid}-Buyer-Checkbox`"
                :disabled="!state.isEdit"
                :model-value="state.entity.type.includes(EnumCompanyType.buyer)"
                @update:model-value="toggleType(EnumCompanyType.buyer)"
              />
            </div>

            <div
              class="company-modal-content__checkbox-wrapper"
              :data-testid="`${props.dataTestid}-Diler`"
            >
              <label
                for="dealer"
                :data-testid="`${props.dataTestid}-Diler-Paragraph`"
              >
                Дилер
              </label>
              <YCheckbox
                id="dealer"
                data-tour-id="ModalCompany-Dealer"
                :data-testid="`${props.dataTestid}-Diler-Checkbox`"
                :disabled="!state.isEdit"
                :model-value="
                  state.entity.type.includes(EnumCompanyType.dealer)
                "
                @update:model-value="toggleType(EnumCompanyType.dealer)"
              />
            </div>
          </div>
        </div>

        <div
          class="company-modal-content__info"
          :data-testid="`${props.dataTestid}-ModalCompany-Info`"
        >
          <div
            class="company-modal-content__info__right"
            :data-testid="`${props.dataTestid}-ModalContent-Right`"
          >
            <div
              class="short-information__informations"
              :data-testid="`${props.dataTestid}-ShortInformation-Inofrmation`"
            >
              <div
                class="company-modal-content__inputs short-information__information"
                :data-testid="`${props.dataTestid}-ShortInformation-Inputs`"
              >
                <div
                  data-tour-id="ModalCompany-Name"
                  :data-testid="`${props.dataTestid}-ShortInformation-Name`"
                >
                  <span
                    class="short-information__information-title"
                    :data-testid="`${props.dataTestid}-Name-Title`"
                    >Наименование:</span
                  >
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.entity.name"
                    class="initial short-information__information-input minor"
                    placeholder="Введите Наименование"
                    :data-testid="`${props.dataTestid}-Name-Input`"
                  />
                  <div
                    v-else
                    class="short-information__information-text"
                    :data-testid="`${props.dataTestid}-entity-Name`"
                  >
                    <span>{{ state.entity.name }}</span>
                  </div>
                </div>
                <div
                  data-tour-id="ModalCompany-Inn"
                  :data-testid="`${props.dataTestid}-Inn`"
                >
                  <span
                    class="short-information__information-title"
                    :data-testid="`${props.dataTestid}-Inn-Title`"
                    >ИНН:</span
                  >
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.entity.inn"
                    class="initial short-information__information-input minor"
                    placeholder="Введите ИНН"
                    :data-testid="`${props.dataTestid}-Inn-Input`"
                  />
                  <div
                    v-else
                    class="short-information__information-text"
                    :data-testid="`${props.dataTestid}-Text-Object`"
                  >
                    <span :data-testid="`${props.dataTestid}-Object-Text`">{{
                      state.entity.inn
                    }}</span>
                  </div>
                </div>
                <div
                  data-tour-id="ModalCompany-Kpp"
                  :data-testid="`${props.dataTestid}-Kpp`"
                >
                  <span
                    class="short-information__information-title"
                    :data-testid="`${props.dataTestid}-Kpp-Title`"
                    >КПП:</span
                  >
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.entity.cpp"
                    class="initial short-information__information-input minor"
                    placeholder="Введите КПП"
                    :data-testid="`${props.dataTestid}-Kpp-Input`"
                  />
                  <div
                    v-else
                    class="short-information__information-text"
                    :data-testid="`${props.dataTestid}-Kpp-Object`"
                  >
                    <span :data-testid="`${props.dataTestid}-Object-Kpp`">{{
                      state.entity.cpp
                    }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div :data-testid="`${props.dataTestid}-Requistes`">
              <h4
                data-tour-id="ModalCompany-Requisites"
                :data-testid="`${props.dataTestid}-Requistes-Title`"
              >
                Реквизиты
              </h4>
              <RequisiteTable
                v-model="state.entity.requisites"
                :data-testid="`${props.dataTestid}-Requistes-Table`"
                :editable="state.isEdit"
                :selected-excel-columns="selectedExcelColumns"
              />
            </div>

            <div :data-testid="`${props.dataTestid}-Contacts`">
              <h4
                data-tour-id="ModalCompany-Contacts"
                :data-testid="`${props.dataTestid}-Contacts-Title`"
              >
                Контакты
              </h4>
              <AttachContactComponent
                v-model="state.entity.contacts"
                :data-testid="`${props.dataTestid}-AttachContactComponent`"
                :editable="state.isEdit"
                :selected-excel-columns="selectedExcelColumns"
              />
            </div>
          </div>

          <div
            class="company-modal-content__info__left"
            :data-testid="`${props.dataTestid}-ModalCompany-InfoLeft`"
          >
            <h4>Примечание</h4>

            <YTextarea
              v-model="state.entity.description"
              class="company-modal-content__info__left__textarea initial"
              data-tour-id="ModalCompany-Note"
              placeholder="Введите примечание"
              :data-testid="`${props.dataTestid}-Textarea`"
              :readonly="!state.isEdit"
            />

            <section :data-testid="`${props.dataTestid}-MediaSlider`">
              <h4
                data-tour-id="ModalCompany-Files"
                :data-testid="`${props.dataTestid}-MediaSlider-Title`"
              >
                Медиа файлы
              </h4>
              <AttachFileComponent
                v-model="state.entity.documents"
                permission-resource="files.attachments.company"
                :data-testid="`${props.dataTestid}-AttachFileComponent`"
                :editable="state.isEdit"
              />
            </section>
          </div>
        </div>

        <div
          v-if="state.entity.type.length > 0"
          class="company-modal-content__orders"
          :data-testid="`${props.dataTestid}-CompanyOrders-Wrapper`"
        >
          <CompanyOrders
            :key="`company-orders-${props.id || 0}-${state.ordersRefreshKey}`"
            v-model:export-filters="excelDeliveryFilters"
            :company-id="props.id || null"
            :data-testid="`${props.dataTestid}-CompanyOrders`"
            :refresh-key="state.ordersRefreshKey"
            :selected-excel-columns="selectedExcelColumns"
            :type="state.entity.type"
            @unmount-select-delivery="unmountSelectDelivery"
          />

          <div
            v-if="!state.isEdit"
            class="company-modal-content__orders__buttons no-print"
            :data-testid="`${props.dataTestid}-CompanyOrders-Buttons`"
          >
            <YButton
              v-permission-disabled="
                WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.archive
              "
              data-tour-id="ModalCompany-ArchiveDelivery"
              size="small"
              type="primary"
              :data-testid="`${props.dataTestid}-Buttons-ArchiveDelivery`"
              :disabled="isDisabledArchiveDelivery"
              @click="state.deliveryBanDialogOpen = true"
            >
              <template #left-icon>
                <YIcon height="16" name="archive" width="16" />
              </template>
              Архив
            </YButton>
          </div>
        </div>

        <div
          class="company-modal-content__attachment"
          :data-testid="`${props.dataTestid}-Attachment-Select`"
        >
          <SelectAttachment
            v-model="state.entity"
            v-model:export-filters="excelSuppliedFilters"
            :data-testid="`${props.dataTestid}-SelectAttachment`"
            :editable="state.isEdit"
            :selected-excel-columns="selectedExcelColumns"
            @unmount="unmountAttachment"
          />
        </div>
      </div>
    </div>

    <template #bottom>
      <div
        v-if="!state.isEdit"
        class="company-modal__buttons no-print"
        :data-testid="`${props.dataTestid}-Company-Buttons`"
      >
        <YButton
          data-tour-id="ModalCompany-Close"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-Cancel`"
          @click="closeModal"
          >Отменить</YButton
        >
        <YButton
          data-tour-id="ModalCompany-Button-Pechat-4"
          :data-testid="`${props.dataTestid}-Buttons-Print`"
          @click="handlePrint"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>

          Печать
        </YButton>

        <TableExcelExportControl
          v-if="props.open"
          button-size="medium"
          button-type="outline"
          data-tour-id="ModalCompany-ExcelExport"
          selection-key="components/Company/ModalCompany:excel"
          right-modal
          :column-definitions="CompanyCardExcelColumnDefinitions"
          :create-request="createExcelRequest"
          :data-testid="`${props.dataTestid}-ExcelExport`"
          :disabled="Boolean(excelDisabledReason)"
          :disabled-reason="excelDisabledReason"
          @selection-change="selectedExcelColumns = $event"
        />
        <YButton
          v-if="!props.viewOnly"
          v-permission-disabled="{
            resource: 'catalog.companies',
            action: 'update'
          }"
          class="position-right"
          data-tour-id="ModalCompany-Edit"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-Edit`"
          :disabled="!canUpdateCompany"
          @click="state.isEdit = true"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
      </div>

      <div
        v-else
        class="company-modal__buttons"
        :data-testid="`${props.dataTestid}-Companies-Buttons`"
      >
        <YButton
          data-tour-id="ModalCompany-CancelEdit"
          type="outline"
          :data-testid="`${props.dataTestid}-CompaniesButtons-Cancel`"
          @click="cancelEdit"
          >Отменить</YButton
        >

        <YButton
          v-permission-disabled="{
            resource: 'catalog.companies',
            action: state.action === ActionsEnum.create ? 'create' : 'update'
          }"
          data-tour-id="ModalCompany-Save"
          :data-testid="`${props.dataTestid}-CompaniesButtons-Save`"
          @click="saveCompany"
          >Сохранить</YButton
        >

        <YButton
          v-permission-disabled="{
            resource: 'catalog.companies',
            action: 'archive'
          }"
          class="position-right"
          type="outline"
          :data-testid="`${props.dataTestid}-CompaniesButtons-Remove`"
          :data-tour-id="props.id ? 'ModalCompany-Archive' : undefined"
          @click="state.banDialogOpen = true"
        >
          <template v-slot:left-icon>
            <YIcon height="18" name="archive" width="18" /> </template
          >Архив</YButton
        >
      </div>
    </template>

    <ModalConfirm
      :open="state.deliveryBanDialogOpen"
      @unmount-close="state.deliveryBanDialogOpen = false"
      @unmount-confirm="banDelivery"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести выбранную поставку в архив?
      </template>
    </ModalConfirm>

    <ModalConfirm
      :open="state.banDialogOpen"
      @unmount-close="state.banDialogOpen = false"
      @unmount-confirm="banCompany"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести в архив “Компания”?
      </template>
    </ModalConfirm>

    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state?.entity?.id"
      :name="state.historyActionName"
      :open="state.historyModal"
      :type="ActionEntityTypes.company"
      @unmount-close="state.historyModal = false"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalCompanyTour } from './modal-company.tour';
import { computed, onUnmounted, reactive, ref, watch } from 'vue';
import {
  IAttachmentList,
  IModalCompany,
  IModalCompanyEmit,
  IModalCompanyEntity
} from '@/components/Company/interfaces/interface';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import RequisiteTable from '@/components/Contact/RequisiteTable.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import AttachContactComponent from '@/components/Contact/AttachContactComponent.vue';
import SelectAttachment from '@/components/Company/SelectAttachment.vue';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import {
  EnumCompanyType,
  CompanyCardExcelColumnDefinitions,
  CompanyDeliveryFiltersSchema,
  CompanySuppliedFiltersSchema,
  CreateCompanyCardExcelExportSchema,
  ExcelExportReportType,
  EnumRequisitesType,
  EnumStatusOrder,
  ModelCompany,
  ModelDocuments,
  CreateCompanyDtoZodType,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import { ActionEntityTypes } from '@pksep/zod-shared';
import CompanyOrders from '@/components/Company/CompanyOrders.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { printSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import useDelivery from '@/api/delivery';
import { isAbortError, showMessage } from '@/utils';
import { usePermissionsStore } from '@/stores/permissions';
import { WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { isClientError } from '@pksep/reqi';
import useCompany from '@/api/company';

const props = withDefaults(defineProps<IModalCompany>(), {
  viewOnly: false,
  dataTestid: 'ModalCompany'
});

const emits = defineEmits<IModalCompanyEmit>();
const {
  fetchOneCompany,
  fetchIncludesCompany,
  fetchCreateCompany,
  fetchUpdateCompany,
  fetchDeleteCompany
} = useCompany();
const permissionsStore = usePermissionsStore();
const { fetchBannedDelivery } = useDelivery();
const excelDeliveryFilters = ref(CompanyDeliveryFiltersSchema.parse({}));
const excelSuppliedFilters = ref(CompanySuppliedFiltersSchema.parse({}));
const isLoadingCompany = ref(false);
const selectedExcelColumns = ref(new Set<string>());
const excelDisabledReason = computed(() =>
  isLoadingCompany.value ||
  state.isFetchError ||
  !state.company?.id ||
  state.company.id !== props.id
    ? 'Сначала загрузите сохранённую компанию'
    : ''
);

/** Передаёт только ID компании и текущие фильтры, без содержимого формы. */
const createExcelRequest = (columns: string[]) =>
  CreateCompanyCardExcelExportSchema.parse({
    reportType: ExcelExportReportType.companyCard,
    columns,
    filters: {
      companyId: props.id,
      deliveries: excelDeliveryFilters.value,
      supplied: excelSuppliedFilters.value
    }
  });

/** Печатает карточку компании в прежнем формате. */
const handlePrint = (): void => {
  const style = document.createElement('style');
  style.textContent = `
    .no-print { display: none !important; }
  `;
  document.head.appendChild(style);

  printSafely({
    printable: 'company-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Компания'
  });
  style.remove();
};

/** Определяет доступность перехода к редактированию компании. */
const canUpdateCompany = computed<boolean>(() =>
  permissionsStore.can('catalog.companies', 'update')
);

const state = reactive({
  company: null as IModalCompanyEntity | null,
  entity: null as IModalCompanyEntity | null,
  isFetchError: false,
  banDialogOpen: false,
  deliveryBanDialogOpen: false,
  isEdit: false,
  action: ActionsEnum.update,
  historyModal: false,
  historyActionName: computed(() => []),
  ordersRefreshKey: 0,
  selectedDelivery: null as IModelDeliveriesExtended | null
});

/** Нормализует API-модель компании для локальной формы модального окна. */
const normalizeCompanyEntity = (company: ModelCompany): IModalCompanyEntity => {
  // Заполняем optional include-поля пустыми массивами для безопасной работы формы.
  return {
    ...company,
    type: company.type ?? [],
    contacts: company.contacts ?? [],
    documents: company.documents ?? [],
    materials: company.materials ?? [],
    equipments: company.equipments ?? [],
    instruments: company.instruments ?? [],
    inventary: company.inventary ?? []
  };
};

/** Обрабатывает штатные ошибки запросов компании. */
const handleKnownCompanyError = (error: unknown): boolean => {
  if (isAbortError(error)) {
    // Отменённый запрос не отображаем как ошибку интерфейса.
    return true;
  }

  if (isClientError(error)) {
    // Показываем сообщение только для клиентской ошибки.
    showMessage('', error.message, 'e');
    return true;
  }

  // Неизвестную ошибку должен обработать вызывающий сценарий.
  return false;
};

const isDisabledArchiveDelivery = computed<boolean>(
  () =>
    !permissionsStore.canRequirement(
      WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.archive
    ) ||
    !state.selectedDelivery?.id ||
    Boolean(state.selectedDelivery?.ban) ||
    ![EnumStatusOrder.overdue, EnumStatusOrder.ordered].includes(
      state.selectedDelivery?.status_computed || null
    )
);

/** Загружает основную компанию и её включения. */
const loadCompany = async (): Promise<void> => {
  // Не выполняем загрузку в режиме создания.
  if (!props.id) return;
  isLoadingCompany.value = true;
  // Сохраняем текущую сущность для восстановления после ошибки обновления.
  const previousEntity = state.entity;
  // Сохраняем исходную компанию для восстановления после ошибки обновления.
  const previousCompany = state.company;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  try {
    // Сначала загружаем базовую сущность, затем include.
    const company = await fetchOneCompany(props.id);
    if (!company) {
      state.isFetchError = true;
      return;
    }
    const includes = await fetchIncludesCompany(props.id, [
      'documents',
      'instruments',
      'materials',
      'equipments',
      'inventary',
      'contacts'
    ]);

    if (!includes) {
      // Пустой include-ответ отображаем как ошибку основной загрузки модалки.
      state.isFetchError = true;
      return;
    }

    // Объединяем базовую компанию и связанные сущности локально.
    state.company = normalizeCompanyEntity({
      ...company,
      ...includes
    } as ModelCompany);
    // Создаём независимую редактируемую копию локальной компании.
    state.entity = JSON.parse(JSON.stringify(state.company));
    state.ordersRefreshKey += 1;
    state.selectedDelivery = null;
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.entity = previousEntity;
    state.company = previousCompany;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    isLoadingCompany.value = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (!props.open) {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
      return;
    }
    if (!permissionsStore.can('catalog.companies', 'view')) {
      state.entity = null;
      state.isEdit = false;
      closeModal();
      return;
    }
    if (props.id) {
      // В режиме просмотра и редактирования загружаем компанию.
      await loadCompany();
    } else {
      state.action = ActionsEnum.create;
      state.isEdit = true;
      state.company = null;
      state.entity = {
        name: '',
        inn: '',
        cpp: '',
        description: '',
        type: [],
        ban: false,
        attention: false,
        requisites: [
          {
            title: {
              type: EnumRequisitesType.phone
            },
            value: ''
          },
          {
            title: {
              type: EnumRequisitesType.email
            },
            value: ''
          },
          {
            title: {
              type: EnumRequisitesType.telegram
            },
            value: ''
          },
          {
            title: {
              type: EnumRequisitesType.website
            },
            value: ''
          },
          {
            title: {
              type: EnumRequisitesType.addres
            },
            value: ''
          }
        ],
        documents: [],
        contacts: [],
        materials: [],
        equipments: [],
        instruments: [],
        inventary: []
      };
      state.selectedDelivery = null;
    }
  }
);

const closeModal = () => {
  emits('close');
  if (state.isEdit) {
    cancelEdit();
  }

  state.selectedDelivery = null;
  state.deliveryBanDialogOpen = false;
};

/** Сохраняет выбранные вложения в локальной сущности компании. */
const unmountAttachment = async (entity: IAttachmentList): Promise<void> => {
  if (!state.entity) return;

  state.entity.materials = entity.materials;
  state.entity.equipments = entity.equipments;
  state.entity.instruments = entity.instruments;
  state.entity.inventary = entity.inventary;
};

/** Отменяет редактирование и восстанавливает локальный снимок компании. */
const cancelEdit = (): void => {
  state.isEdit = false;
  if (state.action === ActionsEnum.create) {
    closeModal();
    return;
  }
  if (state.company) {
    // Восстанавливаем редактируемую копию из локального исходного снимка.
    state.entity = JSON.parse(JSON.stringify(state.company));
  }
};

/** Создаёт или обновляет компанию напрямую через API. */
const saveCompany = async (): Promise<void> => {
  if (!state.entity) return;

  const data: CreateCompanyDtoZodType = {
    name: state.entity.name,
    inn: state.entity.inn,
    cpp: state.entity.cpp,
    description: state.entity.description,
    attention: state.entity.attention,
    type: state.entity.type,
    requisites: state.entity.requisites,
    documentIds: state.entity.documents.map(item => item.id),
    contactIds: state.entity.contacts.map(item => item.id),
    materialIds: state.entity.materials.map(item => item.id),
    equipmentIds: state.entity.equipments.map(item => item.id),
    instrumentIds: state.entity.instruments.map(item => item.id),
    inventaryIds: state.entity.inventary.map(item => item.id)
  };

  try {
    let savedCompany: ModelCompany;

    if (state.action === ActionsEnum.create) {
      // Создаём компанию напрямую через API.
      savedCompany = await fetchCreateCompany(data);
      // Показываем успех только после ответа сервера.
      showMessage('Успешно', 'Компания успешно создана', 's');
    } else {
      if (!state.entity.id) {
        // Обновление невозможно без идентификатора локальной компании.
        showMessage('', 'Не удалось определить компанию для обновления', 'e');
        return;
      }

      const updatedData: UpdateCompanyDtoZodType & {
        documents: ModelDocuments[];
      } = {
        ...data,
        id: state.entity.id,
        documents: state.entity.documents
      };

      // Обновляем компанию напрямую через API.
      savedCompany = await fetchUpdateCompany(updatedData);
      // Показываем успех только после ответа сервера.
      showMessage('Успешно', 'Компания успешно обновлена', 's');
    }

    if (!savedCompany) {
      // Пустой ответ не считаем успешным сохранением компании.
      showMessage('', 'Не удалось сохранить компанию', 'e');
      return;
    }

    // Сохраняем ответ локально до закрытия модального окна.
    state.company = normalizeCompanyEntity({
      ...state.entity,
      ...savedCompany
    } as ModelCompany);
    state.entity = JSON.parse(JSON.stringify(state.company));
    // Уведомляем родителя через уже объявленное публичное событие.
    emits('unmount-update', savedCompany.id);
    // Завершаем режим редактирования перед закрытием без повторного cancel.
    state.isEdit = false;
    closeModal();
  } catch (error) {
    if (handleKnownCompanyError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  }
};

/**
 * Обрабатывает выбор поставки в таблице компании.
 * @param delivery
 */
const unmountSelectDelivery = (
  delivery: IModelDeliveriesExtended | null
): void => {
  // Сохраняем выбранную поставку для управления кнопкой Архив.
  state.selectedDelivery = delivery;
};

/**
 * Архивирует выбранную поставку поставщика.
 */
const banDelivery = async (): Promise<void> => {
  // Повторно проверяем право: оно могло измениться после открытия подтверждения.
  if (
    !permissionsStore.canRequirement(
      WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.archive
    )
  ) {
    state.deliveryBanDialogOpen = false;
    return;
  }
  // Если поставка не выбрана, просто закрываем confirm.
  if (!state.selectedDelivery?.id) {
    state.deliveryBanDialogOpen = false;
    return;
  }

  const deliveryId = state.selectedDelivery.id;
  try {
    const result = await fetchBannedDelivery(deliveryId);

    if (!result) {
      showMessage('', 'Произошла ошибка при архивировании поставки', 'e');
      return;
    }

    // Обновляем архивированную поставку в текущем списке,
    // чтобы строка осталась в таблице с новым статусом.
    state.selectedDelivery = {
      ...state.selectedDelivery,
      ...result
    };
    state.ordersRefreshKey += 1;

    showMessage('Успешно', 'Поставка успешно отправлена в архив', 's');
  } catch {
    showMessage('', 'Произошла ошибка при архивировании поставки', 'e');
  } finally {
    // Закрываем модальное подтверждение после завершения запроса.
    state.deliveryBanDialogOpen = false;
  }
};

/** Перемещает текущую компанию в архив напрямую через API. */
const banCompany = async (): Promise<void> => {
  if (!props.id) {
    // Без идентификатора архивирование компании невозможно.
    state.banDialogOpen = false;
    return;
  }

  try {
    // Архивируем текущую компанию напрямую через API.
    await fetchDeleteCompany(props.id);
    // Показываем успех только после ответа сервера.
    showMessage('Успешно', 'Компания успешно отправлена в архив', 's');
    // Уведомляем родителя через уже объявленное публичное событие.
    emits('unmount-update', props.id);
    // Очищаем локальные снимки архивированной компании.
    state.company = null;
    state.entity = null;
    // Закрываем модальное окно после успешного архивирования.
    closeModal();
  } catch (error) {
    if (handleKnownCompanyError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Закрываем confirm после любого результата запроса.
    state.banDialogOpen = false;
  }
};

/** Переключает тип компании в локальной редактируемой сущности. */
const toggleType = (type: EnumCompanyType): void => {
  if (!state.entity) return;

  const index = state.entity.type.indexOf(type);
  if (index === -1) {
    state.entity.type.push(type);
  } else {
    state.entity.type.splice(index, 1);
  }
};

onUnmounted(() => {
  closeModal();
});
const { startThisTour } = useTour('modal-company-tour', modalCompanyTour);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

h3,
h4,
p {
  margin: 0;
}

h4 {
  font-weight: 400;
  font-size: 18px;
  line-height: 21.78px;
}

.textarea-label {
  margin-top: 15px;
}

.right-menu-modal {
  display: grid;

  & .company-modal {
    width: 100%;
    height: 100%;

    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 30px;

    & .company-modal-content {
      outline: none;
      width: 100%;
      display: grid;
      align-content: start;

      & .company-modal-content__heading {
        & h3 {
          font-size: 20px;
        }
      }

      & .company-modal-content__info {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;

        & .company-modal-content__info__right {
          h4 {
            margin-top: 20px;
          }

          & .short-information__information-title {
            font-size: 16px;
            min-height: 32px;
          }

          & .short-information__information-text span {
            font-size: 16px;
          }
        }
      }

      & .company-modal-content__orders {
        margin-top: 20px;

        & .company-modal-content__orders__buttons {
          margin-top: 15px;
          display: flex;
          justify-content: flex-end;
        }
      }
    }
  }
}

.company-modal-content__info__left__textarea {
  margin-top: 10px;
  margin-bottom: 20px;
}

.company-modal__buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;

  & .position-right {
    position: absolute;
    right: 15px;
  }
}

.company-modal-content__inputs {
  margin-top: 34px;
  grid-auto-flow: row;
  justify-content: normal;
  background-color: var(--surface-input-secondary);
  border-radius: 8px;
  padding: 15px 20px;
  gap: 5px;
  width: 100%;
  min-height: 118px;

  & > div {
    display: flex;
    gap: 15px;
    align-items: center;

    &:has(.short-information__information-text) {
      align-items: start;
    }
  }
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

:deep(button.medium.outline-you-kit) {
  height: 50px;
}

/* Видимая высота соседних кнопок: 50 px содержимого и 2 px рамки. */
.company-modal__buttons :deep(.table-excel-export-control__button) {
  height: 52px;
}

:deep(table fieldset.input-yui-kit) {
  height: 32px;
}

:deep(.company-modal-content__inputs fieldset.input-yui-kit) {
  height: 32px;
  width: 100%;
}

:deep(
    .company-modal-content__inputs fieldset.input-yui-kit .input-yui-kit__input
  ) {
  padding-block: 0;
}

.company-modal-content__attachment {
  margin-top: 20px;
}

.short-information__information-input {
  background-color: var(--table-surface);
}

.company-modal-content__header,
.company-modal-content__header-cell {
  display: flex;
  gap: 20px;
}

.company-modal-content__header-cell {
  align-items: center;
}

.company-modal-content__header {
  justify-content: space-between;
  align-items: center;
}

.company-modal-content__checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 5px;
}

.company-modal-content__checkbox-wrapper_gap {
  gap: 10px;
}
</style>
