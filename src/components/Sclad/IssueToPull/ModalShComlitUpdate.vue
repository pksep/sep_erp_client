<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF()"
      data-testid="ModalShComlitUpdate-LeftDestroyModal"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalShComlitUpdate-RightDestroyModal"
    >
      <div :style="hiddens" data-testid="ModalShComlitUpdate-Hiddens">
        <h3 data-testid="ModalShComlitUpdate-Title-ShipmentInfo">
          Информация об Отгрузке
        </h3>
        <div
          class="block head_block"
          data-testid="ModalShComlitUpdate-HeadBlock"
        >
          <p>
            <span
              style="display: flex; align-items: center; float: left"
              data-testid="ModalShComlitUpdate-DateShipmentSpan"
            >
              <span data-testid="ModalShComlitUpdate-DateShipmentLabel"
                >Дата фактический отгрузки:
              </span>

              <DatePicterCustom
                @unmount="changeDatePicter"
                :key="state.date_shipments_fakt"
                :dateStart="state.date_shipments_fakt"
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
            <span data-testid="ModalShComlitUpdate-TransportCompanyLabel"
              >Транспортная компания:
            </span>
            <input
              type="text"
              v-model="state.transport"
              data-testid="ModalShComlitUpdate-TransportCompanyInput"
            />
          </p>
        </div>

        <div class="flex_direction">
          <div>
            <h3 data-testid="ModalShComlitUpdate-NoteTitle">Примечание</h3>
            <textarea
              maxlength="250"
              v-model="state.description"
              data-testid="ModalShComlitUpdate-NoteTextarea"
            ></textarea>
          </div>

          <div class="wh_50p">
            <h3 data-testid="ModalShComlitUpdate-FilesTitle">Файлы</h3>
            <TableDocument
              v-if="state.documentsData?.length"
              :title="''"
              :key="state.table_document_key"
              :documents="state.documentsData"
              data-testid="ModalShComlitUpdate-TableDocument"
            />

            <div class="file_div">
              <FileLoader
                :typeGetFile="'getfile'"
                class="file-loader"
                @unmount="file_unmount"
                data-testid="ModalShComlitUpdate-FileLoader"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 data-testid="ModalShComlitUpdate-ShippedProductInfoTitle">
            Информация об отгруженном товаре
          </h3>
          <div
            class="table-scroll"
            data-testid="ModalShComlitUpdate-TableScroll"
          >
            <table data-testid="ModalShComlitUpdate-ShippedProductTable">
              <thead data-testid="ModalShComlitUpdate-ShippedProductTableHead">
                <tr
                  data-testid="ModalShComlitUpdate-ShippedProductTableHeadRow"
                >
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
                    class="center"
                    data-testid="ModalShComlitUpdate-ShippedProductTableBodyProductName"
                  >
                    {{ sh?.product?.name }}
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
                    {{
                      sh?.builder?.initial ? sh?.builder?.initial : 'Выбрать'
                    }}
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
              @click="destroyModalF()"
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

      <ModalShipments
        :key="state.modalShipmentKey"
        v-if="state.modalShipmentKey"
        :id_shipments="state.selectShipmentId"
        :data-testid="`ModalShComlitUpdate-Modal-Shipments${state.selectShipmentId}`"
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
      <Loader v-if="state.loader" data-testid="ModalShComlitUpdate-Loader" />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Расход со склада
 * [DiscoveryConditions]:
 * Кликнул на " любую из 3 ячеейк (№, дата, Основание) первый ряд"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils/';
import DatePicterCustom from '@/UI/DatePicter';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalUsersList from '@/components/Users/ModalListUser';
import TableDocument from '@/components/FileBase/TableDocument';
import { useModal } from '@/extensions/use-modal';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import { IModalShComlitUpdateProps } from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import {
  DateMethods,
  dateToFormat,
  EnumCompanyType
} from '@sep-erp-server/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import { useCompanyStore } from '@/stores/company';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const companyStore = useCompanyStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalShComlitUpdateProps>(), {});

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  formData: new FormData(),
  komplectGenerateKey: random(1, 999),
  showModalUser: false,
  keyModalUser: random(1, 999),
  selectShippedId: null,
  child: [],
  modalShipmentKey: null,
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
  transport: '',
  lastFormData: null,
  documentsData: [],
  table_document_key: random(10, 999),
  date_shipments_fakt: new Date().toLocaleDateString('ru-RU'),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),
  getOneShipments: computed(() => shipmentsStore.getOneShipments)
});

const unmount_user_modal = data => {
  if (!data) return false;
  const shipmentInedx = state.child.findIndex(
    shippedShipment => shippedShipment.id === state.selectShippedId
  );

  if (shipmentInedx !== -1) {
    state.child[shipmentInedx][
      state.typeOpen === 'executor' ? 'builder' : 'controller'
    ] = data;
  }

  state.selectShippedId = null;
  state.typeOpen = '';
  state.keyModalUser = null;
};

const changeDatePicter = val => {
  state.date_shipments_fakt = val;
};

const file_unmount = (e): void => {
  if (!e) return;
  const files = e.files;
  state.nameCheck = '';
  state.lastFormData = state.formData;
  state.table_document_key = random(1, 999);
  for (const fd of files) {
    state.documentsData.push(fd);
    state.nameCheck += ` ${fd.name}`;
  }
};

const openModalShipment = (shipmentId: number): void => {
  state.modalShipmentKey = random(1, 999);
  state.selectShipmentId = shipmentId;
};

const update = async () => {
  state.loader = true;
  const res = await shipmentsStore.fetchShComplitById(props.complit.id);

  state.date_shipments = res.date_shipments;
  state.date_shipments_fakt = dateToFormat(res.date_shipments_fakt);
  state.transport = res.transport;
  state.numberComplit = res.number_complit;

  state.child = res.shipments;

  state.description = res.description;
  state.documentsData = res?.documents || [];
  state.loader = false;
};

const combackComplit = async () => {
  if (!props.complit.id) return showMessage('', 'Нет отгрузки', 'w');
  const result = await shipmentsStore.fetchCombackComplit(props.complit.id);
  if (result) showMessage('', 'Статус Задачи на загрузку изменен.', 's');
  else showMessage('', 'Не удалось поменять статус', 'e');

  return destroyModalF();
};

const selectUser = (
  type: 'executor' | 'controller',
  shipmentId: number
): void => {
  state.typeOpen = type;
  state.selectShippedId = shipmentId;

  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
};

const fetchUpdate = async () => {
  const dm = new DateMethods();
  state.formData.append('id', props.complit.id);
  state.formData.append('description', state.description);
  const childrens = state.child.map(childShipment => {
    return {
      id: childShipment.id,
      shipped: childShipment.shippedByShComplit,
      builderId: childShipment.builder?.id || null,
      controllerId: childShipment.controller?.id || null
    };
  });
  state.formData.append('shippedShipments', JSON.stringify(childrens));
  state.formData.append('transport', state.transport);
  state.formData.append('numberComplit', state.numberComplit);
  state.formData.append(
    'date_shipments_fakt',
    dm.formatToPostgresTimeFromat(dm.toJsDateFormat(state.date_shipments_fakt))
  );

  const filesIds = state.documentsData.map(document => document.id);

  state.formData.append('docs', JSON.stringify(filesIds));

  const updateResult = await shipmentsStore.fetchCreateShUpdate(state.formData);
  if (updateResult)
    showMessage('', 'Обновление произошло успешно ' + state.numberComplit, 's');
  else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');

  return destroyModalF();
};

onMounted(async () => {
  state.loader = true;
  if (!props.complit) return destroyModalF();
  await companyStore.fetchAllCompaniesPagination({
    filterByTypes: [EnumCompanyType.buyer]
  });

  await update();

  state.loader = false;
});
</script>

<style scoped>
.flex_direction {
  display: flex;
}
.flex_direction > div {
  width: 40%;
  margin: 10px;
}
.head_block * {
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
}
</style>
