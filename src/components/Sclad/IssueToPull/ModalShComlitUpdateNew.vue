<template>
  <ModalRight
    v-bind="props"
    width="1536px"
    class="modal-sh-complit-list"
    @unmount-close="closeModal"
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
            <div class="modal-sh-complit-list__number"></div>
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

            <YButton class="modal-sh-complit-list__button" size="little">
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
          />
        </ContrastBlock>

        <div class="modal-sh-complit-list__row">
          <ContrastBlock class="modal-sh-complit-list__block">
            <div class="modal-sh-complit-list__block-title">Медиа файлы</div>

            <AttachFileComponent
              class="modal-sh-complit-list__attachment"
              v-model="state.documentsData"
              editable
            />
          </ContrastBlock>

          <div class="modal-sh-complit-list__block">
            <div class="modal-sh-complit-list__block-title">
              Описание/Примечание
            </div>

            <YTextarea class="modal-sh-complit-list__textarea minor" />
          </div>
        </div>
      </div>
    </template>
  </ModalRight>
  <!-- <ModalShipments
    :open="state.isShowShipmentModal"
    :id-shipments="state.selectShipmentId"
    :data-testid="`ModalShComlitUpdate-Modal-Shipments${state.selectShipmentId}`"
    @unmount-close="unmountCloseShipmentsModal"
  />

  <ModalOpenFile
    :parametrs="state.docFiles"
    v-if="state.showModalFiles"
    :key="state.keyWhenModalGenerateFileOpen"
    :data-testid="`ModalShComlitUpdate-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
  />
  <ModalUsersList
    v-if="state.showModalUser"
    :get-one="true"
    :open-modal="state.showModalUser"
    @close="state.showModalUser = false"
    @unmount="unmount_user_modal"
    :data-testid="`ModalShComlitUpdate-ModalUsersList${state.keyModalUser}`"
  />
  <ModalListBuyer
    v-if="state.showCompanyModal"
    :default-buyer="state.selectedCompany"
    @unmount="state.showCompanyModal = false"
    @change="selectCompany"
    :data-testid="`${props.dataTestid}-ModalListCompany`"
  />

  <ModalCompany
    :open="state.openModalCompany"
    :id="state.selectedCompany?.id"
    @close="state.openModalCompany = false"
    :data-testid="`${props.dataTestid}-ModalCompany`"
    view-only
  /> -->
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Расход со склада
 * [DiscoveryConditions]:
 * Кликнул на " любую из 3 ячеейк (№, дата, Основание) первый ряд"
 */

/**
  * <div data-testid="ModalShComlitUpdate-Hiddens">
      <div class="block head_block" data-testid="ModalShComlitUpdate-HeadBlock">
        <div>
          <span
            style="display: flex; align-items: center; float: left"
            data-testid="ModalShComlitUpdate-DateShipmentSpan"
          >
            <span data-testid="ModalShComlitUpdate-DateShipmentLabel"
              >Дата фактический отгрузки:
            </span>

            <YCalendar
              @change="changeDatePicter"
              v-model="state.date_shipments_fakt"
              data-testid="ModalShComlitUpdate-DatePicterCustom"
            />
          </span>
          <span data-testid="ModalShComlitUpdate-ShipmentNumberLabel"
            >№ Отгрузки:
          </span>
          <input
            type="text"
            v-model="state.numberComplit"
            data-testid="ModalShComlitUpdate-ShipmentNumberInput"
          />
          <div>
            <span data-testid="ModalShComlit-Label-TransportCompany"
              >Транспортная компания:
            </span>
            <span
              v-if="state.selectedCompany"
              @click="state.openModalCompany = true"
              class="link"
              >{{ toShortText(state.selectedCompany?.name, 50) }}</span
            >
            <YButton
              size="small"
              class="select-company-button"
              @click="state.showCompanyModal = true"
              >Выбрать</YButton
            >
          </div>
        </div>
      </div>

      <div class="flex">
        <div class="flex_direction">
          <div>
            <h3 data-testid="ModalShComlitUpdate-NoteTitle">Примечание</h3>
            <textarea
              maxlength="250"
              v-model="state.description"
              data-testid="ModalShComlitUpdate-NoteTextarea"
            ></textarea>
          </div>
        </div>

        <AttachFileComponent
          v-model="state.documentsData"
          editable
          class="attachment"
        />
      </div>

      <div>
        <h3 data-testid="ModalShComlitUpdate-ShippedProductInfoTitle">
          Информация об отгруженном товаре
        </h3>
        <div class="table-scroll" data-testid="ModalShComlitUpdate-TableScroll">
          <table data-testid="ModalShComlitUpdate-ShippedProductTable">
            <thead data-testid="ModalShComlitUpdate-ShippedProductTableHead">
              <tr data-testid="ModalShComlitUpdate-ShippedProductTableHeadRow">
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadOrderNumber"
                >
                  № Заказа/подзаказа
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadOrderArticle"
                >
                  Артикул заказа/подзаказа
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadOrderName"
                >
                  Наименование заказа/подзаказа
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadProductName"
                >
                  Наименование изделия
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHead-Shipped-By-ShComplit"
                >
                  Отгружено по этой отгрузке
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHead-Shipped"
                >
                  Отгружено всего
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHead-Kol"
                >
                  Оставшееся количество
                </th>

                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadShipmentDate"
                >
                  Дата факт. отгрузки
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadExecutor"
                >
                  ФИО сборщика
                </th>
                <th
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadController"
                >
                  ФИО контроль
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalShComlitUpdate-ShippedProductTableBody">
              <tr
                @dblclick="() => openModalShipment(sh.id)"
                v-for="sh of state.child"
                :key="sh.id"
                class="td-row"
                :data-testid="`ModalShComlitUpdate-ShippedProductTableRow${sh.id}`"
              >
                <td
                  class="center"
                  data-testid="ModalShComlitUpdate-ShippedProductTableBodyOrderNumber"
                >
                  {{ sh.number_order }}
                </td>
                <!-- № Заказа/подзаказа -->
                <td
                  class="center"
                  data-testid="ModalShComlitUpdate-ShippedProductTableBodyOrderArticle"
                >
                  {{ sh?.product?.articl }}
                </td>
                <!-- Артикул заказа/подзаказа -->
                <td
                  class="center"
                  data-testid="ModalShComlitUpdate-ShippedProductTableBodyOrderName"
                >
                  {{ sh.base }}
                </td>
                <!-- Наименование заказа/подзаказа -->
                <td
                  data-testid="ModalShComlitUpdate-ShippedProductTableBodyProductName"
                >
                  {{ sh?.product?.name }}
                  <AlertTriangle
                    v-if="sh?.product?.attention"
                    :text="sh?.product?.description"
                  />
                  <DiscontinuedIcon v-if="sh?.product?.discontinued" />
                </td>
                <!-- Наименование изделия -->
                <td
                  class="center"
                  data-testid="ModalShComlitUpdate-shippedByShComplit"
                >
                  {{ sh.shippedByShComplit }}
                </td>
                <!--  Отгружено по этой отгрузке -->
                <td class="center" data-testid="ModalShComlitUpdate-shipped">
                  {{ sh.shipped }}
                </td>
                <!--  Отгружено по этой отгрузке -->
                <td class="center" data-testid="ModalShComlitUpdate-kol">
                  {{ sh.kol }}
                </td>
                <!--  Отгружено по этой отгрузке -->
                <td
                  class="center"
                  data-testid="ModalShComlitUpdate-ShippedProductTableBodyShipmentDate"
                >
                  {{ state.date_shipments_fakt }}
                </td>
                <!-- Дата факт. отгрузки -->
                <td
                  class="center cursor href"
                  @click.stop="selectUser('executor', sh.id)"
                  data-testid="ModalShComlitUpdate-ShippedProductTableBodyExecutor"
                >
                  {{ sh?.builder?.initial ? sh?.builder?.initial : 'Выбрать' }}
                </td>
                <!-- ФИО сборщика -->
                <td
                  class="center cursor href"
                  @click.stop="selectUser('controller', sh.id)"
                  data-testid="ModalShComlitUpdate-ShippedProductTableBodyController"
                >
                  {{
                    sh?.controller?.initial
                      ? sh?.controller?.initial
                      : 'Выбрать'
                  }}
                </td>
                <!-- ФИО контроль -->
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        class="container__out-btn-control"
        data-testid="ModalShComlitUpdate-ButtonControl"
      >
        <div
          class="btn-control out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalShComlitUpdate-ButtonControlButtons"
        >
          <button
            class="btn-status"
            @click="closeModal()"
            data-testid="ModalShComlitUpdate-ButtonControlCancel"
          >
            Отменить
          </button>
          <button
            class="btn-status"
            @click="combackComplit"
            data-testid="ModalShComlitUpdate-ButtonControlCancelShipment"
          >
            Отменить отгрузку
          </button>
          <button
            class="btn-status btn-black"
            @click="fetchUpdate"
            data-testid="ModalShComlitUpdate-ButtonControlUpdateShipment"
          >
            Внести изменения в отгрузку
          </button>
        </div>
      </div>
    </div>
  */

import { random } from 'lodash';
import { reactive, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import {
  IModalShComlitUpdateProps,
  IShippedItemGoods
} from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import {
  dateToFormat,
  EnumCompanyType,
  ModelShipments,
  ModelUser
} from '@sep-erp-server/zod-shared';
import { useCompanyStore } from '@/stores/company';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import ShippedGoodsTable from '@/components/Sclad/IssueToPull/ShippedGoodsTable.vue';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const companyStore = useCompanyStore();

const emits = defineEmits(['close']);

const props = withDefaults(defineProps<IModalShComlitUpdateProps>(), {});

const stateNew = reactive<{
  dateShipmentFact: Date | null;
  numberShipment: string;
  description: string;
  goods: IShippedItemGoods[];
}>({
  dateShipmentFact: null,
  description: '',
  numberShipment: '',
  goods: []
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

// const unmount_user_modal = data => {
//   if (!data) return false;
//   const shipmentInedx = state.child.findIndex(
//     shippedShipment => shippedShipment.id === state.selectShippedId
//   );

//   if (shipmentInedx !== -1) {
//     state.child[shipmentInedx][
//       state.typeOpen === 'executor' ? 'builder' : 'controller'
//     ] = data;
//   }

//   state.selectShippedId = null;
//   state.typeOpen = '';
//   state.keyModalUser = null;
// };

// const changeDatePicter = val => {
//   state.date_shipments_fakt = val;
// };

// const openModalShipment = (shipmentId: number): void => {
//   state.isShowShipmentModal = true;
//   state.selectShipmentId = shipmentId;
// };

// const unmountCloseShipmentsModal = (): void => {
//   state.isShowShipmentModal = false;
// };

const update = async () => {
  state.loader = true;
  const res = await shipmentsStore.fetchShComplitById(props.complitId);

  state.date_shipments = res.date_shipments;
  // state.date_shipments_fakt = dateToFormat(res.date_shipments_fakt);
  stateNew.dateShipmentFact = new Date(res.date_shipments_fakt);
  state.numberComplit = res.number_complit;

  // state.child = res.shipments;
  stateNew.goods = res.shipments.map(getGoodsItem);
  console.log(res);

  state.description = res.description;
  state.documentsData = res?.documents || [];
  state.selectedCompany = res.company;
  state.loader = false;
};

// const combackComplit = async () => {
//   if (!props.complitId) return showMessage('', 'Нет отгрузки', 'w');
//   const result = await shipmentsStore.fetchCombackComplit(props.complitId);
//   if (result) showMessage('', 'Статус Задачи на загрузку изменен.', 's');
//   else showMessage('', 'Не удалось поменять статус', 'e');

//   return closeModal(!!result);
// };

// const selectUser = (
//   type: 'executor' | 'controller',
//   shipmentId: number
// ): void => {
//   state.typeOpen = type;
//   state.selectShippedId = shipmentId;

//   state.showModalUser = true;
//   state.keyModalUser = random(1, 999);
// };

// const fetchUpdate = async () => {
//   const dm = new DateMethods();
//   const formData = new FormData();
//   formData.append('id', props.complitId);
//   formData.append('description', state.description);
//   const childrens = state.child.map(childShipment => {
//     return {
//       id: childShipment.id,
//       shipped: childShipment.shippedByShComplit,
//       builderId: childShipment.builder?.id || null,
//       controllerId: childShipment.controller?.id || null
//     };
//   });
//   formData.append('shippedShipments', JSON.stringify(childrens));
//   formData.append('company_id', state.selectedCompany?.id || '');
//   formData.append('numberComplit', state.numberComplit);
//   formData.append(
//     'date_shipments_fakt',
//     dm.formatToPostgresTimeFromat(dm.toJsDateFormat(state.date_shipments_fakt))
//   );
//   formData.append('docs', JSON.stringify(state.documentsData.map(d => d.id)));
//   const updateResult = await shipmentsStore.fetchCreateShUpdate(formData);
//   if (updateResult)
//     showMessage('', 'Обновление произошло успешно ' + state.numberComplit, 's');
//   else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');

//   return closeModal();
// };

const closeModal = (changed = false): void => {
  emits('close', changed);
};

// const selectCompany = (company: ModelCompany) => {
//   state.selectedCompany = company;
// };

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
    nameController: shipment.controller?.initial || '-',
    nameCollector: shipment?.builder?.initial || '-',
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

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.complitId) return closeModal();
      state.loader = true;
      await companyStore.fetchAllCompaniesPagination({
        filterByTypes: [EnumCompanyType.buyer]
      });

      await update();

      state.loader = false;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
/* .flex_direction {
  display: flex;
}
.flex_direction > div {
  width: 300px;
  margin-right: 30px;
} */
.attachment {
  /* width: 500px; */
}
/* .head_block * {
  margin: 5px;
}
.head_block > p {
  display: flex;
  align-items: center;
}
.head_block input {
  width: 90px;
}
.wh_50p {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.file_div {
  margin-top: 10px;
}

:deep(.file_div label) {
  padding: 15px;
  border: 1px solid transparent;
}

table {
  width: 100%;
  font-size: 14px;
}
textarea {
  width: 100%;
  height: 140px;
}
.out-btn-control {
  margin-top: 100px;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 70vw;
}
.left-block-modal {
  width: 30vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 70vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 30vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 70vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 30vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
} */

/* ----------------------------------------- */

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
  padding: 0;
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
}

.modal-sh-complit-list__attachment {
  display: flex;
}

.modal-sh-complit-list__attachment > *:first-child {
  flex: 1 0 50%;
}

.modal-sh-complit-list__attachment :deep(.slider-yui-kit__wrapper) {
  gap: 38px;
}

.modal-sh-complit-list__textarea {
}
</style>
