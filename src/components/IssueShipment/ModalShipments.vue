<template>
  <ModalRight
    class="modal-shipments"
    data-tour-id="ModalShipments-Main"
    width="1735px"
    :data-testid="props.dataTestid"
    :is-error="state.isMainFetchError"
    :loader="state.loader"
    :open="props.open"
    @unmount-close="handleCloseModal"
    @unmount-end-animation="finishClose"
    @unmount-refresh="loadData"
  >
    <div
      v-if="state.getOneShipments"
      id="print-content"
      class="modal-shipments-component"
    >
      <BaseTitle
        class="modal-shipments-component__heading"
        :data-testid="`${props.dataTestid}-OrderTitle`"
        @unmount-support="startThisTour"
      >
        Заказ {{ state.pretterNumberOrder }}
        <span
          v-if="!!state.selectProduct?.attention"
          class="warning-block"
          :data-testid="`${props.dataTestid}-Warning-Block`"
        >
          <YIcon height="24" name="alert-triangle" width="24" />
        </span>
      </BaseTitle>
      <div
        class="modal-shipments-component__info"
        :data-testid="`${props.dataTestid}-Shipments-Info`"
      >
        <div
          class="modal-shipments-component__info__left"
          :data-testid="`${props.dataTestid}-ShipmentsInfo-Left`"
        >
          <ShipmentsHeader
            data-tour-id="ModalShipments-OrderDetails"
            :data-testid="`${props.dataTestid}-ShipmentsHeader`"
          />

          <div
            class="modal-shipments-component__info__left__content"
            :data-testid="`${props.dataTestid}-ShipmentsInfoLeft-Content`"
          >
            <div
              class="complectaion_block"
              data-tour-id="ModalShipments-Specification"
              :data-testid="`${props.dataTestid}-Content-ComplectationKit`"
            >
              <ShipmentComplect
                in-editor
                :data-testid="`${props.dataTestid}-ShipmentCompect`"
                :kol="state.getOneShipments.kol"
                :select-product="state.selectProduct"
              />
            </div>
            <div
              class="file_content"
              data-tour-id="ModalShipments-MediaFiles"
              :data-testid="`${props.dataTestid}-FileContent`"
            >
              <h3 :data-testid="`${props.dataTestid}-AttachFile-Title`">
                Медиа файлы
              </h3>
              <AttachFileComponent
                v-model="state.getOneShipments.documents"
                :data-testid="`${props.dataTestid}-AttachFile-Title`"
              />
            </div>
          </div>
          <ModalHistoryAction
            :data-testid="`${props.dataTestid}-ModalHistoryAction`"
            :entity-id="state.getOneShipments?.id"
            :name="state.historyActionName"
            :open="state.actionModal"
            :type="ActionEntityTypes.shipment"
            @unmount-close="state.actionModal = false"
          />
        </div>

        <div
          class="modal-shipments-component__info__right"
          :data-testid="`${props.dataTestid}-ComponentInfo-Right`"
        >
          <div
            class="attachments-section"
            :data-testid="`${props.dataTestid}-Attachments-Section`"
          >
            <div data-tour-id="ModalShipments-Product">
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Attachments-Product`"
                >Изделие:</span
              >
              <YTooltip
                v-if="state.selectProduct?.is_custom"
                hint="Кастомное изделие"
                position="top-center"
                :data-testid="`${props.dataTestid}-Attachments-Tooltip`"
              >
                <div
                  class="custom-icon"
                  :data-testid="`${props.dataTestid}-Attachments-Icon`"
                >
                  КИ
                </div>
              </YTooltip>
              <span
                v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
                class="link break-all"
                :data-testid="`${props.dataTestid}-Product-Name`"
                @click="handleOpenProduct"
                >{{ state.getOneShipments.product?.name }}
              </span>
            </div>
            <div
              data-tour-id="ModalShipments-Buyer"
              :data-testid="`${props.dataTestid}-Company`"
            >
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Company-Title`"
                >Покупатель:</span
              >
              <span
                v-permission-disabled="COMPANIES_VIEW_PERMISSION"
                class="link break-all"
                :data-testid="`${props.dataTestid}-Company-Name`"
                @click="handleOpenBuyer"
                >{{ state.getOneShipments.company?.name }}</span
              >
            </div>
            <div
              data-tour-id="ModalShipments-Basis"
              :data-testid="`${props.dataTestid}-Base`"
            >
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Base-Title`"
                >Основание:</span
              >
              <span
                class="link break-all"
                :data-testid="`${props.dataTestid}-Base-Link`"
                @click="handleOpenModalDocument"
                >{{ toShortText(state.getOneShipments.base) }}</span
              >
            </div>
            <div
              data-tour-id="ModalShipments-Manager"
              :data-testid="`${props.dataTestid}-Manager`"
            >
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Manager-Title`"
                >Менеджер:</span
              >
              <span :data-testid="`${props.dataTestid}-Manager-Link`">{{
                state.getOneShipments.managers?.login
              }}</span>
            </div>
          </div>
          <div
            class="description-section"
            :data-testid="`${props.dataTestid}-Description`"
          >
            <h3 :data-testid="`${props.dataTestid}-Description-Title`">
              Примечание
            </h3>
            <YTextarea
              v-model="state.getOneShipments.description"
              class="description-section__textearea"
              data-tour-id="ModalShipments-Note"
              maxlength="250"
              placeholder="Отсутсвует"
              readonly
              :data-testid="`${props.dataTestid}-Description-Textarea`"
            />
          </div>
          <YButton
            class="history-btn"
            data-tour-id="ModalShipments-History"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryAction`"
            @click="historyAction"
            >История изменений</YButton
          >
        </div>
      </div>

      <div
        class="table-section"
        :data-testid="`${props.dataTestid}-TableSection`"
      >
        <div
          v-if="
            (state.childrens?.length || state.isChildrenFetchError) &&
            state.getOneShipments?.id
          "
          :data-testid="`${props.dataTestid}-Childrens`"
        >
          <h4 :data-testid="`${props.dataTestid}-Childrens-Title`">
            {{
              !props.shipmentSclad
                ? 'Позиции по Счету:'
                : 'Остальные позиции по заказу'
            }}
          </h4>
          <ShipmentsTable
            ref="orderTable"
            data-tour-id="ModalShipments-OrderPositions"
            in-modal
            :enable-selecting="props.shipmentSclad"
            :is-fetch-error="state.isChildrenFetchError"
            :parent-id="
              state.getOneShipments?.parent_id ||
              state.getOneShipments?.id ||
              null
            "
            :selected-columns="selectedOrderColumns"
            :shipments="state.childrens"
            @select="shipments => (state.selectedShipments = shipments)"
            @unmount-refresh="loadChildren"
          />
          <div class="shipment-full-info__export-actions no-print">
            <HtmlTablePrintControl
              v-if="props.shipmentSclad"
              button-size="small"
              class="print-button"
              data-tour-id="ModalShipments-PrintOrder"
              print-target="#print-content"
              selection-key="components/IssueShipment/ModalShipments:print"
              type="outline"
              right-modal
              :column-definitions="ShipmentExcelExportColumnDefinitions"
              :data-testid="`${props.dataTestid}-HandlePrint`"
              :disabled="
                state.loader ||
                state.isMainFetchError ||
                state.isChildrenFetchError ||
                !orderTable ||
                orderTable.isExcelExportDisabled
              "
              :print-action="printShipments"
            />

            <TableExcelExportControl
              button-type="outline"
              data-tour-id="ModalShipments-ExcelOrder"
              disabled-reason="Сначала загрузите позиции заказа"
              selection-key="components/IssueShipment/ModalShipments:excel"
              right-modal
              :column-definitions="ShipmentExcelExportColumnDefinitions"
              :create-request="createOrderExcelRequest"
              :data-testid="`${props.dataTestid}-OrderExcelExport`"
              :disabled="
                state.loader ||
                state.isMainFetchError ||
                state.isChildrenFetchError ||
                !orderTable ||
                orderTable.isExcelExportDisabled
              "
              @selection-change="selectedOrderColumns = $event"
            />
          </div>
        </div>
      </div>

      <YButton
        v-if="props.shipmentSclad && state.childrens.length"
        class="add-button"
        data-tour-id="ModalShipments-AddPositions"
        size="small"
        :data-testid="`${props.dataTestid}-AddButton`"
        :disabled="!state.selectedShipments.length"
        @click="handleAddShipment"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="plus" width="16" />
        </template>
        Добавить
      </YButton>

      <div
        v-if="state.addedShipments.length"
        id="selected-print-content"
        class="table-section selected"
        :data-testid="`${props.dataTestid}-SelectFromOrder`"
      >
        <div :data-testid="`${props.dataTestid}-SelectFromOrder-Wrapper`">
          <h4 :data-testid="`${props.dataTestid}-SelectFromOrder-Title`">
            Выбранные на отгрузку
          </h4>

          <ShipmentsTable
            ref="selectedTable"
            data-tour-id="ModalShipments-SelectedPositions"
            delete-icon
            enable-selecting
            in-modal
            :data-testid="`${props.dataTestid}-ShipmentsTable`"
            :parent-id="
              state.getOneShipments?.parent_id ||
              state.getOneShipments?.id ||
              null
            "
            :selected-columns="selectedShipmentColumns"
            :shipments="state.addedShipments"
            @delete="handleDeleteShipment"
          />
          <div class="shipment-full-info__export-actions no-print">
            <HtmlTablePrintControl
              v-if="props.shipmentSclad"
              button-size="small"
              class="print-button"
              data-tour-id="ModalShipments-PrintSelected"
              print-target="#selected-print-content"
              selection-key="components/IssueShipment/ModalShipments:print:2"
              type="outline"
              right-modal
              :column-definitions="ShipmentExcelExportColumnDefinitions"
              :data-testid="`${props.dataTestid}-HandlePrintSelected`"
              :disabled="!state.addedShipments.length"
              :print-action="printSelectedShipments"
            />

            <TableExcelExportControl
              button-type="outline"
              data-tour-id="ModalShipments-ExcelSelected"
              disabled-reason="Сначала загрузите выбранные позиции"
              selection-key="components/IssueShipment/ModalShipments:excel:2"
              right-modal
              :column-definitions="ShipmentExcelExportColumnDefinitions"
              :create-request="createSelectedExcelRequest"
              :data-testid="`${props.dataTestid}-SelectedExcelExport`"
              :disabled="
                state.loader ||
                state.isMainFetchError ||
                !selectedTable ||
                selectedTable.isExcelExportDisabled
              "
              @selection-change="selectedShipmentColumns = $event"
            />
          </div>
        </div>
      </div>

      <ModalProduct
        :id="state.getOneShipments.product?.id"
        :data-testid="`${props.dataTestid}-ModalProduct`"
        :open="state.openModalProduct"
        @unmount-close="unmountCloseModal"
      />

      <ModalCompany
        :id="state.getOneShipments.company?.id"
        view-only
        :data-testid="`${props.dataTestid}-ModalCompany`"
        :open="state.openModalBuyer"
        @close="unmountCloseModal"
      />

      <ModalOpenFile
        :data-testid="`${props.dataTestid}-ModalOpenFile`"
        :open="state.openModalBase"
        :parametrs="state.baseFile"
        @unmount-close="handleCloseModalDocument"
      />

      <ModalShComlit
        :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.getOneShipments.id}`"
        :open="state.showShipModal"
        :selected-shipments="state.addedShipments"
        :shipments-id="state.getOneShipments.id"
        @close="handleCloseShComlit"
      />
    </div>
    <div v-if="props.shipmentSclad" class="base-modal__section-button-return">
      <YButton
        data-tour-id="ModalShipments-Cancel"
        type="outline"
        :data-testid="`${props.dataTestid}-CancelButton`"
        @click="handleCloseModal"
      >
        Отменить
      </YButton>
      <YButton
        data-tour-id="ModalShipments-Ship"
        :data-testid="`${props.dataTestid}-ReturnButton-AddedShipment`"
        :disabled="!state.addedShipments.length"
        @click="handleShip"
        >Отгрузить</YButton
      >
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { useTour } from '@/extensions/use-tour';
import { modalShipmentsTour } from './modal-shipments.tour';
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на номер заказа в левой колонке "Заказ покупателя на задач на отгрузку"
 */

import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import ShipmentsHeader from '@/components/IssueShipment/ShipmentsHeader.vue';
import { computed, reactive, ref, watch } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { IModalShipmentsProps } from '@/components/IssueShipment/interfaces/interfaces';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ShipmentComplect from '@/components/IssueShipment/ShipmentComplect.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable.vue';
import { ActionEntityTypes, ModelShipments } from '@pksep/zod-shared';
import { isAbortError, showMessage, toShortText } from '@/utils';
import { IModalShipmentsEmit } from '@/components/IssueShipment/interfaces/interfaces';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';
import ModalRight from '@/UI/ModalRight.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  ShipmentExcelExportColumnDefinitions,
  type CreateExcelExportDtoZodType
} from '@pksep/zod-shared';
import { isClientError } from '@pksep/reqi';
import { usePermissionsStore } from '@/stores/permissions';
import {
  COMPANIES_VIEW_PERMISSION,
  PRODUCTS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';

const { startThisTour } = useTour('modal-shipments-tour', modalShipmentsTour);
const shipmentsStore = useShipmentStore();
const permissionsStore = usePermissionsStore();
const props = withDefaults(defineProps<IModalShipmentsProps>(), {});
const emit = defineEmits<IModalShipmentsEmit>();
const state = reactive({
  shComplits: [],
  formData: new FormData(),
  baseFormData: new FormData(),
  itemFiles: null,
  openModalProduct: false,
  openModalBuyer: false,
  openModalBase: false,
  baseFile: null,
  historyActionName: computed(() => [
    {
      key: 'Номер заказа:',
      value: state.getOneShipments?.number_order
    }
  ]),
  documentsData: [],
  listCbed: [],
  listDetal: [],
  materialList: [],
  listPokDet: [],
  selectProduct: null,
  loader: false,
  isMainFetchError: false,
  isChildrenFetchError: false,
  childrens: [],
  buyer: null,
  actionModal: false,
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  showShipModal: false,
  selectedShipments: [],
  addedShipments: [],
  pretterNumberOrder: computed(() => {
    if (!state.getOneShipments || !state.getOneShipments?.number_order)
      return '';

    return state.getOneShipments.number_order;
  })
});

const unmountCloseModal = (): void => {
  state.openModalProduct = false;
  state.openModalBuyer = false;
};

const handleOpenProduct = (): void => {
  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;
  state.openModalProduct = true;
};

const handleOpenBuyer = (): void => {
  if (!permissionsStore.canRequirement(COMPANIES_VIEW_PERMISSION)) return;
  state.openModalBuyer = true;
};

const handleCloseModal = (): void => {
  emit('unmount-close');
};

const handleOpenModalDocument = (): void => {
  state.baseFile = state.getOneShipments.documents.find(
    sh => sh.name === state.getOneShipments.base
  );
  if (state.baseFile) {
    state.openModalBase = true;
  }
};

const handleCloseModalDocument = (): void => {
  state.baseFile = null;
  state.openModalBase = false;
};

const historyAction = (): void => {
  state.actionModal = true;
};

const handleAddShipment = (): void => {
  state.addedShipments = [...state.addedShipments, ...state.selectedShipments];
  state.childrens = state.childrens.filter(
    sh => !state.addedShipments.some(a => a.id === sh.id)
  );
  state.selectedShipments = [];
};

const handleDeleteShipment = (shipment: ModelShipments): void => {
  state.addedShipments = state.addedShipments.filter(a => a.id !== shipment.id);
  state.childrens.push(shipment);
};

const handleShip = (): void => {
  state.showShipModal = true;
};

/** Обновляет карточку и уведомляет таблицу после успешной отгрузки позиций. */
const handleCloseShComlit = async (changed: boolean): Promise<void> => {
  state.showShipModal = false;

  if (!changed) return;

  // Внешняя таблица загружает фактические количества независимо от карточки.
  emit('shipment-dispatched');
  await loadData();
};

/**
 * Загружает основной заказ, необходимый для отображения модального окна.
 * @param id Идентификатор заказа покупателя.
 */
const loadShipment = async (id: number): Promise<boolean> => {
  // Сохраняем основную сущность и производные данные до повторного запроса.
  const snapshot = {
    shipment: shipmentsStore.getOneShipments,
    selectProduct: state.selectProduct,
    listCbed: state.listCbed,
    listDetal: state.listDetal,
    listPokDet: state.listPokDet,
    materialList: state.materialList,
    specificationList: state.specificationList
  };

  // Сбрасываем ошибку всего модального окна только перед основным запросом.
  state.isMainFetchError = false;

  try {
    // Выполняем основной запрос заказа с текущим идентификатором модалки.
    const result = await shipmentsStore.fetchAllShipmentsById(id);

    if (!result) {
      // Пустой ответ основного запроса отображаем на все модальное окно.
      state.isMainFetchError = true;
      return false;
    }

    // Обновляем основную сущность только после успешного ответа.
    shipmentsStore.setOneShipment(result);
    state.selectProduct = result.product;
    state.listCbed = state.selectProduct?.listCbed || [];
    state.listDetal = state.selectProduct?.listDetal || [];
    state.listPokDet = state.selectProduct?.listPokDet || [];
    state.materialList = state.selectProduct?.materialList || [];

    // Формируем спецификацию локально после получения основной сущности.
    state.specificationList = [];
    state.specificationList = state.listCbed
      .map(cbed => {
        return {
          ...cbed,
          quantity: cbed.quantity * result.kol,
          type: ActionEntityTypes.cbed
        };
      })
      .concat(
        state.listDetal.map(detal => {
          return {
            ...detal,
            quantity: detal.quantity * result.kol,
            type: ActionEntityTypes.detal
          };
        })
      );
    return true;
  } catch (error) {
    // Восстанавливаем основную сущность и производные данные после ошибки.
    shipmentsStore.setOneShipment(snapshot.shipment);
    state.selectProduct = snapshot.selectProduct;
    state.listCbed = snapshot.listCbed;
    state.listDetal = snapshot.listDetal;
    state.listPokDet = snapshot.listPokDet;
    state.materialList = snapshot.materialList;
    state.specificationList = snapshot.specificationList;

    // Отмененный запрос не отображаем как ошибку модального окна.
    if (isAbortError(error)) return false;

    // Ошибка основного запроса скрывает содержимое всего модального окна.
    state.isMainFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение API через общий helper.
      showMessage('', error.message, 'e');
      return false;
    }

    return false;
  }
};

/**
 * Загружает связанные позиции заказа с отдельной ошибкой таблицы.
 */
const loadChildren = async (): Promise<boolean> => {
  // Сохраняем текущие строки таблицы до повторного запроса.
  const snapshot = {
    shComplits: state.shComplits,
    childrens: state.childrens
  };

  // Сбрасываем только ошибку таблицы связанных позиций.
  state.isChildrenFetchError = false;

  if (!state.getOneShipments?.id) {
    // Отсутствие основной сущности отображаем только внутри таблицы.
    state.isChildrenFetchError = true;
    return false;
  }

  try {
    // Используем родительский идентификатор для получения всех позиций заказа.
    const shipmentId =
      state.getOneShipments.parent_id || state.getOneShipments.id;

    const shipmentWithChildren = await shipmentsStore.fetchIncludesFolderSh({
      id: shipmentId,
      includes: ['childrens']
    });

    if (!shipmentWithChildren) {
      // Пустой ответ дочернего запроса отображаем только в таблице.
      state.isChildrenFetchError = true;
      return false;
    }

    // Заменяем строки таблицы только после успешного ответа.
    state.shComplits = shipmentWithChildren.sh_complits || [];
    state.childrens = [
      shipmentWithChildren,
      ...(shipmentWithChildren.childrens || [])
    ];
    return true;
  } catch (error) {
    // Восстанавливаем предыдущие строки таблицы после ошибки.
    state.shComplits = snapshot.shComplits;
    state.childrens = snapshot.childrens;

    // Отмененный запрос не отображаем как ошибку таблицы.
    if (isAbortError(error)) return false;

    // Ошибка дочернего запроса относится только к таблице позиций.
    state.isChildrenFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение API через общий helper.
      showMessage('', error.message, 'e');
      return false;
    }

    return false;
  }
};

/**
 * Инициализирует основной заказ и таблицу связанных позиций.
 */
const loadData = async (): Promise<void> => {
  // Не запускаем загрузку без идентификатора заказа.
  if (!props.idShipments) {
    handleCloseModal();
    return;
  }

  // Показываем loader на время полной загрузки модального окна.
  state.loader = true;

  try {
    // Не выполняем дочерний запрос после ошибки основного заказа.
    if (!(await loadShipment(props.idShipments))) return;

    // Связанные позиции имеют собственный флаг ошибки таблицы.
    if (await loadChildren()) {
      // Очищаем локальный выбор только после успешной полной загрузки.
      state.addedShipments = [];
      state.selectedShipments = [];
    }
  } finally {
    // Гарантированно скрываем loader после завершения инициализации.
    state.loader = false;
  }
};

const orderTable = ref<InstanceType<typeof ShipmentsTable> | null>(null);
const selectedTable = ref<InstanceType<typeof ShipmentsTable> | null>(null);
const selectedOrderColumns = ref<Set<string>>(new Set());
const selectedShipmentColumns = ref<Set<string>>(new Set());
const createOrderExcelRequest = (
  columns: string[]
): CreateExcelExportDtoZodType => {
  if (!orderTable.value) throw new Error('Таблица заказа ещё не загружена');
  return orderTable.value.createExcelExportRequest(columns);
};
const createSelectedExcelRequest = (
  columns: string[]
): CreateExcelExportDtoZodType => {
  if (!selectedTable.value)
    throw new Error('Выбранные позиции ещё не загружены');
  return selectedTable.value.createExcelExportRequest(columns);
};

/**
 * Печатает прежнее представление остальных позиций заказа.
 */
const printShipments = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    columnSelection,
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Остальные позиции по заказу',
    font_size: '10pt',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });
};

/**
 * Печатает прежнее представление выбранных позиций отгрузки.
 */
const printSelectedShipments = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    columnSelection,
    printable: 'selected-print-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Выбранные на отгрузку',
    font_size: '10pt',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });
};

/**
 * Сбрасывает состояние модального окна
 */
const reset = (): void => {
  state.shComplits = [];
  state.formData = new FormData();
  state.baseFormData = new FormData();
  state.itemFiles = null;
  state.openModalProduct = false;
  state.openModalBuyer = false;
  state.openModalBase = false;
  state.baseFile = null;
  state.documentsData = [];
  state.listCbed = [];
  state.listDetal = [];
  state.materialList = [];
  state.listPokDet = [];
  state.selectProduct = null;
  state.loader = false;
  state.isMainFetchError = false;
  state.isChildrenFetchError = false;
  state.childrens = [];
  state.buyer = null;
  state.actionModal = false;
  state.showShipModal = false;
  state.selectedShipments = [];
  state.addedShipments = [];
};

/** Сохраняет содержимое при выезде и очищает его только после закрытия. */
const finishClose = (): void => {
  if (props.open) return;
  reset();
  emit('unmount-end-animation');
};

watch(
  () => props.open,
  async () => {
    if (!props.idShipments) {
      handleCloseModal();
      return;
    }
    if (props.open) {
      await loadData();
    } else {
      reset();
    }
    state.openModal = props.open;
  },
  { immediate: true }
);
</script>

<style scoped>
.modal-shipments-component {
  box-sizing: border-box;
  margin-bottom: 30px;

  & .modal-shipments-component__heading {
    --base-title-font-size: 20px;

    :deep(.base-title__title) {
      font-weight: 700;
      line-height: 24.2px;
    }

    & .warning-block {
      float: none;
      margin: 0;
    }
  }

  & h3 {
    margin: 0;
    font-weight: 700;
    font-size: 20px;
    line-height: 24.2px;
  }

  & .modal-shipments-component__info {
    display: flex;
    gap: 20px;
    margin-top: 15px;

    & .modal-shipments-component__info__left {
      width: 960px;
      flex-shrink: 0;

      & .modal-shipments-component__info__left__content {
        display: flex;
        margin-top: 20px;
        gap: 20px;

        & .complectaion_block {
          width: 510px;
          align-self: flex-start;
          box-sizing: border-box;
          padding: 15px;
          background-color: var(--surface-input-secondary);
          border-radius: 10px;

          :deep(table.table-yui-kit th.table-yui-kit__th:nth-child(1)),
          :deep(table.draggable-table td.table-yui-kit__td:nth-child(1)) {
            width: 50px;
          }

          :deep(table.table-yui-kit th.table-yui-kit__th:nth-child(4)),
          :deep(table.draggable-table td.table-yui-kit__td:nth-child(4)) {
            width: 50px;
          }

          :deep(table.table-yui-kit th.table-yui-kit__th:nth-child(5)),
          :deep(table.draggable-table td.table-yui-kit__td:nth-child(5)) {
            width: 50px;
          }
        }

        & .file_content {
          width: Max(400px, 100%);
          align-self: flex-start;
          box-sizing: border-box;
          padding: 15px;
          background-color: var(--surface-input-secondary);
          border-radius: 10px;

          & .attach-file-component {
            background-color: transparent;
          }

          & h3 {
            margin: 0 0 10px;
            font-weight: 400;
            font-size: 18px;
            line-height: 21.78px;
            letter-spacing: 0;
          }
        }
      }
    }

    & .modal-shipments-component__info__right {
      & .attachments-section {
        padding: 20px;
        border-radius: 5px;
        background-color: var(--surface-input-secondary);
        display: grid;
        gap: 20px;

        & > div {
          display: flex;
          gap: 10px;

          & .title {
            font-weight: 400;
            font-size: 16px;
            line-height: 19.36px;
          }

          & .custom-icon {
            font-weight: 700;
            font-size: 12px;
            line-height: 0;
            color: var(--text-secondary);
            background-color: var(--border-table);
            width: 24px;
            height: 22px;
            border-radius: 5px;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-shrink: 0;
            margin-left: -5px;
          }

          & .link {
            font-weight: 400;
            font-size: 14px;
            line-height: 16.94px;
            text-decoration: underline;

            & .vertical_middle {
              margin-left: 10px;
            }
          }
        }
      }

      & .description-section {
        margin-top: 20px;

        & h3 {
          font-weight: 400;
          font-size: 18px;
          line-height: 21.78px;
          margin-bottom: 10px;
        }
      }

      & .history-btn {
        margin-top: 20px;
        height: 40px;
      }
    }
  }

  & .table-section {
    margin-top: 20px;
    background-color: var(--surface-input-secondary);
    border-radius: 5px;
    padding: 15px;

    &.selected {
      margin-top: 15px;
    }

    & h4 {
      margin: 0 0 10px;
      font-weight: 400;
      font-size: 18px;
      line-height: 21.78px;
    }

    & .shipments-content {
      background: transparent;
      padding: 0;
    }
  }

  & .add-button {
    margin-top: 10px;
    margin-left: auto;
  }

  :deep(.description-section .input-yui-kit) {
    --surface-overlay: var(--surface-input-secondary);
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  position: sticky;
  bottom: 30px;
  height: 80px;
  margin-inline: 30px;
  border-radius: 10px;
  z-index: 9;
}

.shipment-full-info__export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;

  :deep(.table-excel-export-control__button) {
    height: 40px;
  }
}

@media print {
  .modal-shipments-component__heading :deep(.base-title__icon) {
    display: none;
  }
}

.description-section__textearea {
  color: #09101d;
}
</style>
