<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Отгрузка</h3>
        <div class="block head_block">
          <p>
            <span>№ Заказа: </span>
            <input type="text" v-model="state.number_order" />
            <span style="display: flex; align-items: center; float: left">
              <span>Дата заказа: </span>
              <DatePicterCustom
                :ket="state.date_order"
                :dateStart="dateToFormat(state.date_order)"
              />
            </span>
            <span style="display: flex; align-items: center; float: left">
              <span>Дата планируемой отгрузки: </span>
              <DatePicterCustom
                :key="state.date_shipments"
                :dateStart="dateToFormat(state.date_shipments)"
              />
            </span>
          </p>
          <p style="width: 100%">
            <span>Заводской №: </span>
            <input type="text" v-model="state.fabric_number" />
            <span style="display: flex; align-items: center; float: left">
              <span>Дата фактический отгрузки: </span>
              <DatePicterCustom
                :key="state.date_shipments_fakt"
                :dateStart="dateToFormat(state.date_shipments_fakt)"
              />
            </span>
            <span>Транспортная компания: </span>
            <input type="text" v-model="state.transport" />
          </p>
        </div>

        <div>
          <h3>Комплектация</h3>
          <div class="table-scroll">
            <table v-if="state.shipments">
              <thead>
                <tr>
                  <th>Наименование изделия</th>
                  <th>Комплектация, особенности заказа</th>
                  <th>Кол-во</th>
                  <th>Свободное кол-во</th>
                  <th>Основание</th>
                  <th>Покупатель</th>
                  <th>Потребность к отгрузке</th>
                  <th>Заводской №</th>
                  <th>Дата отгрузки</th>
                  <th>ФИО сборщика</th>
                  <th>ФИО контроль</th>
                  <!-- Выбор сотрудника - контроль отгрузки  -->
                  <!-- Создается промежуточная модель отгрузки  -->
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="center">{{ state.shipments?.product?.name }}</td>
                  <td
                    class="center"
                    @click="openComplectation(state.shipments)"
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
                    />
                    <p v-else>Нет комплектации</p>
                  </td>
                  <td class="center">{{ state.shipments?.kol }}</td>
                  <!-- Кол-во -->
                  <td class="center">{{ readyShipments(state.shipments) }}</td>
                  <!-- Готово к отгрузки -->
                  <td
                    style="width: 50px; word-break: break-all"
                    class="click center active"
                    @click="openDocuments(state.shipments)"
                  >
                    {{ state.shipments.base }}
                  </td>
                  <td class="center">{{ state.shipments?.buyer?.name }}</td>
                  <td class="center">0</td>
                  <!-- Потребность к отгрузке -->
                  <td class="center">
                    {{ state.shipments?.product?.designation }}
                  </td>
                  <td class="center">
                    {{ dateToFormat(state.shipments.date_shipments) }}
                  </td>
                  <td class="center cursor" @click="selectUser('executor')">
                    {{
                      state.creater_user
                        ? state.creater_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <td class="center cursor" @click="selectUser('controller')">
                    {{
                      state.responsible_user
                        ? state.responsible_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                </tr>
              </tbody>

              <tbody v-if="state.childrens && state.childrens.length">
                <tr v-for="sh of state.childrens" :key="sh">
                  <td class="center">{{ sh?.product?.name }}</td>
                  <td class="center" @click="openComplectation(sh)">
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
                    />
                    <p v-else>Нет комплектации</p>
                  </td>
                  <td class="center">{{ sh?.kol }}</td>
                  <td class="center">{{ readyShipments(sh) }}</td>
                  <td
                    style="width: 50px; word-break: break-all"
                    class="click center active"
                    @click="openDocuments(sh)"
                  >
                    {{ sh.base }}
                  </td>
                  <td class="center">{{ sh?.buyer?.name }}</td>
                  <td class="center">0</td>
                  <!-- Потребность к отгрузке -->
                  <td class="center">{{ sh?.product?.designation }}</td>
                  <td class="center">{{ dateToFormat(sh.date_shipments) }}</td>
                  <td class="center cursor" @click="selectUser('executor')">
                    {{
                      state.creater_user
                        ? state.creater_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <td class="center cursor" @click="selectUser('controller')">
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

        <div>
          <h3>Примечание</h3>
          <textarea maxlength="250" v-model="state.description"></textarea>
        </div>

        <div class="wh_50p">
          <TableDocument
            v-if="state.documentsData.length"
            :title="''"
            :key="state.table_document_key"
            :documents="state.documentsData"
          />
        </div>
        <div>
          <h3>Файлы</h3>
          <div style="height: 50px">
            <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          </div>
        </div>
        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control" v-if="state.hasAcess">
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="save"
              v-if="state.isReadyForShipping"
            >
              Отгрузить
            </button>
            <p v-else style="color: red; font-weight: bold; text-align: center">
              Вы не можете отгрузить заказ. <br />готово к отгрузки меньше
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
      />
      <ModalAddFile
        :parametrs="state.docFiles"
        v-if="state.isChangeFolderFile"
        @unmount="unmount"
        :typeGetFile="'getfile'"
        :key="state.keyWhenModalGenerate"
      />
      <ModalOpenFile
        :parametrs="state.docFiles"
        v-if="state.showModalFiles"
        :key="state.keyWhenModalGenerateFileOpen"
      />
      <ModalUsersList
        v-if="state.showModalUser"
        :key="state.keyModalUser"
        :get_one="true"
        @unmount="unmount_user_modal"
      />
      <Loader v-if="state.loader" />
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
