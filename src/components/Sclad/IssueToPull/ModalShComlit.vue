<template>
  <div class="right-menu-modal" data-testid="ModalShComlit-RightMenuModal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalShComlit-LeftDestroyModal"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalShComlit-RightDestroyModal"
    >
      <div :style="hiddens" data-testid="ModalShComlit-Hiddens">
        <h3 data-testid="ModalShComlit-Title-Shipment">Отгрузка</h3>
        <div class="block head_block" data-testid="ModalShComlit-HeadBlock">
          <p>
            <span data-testid="ModalShComlit-Label-OrderNumber"
              >№ Заказа:
            </span>
            <input
              type="text"
              v-model="state.number_order"
              data-testid="ModalShComlit-Input-OrderNumber"
            />
            <span
              style="display: flex; align-items: center; float: left"
              data-testid="ModalShComlit-DateOrderContainer"
            >
              <span data-testid="ModalShComlit-Label-OrderDate"
                >Дата заказа:
              </span>
              <DatePicterCustom
                :ket="state.date_order"
                :dateStart="dateToFormat(state.date_order)"
                data-testid="ModalShComlit-DatePicter-OrderDate"
              />
            </span>
            <span
              style="display: flex; align-items: center; float: left"
              data-testid="ModalShComlit-DatePlannedShipmentContainer"
            >
              <span data-testid="ModalShComlit-Label-PlannedShipmentDate"
                >Дата планируемой отгрузки:
              </span>
              <DatePicterCustom
                :key="state.date_shipments"
                :dateStart="dateToFormat(state.date_shipments)"
                data-testid="ModalShComlit-DatePicter-PlannedShipmentDate"
              />
            </span>
          </p>
          <p style="width: 100%">
            <span data-testid="ModalShComlit-Label-FabricNumber"
              >Заводской №:
            </span>
            <input
              type="text"
              v-model="state.fabric_number"
              data-testid="ModalShComlit-Input-FabricNumber"
            />
            <span
              style="display: flex; align-items: center; float: left"
              data-testid="ModalShComlit-DateActualShipmentContainer"
            >
              <span data-testid="ModalShComlit-Label-ActualShipmentDate"
                >Дата фактический отгрузки:
              </span>
              <DatePicterCustom
                :key="state.date_shipments_fakt"
                :dateStart="dateToFormat(state.date_shipments_fakt)"
                data-testid="ModalShComlit-DatePicter-ActualShipmentDate"
              />
            </span>
            <span data-testid="ModalShComlit-Label-TransportCompany"
              >Транспортная компания:
            </span>
            <input
              type="text"
              v-model="state.transport"
              data-testid="ModalShComlit-Input-TransportCompany"
            />
          </p>
        </div>

        <div>
          <h3 data-testid="ModalShComlit-Title-Complectation">Комплектация</h3>
          <div class="table-scroll" data-testid="ModalShComlit-TableScroll">
            <table v-if="state.shipments" data-testid="ModalShComlit-Table">
              <thead data-testid="ModalShComlit-TableHead">
                <tr data-testid="ModalShComlit-TableHeadRow">
                  <th data-testid="ModalShComlit-TableHead-ProductName">
                    Наименование изделия
                  </th>
                  <th data-testid="ModalShComlit-TableHead-Complectation">
                    Комплектация, особенности заказа
                  </th>
                  <th data-testid="ModalShComlit-TableHead-Quantity">Кол-во</th>
                  <th data-testid="ModalShComlit-TableHead-FreeQuantity">
                    Свободное кол-во
                  </th>
                  <th data-testid="ModalShComlit-TableHead-Base">Основание</th>
                  <th data-testid="ModalShComlit-TableHead-Buyer">
                    Покупатель
                  </th>
                  <th data-testid="ModalShComlit-TableHead-NeedForShipment">
                    Потребность к отгрузке
                  </th>
                  <th data-testid="ModalShComlit-TableHead-FabricNumber">
                    Заводской №
                  </th>
                  <th data-testid="ModalShComlit-TableHead-ShipmentDate">
                    Дата отгрузки
                  </th>
                  <th data-testid="ModalShComlit-TableHead-Executor">
                    ФИО сборщика
                  </th>
                  <th data-testid="ModalShComlit-TableHead-Controller">
                    ФИО контроль
                  </th>
                  <!-- Выбор сотрудника - контроль отгрузки  -->
                  <!-- Создается промежуточная модель отгрузки  -->
                </tr>
              </thead>
              <tbody data-testid="ModalShComlit-TableBody">
                <tr data-testid="ModalShComlit-TableBodyRow">
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-ProductName"
                  >
                    {{ state.shipments?.product?.name }}
                  </td>
                  <td
                    class="center"
                    @click="openComplectation(state.shipments)"
                    data-testid="ModalShComlit-TableBody-Complectation"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      class="link_img"
                      atl="Показать"
                      v-if="
                        organiseListToFormat({
                          kol: state.shipments.kol,
                          listCbed: state.shipments?.product?.listCbed,
                          listDetal: state.shipments?.product?.listDetal
                        }).length
                      "
                      data-testid="ModalShComlit-TableBody-ComplectationImage"
                    />
                    <p
                      v-else
                      data-testid="ModalShComlit-TableBody-NoComplectation"
                    >
                      Нет комплектации
                    </p>
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-Quantity"
                  >
                    {{ state.shipments?.kol }}
                  </td>
                  <!-- Кол-во -->
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-FreeQuantity"
                  >
                    {{ readyShipments(state.shipments) }}
                  </td>
                  <!-- Готово к отгрузки -->
                  <td
                    style="width: 50px; word-break: break-all"
                    class="click center active"
                    @click="openDocuments(state.shipments)"
                    data-testid="ModalShComlit-TableBody-Base"
                  >
                    {{ state.shipments.base }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-Buyer"
                  >
                    {{ state.shipments?.buyer?.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-NeedForShipment"
                  >
                    0
                  </td>
                  <!-- Потребность к отгрузке -->
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-FabricNumber"
                  >
                    {{ state.shipments?.product?.designation }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-ShipmentDate"
                  >
                    {{ dateToFormat(state.shipments.date_shipments) }}
                  </td>
                  <td
                    class="center cursor"
                    @click="selectUser('executor')"
                    data-testid="ModalShComlit-TableBody-Executor"
                  >
                    {{
                      state.creater_user
                        ? state.creater_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <td
                    class="center cursor"
                    @click="selectUser('controller')"
                    data-testid="ModalShComlit-TableBody-Controller"
                  >
                    {{
                      state.responsible_user
                        ? state.responsible_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                </tr>
              </tbody>

              <tbody
                v-if="state.childrens && state.childrens.length"
                data-testid="ModalShComlit-TableBodyChildren"
              >
                <tr
                  v-for="sh of state.childrens"
                  :key="sh"
                  data-testid="ModalShComlit-TableBodyChildRow"
                >
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-ProductName"
                  >
                    {{ sh?.product?.name }}
                  </td>
                  <td
                    class="center"
                    @click="openComplectation(sh)"
                    data-testid="ModalShComlit-TableBodyChild-Complectation"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      class="link_img"
                      atl="Показать"
                      v-if="
                        organiseListToFormat({
                          kol: sh.kol,
                          listCbed: sh?.product?.listCbed,
                          listDetal: sh?.product?.listDetal
                        }).length
                      "
                      data-testid="ModalShComlit-TableBodyChild-ComplectationImage"
                    />
                    <p
                      v-else
                      data-testid="ModalShComlit-TableBodyChild-NoComplectation"
                    >
                      Нет комплектации
                    </p>
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-Quantity"
                  >
                    {{ sh?.kol }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-FreeQuantity"
                  >
                    {{ readyShipments(sh) }}
                  </td>
                  <td
                    style="width: 50px; word-break: break-all"
                    class="click center active"
                    @click="openDocuments(sh)"
                    data-testid="ModalShComlit-TableBodyChild-Base"
                  >
                    {{ sh.base }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-Buyer"
                  >
                    {{ sh?.buyer?.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-NeedForShipment"
                  >
                    0
                  </td>
                  <!-- Потребность к отгрузке -->
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-FabricNumber"
                  >
                    {{ sh?.product?.designation }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-ShipmentDate"
                  >
                    {{ dateToFormat(sh.date_shipments) }}
                  </td>
                  <td
                    class="center cursor"
                    @click="selectUser('executor')"
                    data-testid="ModalShComlit-TableBodyChild-Executor"
                  >
                    {{
                      state.creater_user
                        ? state.creater_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <td
                    class="center cursor"
                    @click="selectUser('controller')"
                    data-testid="ModalShComlit-TableBodyChild-Controller"
                  >
                    {{
                      state.responsible_user
                        ? state.responsible_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div data-testid="ModalShComlit-NoteSection">
          <h3 data-testid="ModalShComlit-Title-Note">Примечание</h3>
          <textarea
            maxlength="250"
            v-model="state.description"
            data-testid="ModalShComlit-Input-Note"
          ></textarea>
        </div>

        <div class="wh_50p" data-testid="ModalShComlit-TableDocumentSection">
          <TableDocument
            v-if="state.documentsData.length"
            :title="''"
            :key="state.table_document_key"
            :documents="state.documentsData"
            data-testid="ModalShComlit-TableDocument"
          />
        </div>
        <div data-testid="ModalShComlit-FilesSection">
          <h3 data-testid="ModalShComlit-Title-Files">Файлы</h3>
          <div
            style="height: 50px"
            data-testid="ModalShComlit-FileLoaderContainer"
          >
            <FileLoader
              :typeGetFile="'getfile'"
              @unmount="file_unmount"
              data-testid="ModalShComlit-FileLoader"
            />
          </div>
        </div>
        <div
          class="container__out-btn-control"
          data-testid="ModalShComlit-ButtonControlSection"
        >
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess"
            data-testid="ModalShComlit-ButtonControl"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalShComlit-Button-Cancel"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="save"
              v-if="state.isReadyForShipping"
              data-testid="ModalShComlit-Button-Ship"
            >
              Отгрузить
            </button>
            <p
              v-else
              style="color: red; font-weight: bold; text-align: center"
              data-testid="ModalShComlit-Button-Error"
            >
              Вы не можете отгрузить заказ. <br />готово к отгрузке меньше
              заказаного кол-ва
            </p>
          </div>
        </div>
      </div>
      <ModalKomplect
        v-if="state.selectShipment?.id"
        :key="state.komplect_generate_key"
        :shipment-id="state.selectShipment?.id"
        :change_complect="props.change_complect"
        data-testid="ModalShComlit-ModalKomplect"
      />
      <ModalAddFile
        :parametrs="state.docFiles"
        v-if="state.isChangeFolderFile"
        @unmount="unmount"
        :typeGetFile="'getfile'"
        :key="state.keyWhenModalGenerate"
        data-testid="ModalShComlit-ModalAddFile"
      />
      <ModalOpenFile
        :parametrs="state.docFiles"
        v-if="state.showModalFiles"
        :key="state.keyWhenModalGenerateFileOpen"
        data-testid="ModalShComlit-ModalOpenFile"
      />
      <ModalUsersList
        v-if="state.showModalUser"
        :key="state.keyModalUser"
        :get_one="true"
        @unmount="unmount_user_modal"
        data-testid="ModalShComlit-ModalUsersList"
      />
      <Loader v-if="state.loader" data-testid="ModalShComlit-Loader" />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад Задачи на отгрузку
 * [DiscoveryConditions]:
 * Кликнул на " Отгрузить"
 */

import { random } from 'lodash';
import { useModal } from '@/extensions/use-modal';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import DatePicterCustom from '@/UI/DatePicter';
import ModalUsersList from '@/components/Users/ModalListUser';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect';
import { showMessage } from '@/utils';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import {
  dateToFormat,
  dateToTimestampFormat,
  organiseListToFormat
} from '@sep-erp-server/zod-shared';
import { IModalShComlitProps } from './interfaces/interfaces';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalShComlitProps>(), {});

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  isChangeFolderFile: false,
  formData: new FormData(),

  parametrs_komplect: null,
  komplect_generate_key: random(1, 999),
  showModalUser: false,
  keyModalUser: random(1, 999),

  ready_to_shipment: true,

  shipments: null,

  date_order: new Date().toLocaleDateString('ru-RU'),
  number_order: '',
  date_shipments: new Date().toLocaleDateString('ru-RU'),
  fabric_number: '',
  description: '',

  name_check: '',

  responsible_user: '',
  creater_user: '',
  typeOpen: '',

  loader: false,
  date_create: new Date().toLocaleDateString('ru-RU'),
  transport: '',
  childrens: [],
  lastFormData: null,
  selectShipment: null,
  documentsData: [],
  table_document_key: random(10, 999),
  date_shipments_fakt: new Date().toLocaleDateString('ru-RU'),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),
  isReadyForShipping: computed(() => {
    {
      if (props.selected_sh?.length) {
        let isReady = true;
        for (const selectedSh of props.selected_sh) {
          isReady = selectedSh.kol <= selectedSh.product.quantity;
          if (!isReady) {
            return isReady;
          }
        }
      }
      if (!state.shipments?.product) return true;
      return readyShipments(state.shipments) >= state.shipments.kol;
    }
  })
});

const destroyModal = (is_true = false) => {
  emits('unmount', is_true);
  state.loader = false;

  return destroyModalF();
};

/**
 * @TODO функция не определена.
 * @date 22.07.2024
 */
const unmount = data => {
  console.log(data);
};

const unmount_user_modal = data => {
  if (!data) return false;

  if (state.typeOpen == 'executor') state.creater_user = data;
  if (state.typeOpen == 'controller') state.responsible_user = data;
  state.typeOpen = '';
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  state.name_check = '';
  state.lastFormData = state.formData;
  state.table_document_key = random(1, 999);
  for (const fd of state.formData.getAll('document')) {
    state.documentsData.push(fd);
    state.name_check += ` ${fd.name}`;
  }
};

const update = () => {
  state.date_order = state.shipments.date_order;
  state.number_order = state.shipments.number_order;
  state.date_shipments = dateToTimestampFormat(state.shipments.date_shipments);
  state.fabric_number = state.shipments?.product?.designation;
};

const openComplectation = shipment => {
  state.komplect_generate_key = random(1, 999);
  state.selectShipment = shipment;
};

const selectUser = type => {
  state.typeOpen = type;

  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
};

const save = async () => {
  const child = state.childrens.map(el => ({ id: el.id }));
  child.push({ id: state.shipments.id });
  await fetchSave(child);
};

const fetchSave = async (child = [], sh_id = state.shipments.id) => {
  if (!sh_id) return showMessage('', 'Выберите задачу, ошибка в ID', 'w');

  state.formData.append('date_order', state.date_order);
  state.formData.append('number_order', state.number_order);
  state.formData.append(
    'date_shipments',
    dateToTimestampFormat(state.date_shipments)
  );
  state.formData.append(
    'date_shipments_fakt',
    dateToTimestampFormat(state.date_shipments_fakt)
  );
  state.formData.append('fabric_number', state.fabric_number);
  state.formData.append('description', state.description);
  state.formData.append('name_check', state.name_check);
  state.formData.append('date_create', state.date_create);
  state.formData.append('transport', state.transport);
  state.formData.append('shipments_id', sh_id);
  state.formData.append('responsible_user_id', state.responsible_user.id || '');
  state.formData.append('creater_user_id', state.creater_user.id || '');
  state.formData.append('childrens', JSON.stringify(child));

  state.loader = true;
  const saveResult = await shipmentsStore.fetchCreateShComplit(state.formData);
  state.loader = false;

  if (saveResult) {
    shipmentsStore.setStatusShipments(sh_id);
    showMessage('', 'Отгрузка произошла успешно ' + state.number_order, 's');
  } else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');

  return destroyModal(true);
};

const openDocuments = async shipments => {
  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.keyWhenModalGenerateFileOpen = random(1, 999);
        state.itemFiles = [doc];
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const readyShipments = sh => {
  if (!sh?.product) return 0;
  return sh.product.quantity;
};

onMounted(async () => {
  state.loader = true;

  try {
    if (!props.shipments_id && !props.selected_sh?.length) {
      showMessage('', 'Выберите задачу на отгрузку', 'w');
      return destroyModal();
    }

    if (!props.selected_sh || !props.selected_sh?.length) {
      // Если заказов нет и только один переданный
      const result = await shipmentsStore.fetchAllShipmentsById({
        id: props.shipments_id,
        light: true
      });

      if (!result) return destroyModal();
      state.shipments = result;
    } else {
      state.shipments = props.selected_sh[0];
      state.childrens = props.selected_sh.filter(
        el => el.id !== state.shipments.id
      );
    }

    update();
  } catch (err) {
    console.error(err, 'shcomplitModal');
  }
  state.loader = false;
});
</script>

<style scoped>
.head_block * {
  margin: 5px;
}
.head_block > p {
  display: flex;
  align-items: center;
}
.head_block {
  height: 120px;
}
.head_block input {
  width: 90px;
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
