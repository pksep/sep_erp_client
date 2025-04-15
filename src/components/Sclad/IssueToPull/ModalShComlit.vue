<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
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
              data-testid="ModalShComlit-Input-OrderNumber"
              v-model="state.numberOrder"
            />
            <span
              style="display: flex; align-items: center; float: left"
              data-testid="ModalShComlit-DateOrderContainer"
            >
              <span data-testid="ModalShComlit-Label-OrderDate"
                >Дата заказа:
              </span>
              <DatePicterCustom
                :ket="state.dateOrder"
                :date-start="dateToFormat(state.dateOrder)"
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
                :key="state.dateShipments"
                :date-start="dateToFormat(state.dateShipments)"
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
              v-model="state.fabricNumber"
              data-testid="ModalShComlit-Input-FabricNumber"
            />
            <span
              style="display: flex; align-items: center; float: left"
              data-testid="ModalShComlit-DateActualShipmentContainer"
            >
              <span data-testid="ModalShComlit-Label-ActualShipmentDate"
                >Дата фактический отгрузки:
              </span>
              <YCalendar
                is-small
                @change="val => (state.dateShipmentsFakt = val)"
                :set-date="state.dateShipmentsFakt"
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
          <p style="width: 100%">
            <span data-testid="ModalShComlit-ResponsibleContainer">
              <span data-testid="ModalShComlit-Label-Responsible"
                >Ответственный за создание отгрузки:
              </span>
              <span
                class="center cursor href"
                @click="selectUserToShComplit('responsible')"
              >
                {{
                  state.responsibleUser?.initial
                    ? state.responsibleUser?.initial
                    : 'Выбрать'
                }}
              </span>
            </span>
            <span data-testid="ModalShComlit-ResponsibleContainer">
              <span data-testid="ModalShComlit-Label-Responsible"
                >Исполняющий создание отгрузки:
              </span>
              <span
                class="center cursor href"
                @click="selectUserToShComplit('createUser')"
              >
                {{
                  state.createrUser?.initial
                    ? state.createrUser?.initial
                    : 'Выбрать'
                }}
              </span>
            </span>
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
                  <th data-testid="ModalShComlit-TableHead-Quantity">
                    Заказано всего
                  </th>
                  <th data-testid="ModalShComlit-TableHead-Shipped">
                    Отгруженное кол-во
                  </th>
                  <th data-testid="ModalShComlit-TableHead-Need-By-Shipment">
                    Требуется по заказу
                  </th>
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

              <tbody data-testid="ModalShComlit-TableBodyChildren">
                <tr
                  v-for="(shipmentShildren, index) of state.childrens"
                  :key="shipmentShildren.id"
                  :data-testid="`ModalShComlit-TableBodyChildRow${shipmentShildren.id}`"
                >
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-ProductName"
                  >
                    {{ shipmentShildren?.product?.name }}
                  </td>
                  <td
                    class="center"
                    @click="openComplectation(shipmentShildren)"
                    data-testid="ModalShComlit-TableBodyChild-Complectation"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      class="link_img"
                      atl="Показать"
                      v-if="
                        organiseListToFormat({
                          kol: shipmentShildren?.kol,
                          listCbed: shipmentShildren?.product?.listCbed,
                          listDetal: shipmentShildren?.product?.listDetal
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
                    data-testid="ModalShComlit-TableBody-Quantity"
                  >
                    {{ shipmentShildren?.kol + shipmentShildren?.shipped }}
                  </td>
                  <!-- Заказано всего -->
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-Shipped"
                  >
                    {{ shipmentShildren?.shipped }}
                  </td>
                  <!-- Отгруженное кол-во -->
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBody-NeedByShipment"
                  >
                    <input
                      type="number"
                      @input="event => changeShippedKol(event, index)"
                      :disabled="!shipmentShildren.countToShipp"
                      :value="shipmentShildren.countToShipp"
                      :style="{ width: '50px' }"
                      :min="1"
                      data-testid="ModalShComlit-TableBody-NeedByShipmentInput"
                    />
                  </td>
                  <!-- Требуется по заказу -->

                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-FreeQuantity"
                  >
                    {{ readyShipments(shipmentShildren) }}
                  </td>
                  <td
                    style="width: 50px; word-break: break-all"
                    class="click center active"
                    @click="openDocuments(shipmentShildren)"
                    data-testid="ModalShComlit-TableBodyChild-Base"
                  >
                    {{ shipmentShildren.base }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-Buyer"
                  >
                    {{ shipmentShildren?.buyer?.name }}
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
                    {{ shipmentShildren?.product?.designation }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComlit-TableBodyChild-ShipmentDate"
                  >
                    {{ dateToFormat(shipmentShildren.date_shipments) }}
                  </td>
                  <td
                    class="center cursor href"
                    @click.stop="selectUser('executor', shipmentShildren.id)"
                    data-testid="ModalShComlit-TableBodyChild-Executor"
                  >
                    {{
                      shipmentShildren?.builder?.initial
                        ? shipmentShildren?.builder?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <td
                    class="center cursor href"
                    @click="selectUser('controller', shipmentShildren.id)"
                    data-testid="ModalShComlit-TableBodyChild-Controller"
                  >
                    {{
                      shipmentShildren?.controller?.initial
                        ? shipmentShildren?.controller?.initial
                        : 'Выбрать'
                    }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p data-testid="ModalShComlit-TableBodyChild-Controller-Info">
            Заказы с нулевым требованием по заказу не будут включены в отгрузку
          </p>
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
            :key="state.tableDocumentKey"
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
              @unmount="fileUnmount"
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
              data-testid="ModalShComlit-Button-Ship"
              class="btn-status btn-black"
              @click="save"
              v-if="state.isReadyForShipping"
            >
              Отгрузить
            </button>
            <p
              data-testid="ModalShComlit-Text-Ship"
              v-else
              style="color: red; font-weight: bold; text-align: center"
            >
              Вы не можете отгрузить заказ. <br />
              Нет свободных изделий к отгрузке
            </p>
          </div>
        </div>
      </div>
      <ModalKomplect
        v-if="state.selectShipment?.id"
        :key="state.komplectGenerateKey"
        :shipment-id="state.selectShipment?.id"
        :data-testid="`ModalShComlit-ModalKomplect${state.selectShipment?.id}`"
      />
      <ModalAddFile
        :parametrs="state.docFiles"
        v-if="state.isChangeFolderFile"
        @unmount="unmount"
        :typeGetFile="'getfile'"
        :key="state.keyWhenModalGenerate"
        :data-testid="`ModalShComlit-ModalAddFile${state.keyWhenModalGenerate}`"
      />
      <ModalOpenFile
        :parametrs="state.docFiles"
        v-if="state.showModalFiles"
        :key="state.keyWhenModalGenerateFileOpen"
        :data-testid="`ModalShComlit-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
      />
      <ModalUsersList
        v-if="state.showModalUser"
        :get-one="true"
        @close="state.showModalUser = false"
        :users-list="[state.responsibleUser.id]"
        :open-modal="state.showModalUser"
        @unmount="unmountUserModal"
        :data-testid="`ModalShComlit-ModalUsersList${state.keyModalUser}`"
      />

      <ModalUsersListToShComplit
        v-if="state.showModalUserToShComplit"
        :key="state.keyModalUserToShComplit"
        :get_one="true"
        @unmount="unmountUserModalToShComplit"
        data-testid="ModalShComlit-ModalUsersListToShComplit"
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
import ModalUsersListToShComplit from '@/components/Users/ModalListUser';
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
  selectShippedId: null,
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  isChangeFolderFile: false,
  formData: new FormData(),

  komplectGenerateKey: random(1, 999),
  showModalUser: false,
  keyModalUser: random(1, 999),

  showModalUserToShComplit: false,
  keyModalUserToShComplit: random(1, 999),

  shipments: null,

  dateOrder: new Date().toLocaleDateString('ru-RU'),
  numberOrder: '',
  dateShipments: new Date().toLocaleDateString('ru-RU'),
  fabricNumber: '',
  description: '',

  nameCheck: '',

  responsibleUser: null,
  createrUser: null,
  typeOpen: '',

  loader: false,
  dateCreate: new Date().toLocaleDateString('ru-RU'),
  transport: '',
  childrens: [],
  lastFormData: null,
  selectShipment: null,
  documentsData: [],
  tableDocumentKey: random(10, 999),
  countToShipp: 0,
  dateShipmentsFakt: new Date().toLocaleDateString('ru-RU'),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),

  isReadyForShipping: computed((): boolean => {
    const shipmentsReadyToShippCount = state.childrens.reduce(
      (prev, current) => {
        if (current.countToShipp) {
          prev += 1;
        }
        return prev;
      },
      0
    );
    return Boolean(shipmentsReadyToShippCount);
  })
});

const changeShippedKol = (event, index: number): void => {
  const newValue = Number(event.target.value);
  const selectedShipment = state.childrens[index];
  const maxValueByShipment = selectedShipment.kol;

  const maxValue =
    selectedShipment.product.quantity < maxValueByShipment
      ? selectedShipment.product.quantity
      : maxValueByShipment;

  if (
    newValue < 0 ||
    !Number.isInteger(newValue) ||
    newValue > maxValue ||
    !event.target.value
  ) {
    event.target.value = state.childrens[index].countToShipp;
    showMessage(
      '',
      `Вы не можете отгрузить число меньше 1 или больше ${maxValue} для данного заказа`,
      'w'
    );
  } else {
    state.childrens[index].countToShipp = newValue;
  }
};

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

const unmountUserModal = data => {
  if (!data) return false;

  const shipmentInedx = state.childrens.findIndex(
    shippedShipment => shippedShipment.id === state.selectShippedId
  );

  if (shipmentInedx !== -1) {
    state.childrens[shipmentInedx][
      state.typeOpen === 'executor' ? 'builder' : 'controller'
    ] = data;
  }

  state.selectShippedId = null;
  state.typeOpen = '';
  state.keyModalUser = null;
};

const unmountUserModalToShComplit = data => {
  if (!data) return false;

  if (state.typeOpen === 'responsible') state.responsibleUser = data;
  if (state.typeOpen === 'createUser') state.createrUser = data;
  state.selectShippedId = null;
  state.typeOpen = '';
};

const fileUnmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  state.nameCheck = '';
  state.lastFormData = state.formData;
  state.tableDocumentKey = random(1, 999);
  for (const fd of state.formData.getAll('document')) {
    state.documentsData.push(fd);
    state.nameCheck += ` ${fd.name}`;
  }
};

const update = () => {
  state.dateOrder = state.shipments.date_order;
  state.numberOrder = state.shipments.number_order;
  state.dateShipments = dateToTimestampFormat(state.shipments.date_shipments);
  state.fabricNumber = state.shipments?.product?.designation;
};

const openComplectation = shipment => {
  state.komplectGenerateKey = random(1, 999);
  state.selectShipment = shipment;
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

const selectUserToShComplit = (type: 'responsible' | 'createUser'): void => {
  state.typeOpen = type;

  state.showModalUserToShComplit = true;
  state.keyModalUserToShComplit = random(1, 999);
};

const save = async () => {
  const child = state.childrens
    .map(el => ({
      id: el.id,
      shipped: el.countToShipp
    }))
    .filter(shipmentChildren => shipmentChildren.shipped);

  await fetchSave(child, child[0]);
};

const fetchSave = async (child = [], shId = state.shipments.id) => {
  if (!shId) return showMessage('', 'Выберите задачу, ошибка в ID', 'w');

  state.formData.append('date_order', state.dateOrder);
  state.formData.append('number_order', state.numberOrder);
  state.formData.append(
    'date_shipments',
    dateToTimestampFormat(state.dateShipments)
  );
  state.formData.append(
    'date_shipments_fakt',
    dateToTimestampFormat(state.dateShipmentsFakt)
  );
  state.formData.append('fabric_number', state.fabricNumber);
  state.formData.append('description', state.description);
  state.formData.append('name_check', state.nameCheck);
  state.formData.append('date_create', state.dateCreate);
  state.formData.append('transport', state.transport);
  state.formData.append('shipments_id', shId);
  state.formData.append('responsible_user_id', state.responsibleUser?.id || '');
  state.formData.append('creater_user_id', state.createrUser?.id || '');
  state.formData.append('childrens', JSON.stringify(child));

  state.loader = true;
  const saveResult = await shipmentsStore.fetchCreateShComplit(state.formData);
  state.loader = false;

  if (saveResult) {
    shipmentsStore.setStatusShipments(shId);
    showMessage('', 'Отгрузка произошла успешно ' + state.numberOrder, 's');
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
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const readyShipments = sh => {
  if (!sh?.product) return 0;
  return sh.product.quantity;
};

onMounted(async () => {
  try {
    if (!props.shipments_id && !props.selected_sh?.length) {
      showMessage('', 'Выберите задачу на отгрузку', 'w');
      return destroyModal();
    }
    if (props.shipments_id) {
      state.loader = true;
      const result = await shipmentsStore.fetchAllShipmentsById({
        id: props.shipments_id,
        light: true
      });

      state.childrens.push(result);
      state.loader = false;
    }

    if (props.selected_sh?.length) {
      state.childrens = state.childrens.concat(props.selected_sh);
    }

    state.childrens = state.childrens.map(children => {
      const quantityToShipp = children.kol;
      return {
        ...children,
        countToShipp:
          children.product.quantity < quantityToShipp
            ? children.product.quantity
            : quantityToShipp
      };
    });

    state.shipments = state.childrens[0];
    update();
  } catch (err) {
    console.error(err, 'shcomplitModal');
  }
});
</script>

<style scoped>
.head_block > p {
  display: flex;
  gap: 15px;
  align-items: center;
}
.head_block {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: flex-start;
  height: 220px;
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
