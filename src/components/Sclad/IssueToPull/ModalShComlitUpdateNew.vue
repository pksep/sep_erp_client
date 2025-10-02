<template>
  <ModalRight
    v-bind="props"
    width="1536px"
    class="modal-sh-complit-list"
    :loader="stateNew.loader"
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

const emits = defineEmits(['close']);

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

const init = async () => {
  state.loader = true;
  const res = await shipmentsStore.fetchShComplitById(props.complitId);

  stateNew.shComplit = res;
  state.date_shipments = res.date_shipments;
  // state.date_shipments_fakt = dateToFormat(res.date_shipments_fakt);
  stateNew.dateShipmentFact = new Date(
    convertUTCToLocal(res.date_shipments_fakt)
  );
  state.numberComplit = res.number_complit;

  // state.child = res.shipments;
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
  }

  stateNew.loader = false;
};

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
