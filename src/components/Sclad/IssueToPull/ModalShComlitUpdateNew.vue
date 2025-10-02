<template>
  <ModalRight
    v-bind="props"
    width="1536px"
    class="modal-sh-complit-list"
    :loader="stateNew.loader"
    @unmount-close="closeModal"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title>Информация об отгрузке</template>

    <template #default>
      <div class="modal-sh-complit-list__content">
        <ContrastBlock class="modal-sh-complit-list__header">
          <div class="modal-sh-complit-list__label">
            <div
              class="modal-sh-complit-list__label-title modal-sh-complit-list__label-title_grey"
            >
              № отгрузки:
            </div>

            <div class="modal-sh-complit-list__number">
              {{ stateNew.numberComplit }}
            </div>
          </div>

          <div class="modal-sh-complit-list__delimitr" />

          <div class="modal-sh-complit-list__label">
            <div class="modal-sh-complit-list__label-title">
              Дата фактической отгрузки:
            </div>

            <YCalendar
              v-model="stateNew.dateShipmentFact"
              class="modal-sh-complit-list__calendar"
            />
          </div>

          <div class="modal-sh-complit-list__label">
            <div class="modal-sh-complit-list__label-title">
              Транспортная компания:
            </div>

            <div
              v-if="stateNew.company"
              class="modal-sh-complit-list__transport-company link"
            >
              {{ stateNew.company.name }}
            </div>

            <YButton
              class="modal-sh-complit-list__button"
              size="little"
              @click="handleClickCompanyChoose"
            >
              Выбрать
            </YButton>
          </div>
        </ContrastBlock>

        <ContrastBlock class="modal-sh-complit-list__block">
          <div class="modal-sh-complit-list__block-title">
            Информация об отгруженном товаре
          </div>

          <ShippedGoodsTable
            class="modal-sh-complit-list__table"
            :items="stateNew.goods"
            @unmount-change-user="unmountChooseUser"
          />
        </ContrastBlock>

        <div class="modal-sh-complit-list__row">
          <ContrastBlock class="modal-sh-complit-list__block">
            <div class="modal-sh-complit-list__block-title">Медиа файлы</div>

            <AttachFileComponent
              class="modal-sh-complit-list__attachment"
              v-model="stateNew.documents"
              editable
            />
          </ContrastBlock>

          <div class="modal-sh-complit-list__block">
            <div class="modal-sh-complit-list__block-title">
              Описание/Примечание
            </div>

            <YTextarea
              v-model="stateNew.description"
              class="modal-sh-complit-list__textarea minor"
            />
          </div>
        </div>
      </div>

      <Teleport to="body">
        <ModalListBuyer
          v-if="stateNew.isShowCompanyModal"
          :default-buyer="stateNew.company"
          @unmount="unmountCloseModal"
          @change="unmountChangeCompany"
          :data-testid="`${props.dataTestid}-ModalListCompany`"
        />
      </Teleport>
    </template>

    <template #bottom>
      <div class="modal-sh-complit-list__bottom">
        <div class="modal-sh-complit-list__buttons" />

        <div class="modal-sh-complit-list__buttons">
          <YButton
            class="modal-sh-complit-list__button"
            autofocus
            type="outline"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            class="modal-sh-complit-list__button"
            @click="handleClickSave"
          >
            Сохранить
          </YButton>
        </div>

        <div class="modal-sh-complit-list__buttons">
          <YButton class="modal-sh-complit-list__button">
            Отменить отгрузку
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Информация об отгрузке
 * [DiscoveryConditions]:
 * Кликнул на строку отгрзуки
 */

import { random } from 'lodash';
import { reactive, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import {
  IModalShComlitUpdateEmit,
  IModalShComlitUpdateProps,
  IShippedItemGoods,
  TShippedItemUser
} from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import {
  dateToFormat,
  dateToTimestampFormat,
  DtoEnumCompanyType,
  IShippedShipment,
  ModelCompany,
  ModelDocuments,
  ModelShComplit,
  ModelShipments,
  ModelUser
} from '@sep-erp-server/zod-shared';
import { useCompanyStore } from '@/stores/company';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import ShippedGoodsTable from '@/components/Sclad/IssueToPull/ShippedGoodsTable.vue';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import { showMessage } from '@/utils';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const companyStore = useCompanyStore();

const emits = defineEmits<IModalShComlitUpdateEmit>();

const props = withDefaults(defineProps<IModalShComlitUpdateProps>(), {});

const stateNew = reactive<{
  dateShipmentFact: Date | null;
  numberComplit: string;
  description: string;
  goods: IShippedItemGoods[];
  company: ModelCompany | null;
  isShowCompanyModal: boolean;
  shComplit: ModelShComplit | null;
  documents: ModelDocuments[];
  loader: boolean;
}>({
  dateShipmentFact: null,
  description: '',
  numberComplit: '',
  goods: [],
  company: null,
  isShowCompanyModal: false,
  shComplit: null,
  documents: [],
  loader: false
});

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  komplectGenerateKey: random(1, 999),
  showModalUser: false,
  keyModalUser: random(1, 999),
  selectShippedId: null,
  child: [],
  isShowShipmentModal: false,
  selectShipmentId: null,

  numberComplit: '',
  date_shipments: new Date().toLocaleDateString('ru-RU'),
  description: '',

  nameCheck: '',

  responsibleUser: null,
  createrUser: null,
  typeOpen: '',

  loader: false,
  childrens: [],
  buyer: null,
  documentsData: [],
  table_document_key: random(10, 999),
  date_shipments_fakt: new Date().toDateString(),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  openModalCompany: false,
  selectedCompany: null,
  showCompanyModal: false
});

/**
 * Обрабатывает смену пользователя для продукта
 *
 * Меняет в продукте информацию о сборщике или контролере
 * @param user
 */
const unmountChooseUser = (
  productId: number,
  user: ModelUser | null,
  type: TShippedItemUser
): void => {
  // ищем изменяемый продукт
  const item = stateNew.goods.find(item => item.productId === productId);

  // если нет, то выходим
  if (!item) return;

  if (type === 'collector') {
    if (user) {
      item.collectorUser = user;
      item.nameCollector = user.login;
    } else {
      item.collectorUser = null;
      item.nameCollector = '';
    }
  } else if (type === 'controller') {
    if (user) {
      item.nameController = user.login;
      item.controllerUser = user;
    } else {
      item.controllerUser = null;
      item.nameController = '';
    }
  }
};

const unmountCloseModal = (): void => {
  stateNew.isShowCompanyModal = false;
};

const unmountChangeCompany = (company: ModelCompany): void => {
  stateNew.company = company;
};

const handleClickCompanyChoose = (): void => {
  stateNew.isShowCompanyModal = true;
};

const handleClickSave = (): void => {
  console.log('click save');

  updateShipmentComplit();
};

const init = async () => {
  stateNew.loader = true;
  const res = await shipmentsStore.fetchShComplitById(props.complitId);

  stateNew.shComplit = res;
  stateNew.dateShipmentFact = new Date(
    convertUTCToLocal(res.date_shipments_fakt)
  );

  if (res.shipments) {
    stateNew.goods = res.shipments.map(getGoodsItem);
  }

  console.log(res);

  stateNew.description = res.description;
  stateNew.numberComplit = res.number_order;
  stateNew.documents = res?.documents || [];

  if (res.company) {
    stateNew.company = res.company;
  }
  stateNew.loader = false;
};

// const combackComplit = async () => {
//   if (!props.complitId) return showMessage('', 'Нет отгрузки', 'w');
//   const result = await shipmentsStore.fetchCombackComplit(props.complitId);
//   if (result) showMessage('', 'Статус Задачи на загрузку изменен.', 's');
//   else showMessage('', 'Не удалось поменять статус', 'e');

//   return closeModal(!!result);
// };

const closeModal = (): void => emits('unmount-close');
/**
 * Возвращает форматированный продукт отгрузки
 * @param shipment
 */
const getGoodsItem = (
  shipment: ModelShipments & {
    shippedByShComplit: number;
    shipped: number;
    controller: ModelUser;
    builder: ModelUser;
  }
): IShippedItemGoods => {
  return {
    id: shipment.id,
    productId: shipment.productId,
    dateFactShipment: dateToFormat(shipment.date_order),
    designation: shipment?.product?.articl || '-',
    collectorUser: shipment?.builder || null,
    nameController: shipment.controller?.login || null,
    controllerUser: shipment?.controller || null,
    nameCollector: shipment?.builder?.login || null,
    numberOrder: shipment.number_order,
    nameProduct: shipment?.product?.name || '-',
    nameOrder: shipment?.base || '-',
    remaining: shipment.kol,
    shippedByCurrentShipments: shipment.shippedByShComplit,
    totalShipped: shipment.shipped,
    attention: shipment?.product?.attention,
    description: shipment?.product?.description,
    discontinued: shipment?.product?.discontinued
  };
};

/**
 * Обновляет отгрузки
 */
const updateShipmentComplit = async (): Promise<void> => {
  if (!stateNew.shComplit) return;
  stateNew.loader = true;

  const formData = new FormData();

  const chilrenShipment = JSON.stringify(getShipmentsComplit());
  formData.append('id', stateNew.shComplit.id.toString());
  formData.append('company_id', stateNew.company.id.toString());
  formData.append(
    'date_shipments_fakt',
    dateToTimestampFormat(stateNew.dateShipmentFact.toString())
  );
  formData.append('description', stateNew.description);
  formData.append('numberComplit', stateNew.numberComplit);
  formData.append('docs', JSON.stringify(stateNew.documents.map(d => d.id)));
  formData.append('shippedShipments', chilrenShipment);

  const updateResult = await shipmentsStore.fetchCreateShUpdate(formData);

  if (updateResult) {
    showMessage(
      '',
      `Обновление ${stateNew.numberComplit} произошло успешно`,
      's'
    );

    emits('unmount-update', updateResult);
  }

  stateNew.loader = false;
};

/**
 * Возвращает список продуктов отгрузки для обновления отгрузки
 */
const getShipmentsComplit = (): IShippedShipment[] => {
  if (!stateNew.shComplit || !stateNew.goods.length) return;

  return stateNew.goods.map(shipment => ({
    id: shipment.id,
    builderId: shipment.collectorUser?.id || null,
    controllerId: shipment.controllerUser?.id || null,
    shipped: shipment.shippedByCurrentShipments
  }));
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.complitId) return closeModal();
      state.loader = true;
      await companyStore.fetchAllCompaniesPagination({
        filterByTypes: [DtoEnumCompanyType.buyer]
      });

      await init();

      state.loader = false;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.modal-sh-complit-list {
  color: var(--black3);
}

.modal-sh-complit-list__content,
.modal-sh-complit-list__header,
.modal-sh-complit-list__block {
  display: flex;
  flex-direction: column;
}

.modal-sh-complit-list__content {
  gap: 20px;
}

.modal-sh-complit-list__header {
  gap: 15px;
}

.modal-sh-complit-list__label {
  display: flex;
  gap: 10px;
  align-items: center;
}

.modal-sh-complit-list__label-title {
  flex-shrink: 0;
}
.modal-sh-complit-list__label-title_grey {
  color: var(--grey6);
}

.modal-sh-complit-list__number {
}

.modal-sh-complit-list__delimitr {
  height: 1px;
  width: 100%;
  background-color: var(--border-grey);
}

:deep(.modal-sh-complit-list__calendar button button) {
  display: none;
}

.modal-sh-complit-list__button {
}

.modal-sh-complit-list__block {
  gap: 10px;
}

.modal-sh-complit-list__block-title {
  color: var(--black);
  font-size: 18px;
}

.modal-sh-complit-list__table {
}

.modal-sh-complit-list__row {
  display: flex;
  gap: 15px;
}

.modal-sh-complit-list__row .modal-sh-complit-list__block:first-child {
  flex: 1 1 0;
}

.modal-sh-complit-list__row .modal-sh-complit-list__block:last-child {
  width: 442px;
  flex-grow: 0;
}

.modal-sh-complit-list__attachment {
  --background-attachment: var(--white);
  display: flex;
}

.modal-sh-complit-list__attachment:has(> *:nth-child(2)) > *:first-child {
  flex: 1 0 50%;
}

.modal-sh-complit-list__attachment:not(:has(> *:nth-child(2))) > *:first-child {
  width: 489px;
}

.modal-sh-complit-list__attachment :deep(.slider-yui-kit__wrapper) {
  gap: 38px;
}

.modal-sh-complit-list__textarea {
}

.modal-sh-complit-list__bottom,
.modal-sh-complit-list__buttons {
  display: flex;
}

.modal-sh-complit-list__bottom {
  justify-content: space-between;
}

.modal-sh-complit-list__buttons {
  flex: 1 1 0;
  display: flex;
  gap: 20px;
}

.modal-sh-complit-list__buttons:nth-child(2) {
  justify-content: center;
}

.modal-sh-complit-list__buttons:last-child {
  justify-content: flex-end;
}
</style>
