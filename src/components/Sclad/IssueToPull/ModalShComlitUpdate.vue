<template>
  <div
    class="right-menu-modal"
    data-testid="ModalShComlitUpdate-RightMenuModal"
  >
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
          </div>
        </div>

        <div class="file_div">
          <FileLoader
            :typeGetFile="'getfile'"
            @unmount="file_unmount"
            data-testid="ModalShComlitUpdate-FileLoader"
          />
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
                    data-testid="ModalShComlitUpdate-ShippedProductTableHeadQuantity"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalShComlitUpdate-ShippedProductTableHeadComplectation"
                  >
                    Комплектация
                  </th>
                  <th
                    data-testid="ModalShComlitUpdate-ShippedProductTableHeadDesignation"
                  >
                    Обозначение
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
                  v-for="sh of state.child"
                  :key="sh"
                  data-testid="ModalShComlitUpdate-ShippedProductTableRow"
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
                    data-testid="ModalShComlitUpdate-ShippedProductTableBodyQuantity"
                  >
                    {{ sh.kol }}
                  </td>
                  <!-- Кол-во -->
                  <td
                    class="center"
                    @click="openComplectation(sh)"
                    data-testid="ModalShComlitUpdate-ShippedProductTableBodyComplectation"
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
                      data-testid="ModalShComlitUpdate-ShippedProductTableBodyComplectationImage"
                    />
                    <p
                      v-else
                      data-testid="ModalShComlitUpdate-ShippedProductTableBodyNoComplectation"
                    >
                      Нет комплектации
                    </p>
                  </td>
                  <!-- Комплектация -->
                  <td
                    class="center"
                    data-testid="ModalShComlitUpdate-ShippedProductTableBodyDesignation"
                  >
                    {{ sh?.product?.designation }}
                  </td>
                  <!-- Заводской номер -->
                  <td
                    class="center"
                    data-testid="ModalShComlitUpdate-ShippedProductTableBodyShipmentDate"
                  >
                    {{ state.date_shipments_fakt }}
                  </td>
                  <!-- Дата факт. отгрузки -->
                  <td
                    class="center cursor"
                    @click="selectUser('executor')"
                    data-testid="ModalShComlitUpdate-ShippedProductTableBodyExecutor"
                  >
                    {{
                      state.createrUser ? state.createrUser?.initial : 'Выбрать'
                    }}
                  </td>
                  <!-- ФИО сборщика -->
                  <td
                    class="center cursor"
                    @click="selectUser('controller')"
                    data-testid="ModalShComlitUpdate-ShippedProductTableBodyController"
                  >
                    {{
                      state.responsibleUser
                        ? state.responsibleUser?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <!-- ФИО контроль -->
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div data-testid="ModalShComlitUpdate-OrderInfo">
          <h3 data-testid="ModalShComlitUpdate-OrderInfoTitle">
            Информация о Заказе
          </h3>

          <ShipmentsHeader data-testid="ModalShComlitUpdate-ShipmentsHeader" />

          <div
            v-if="
              state.childrens &&
              state.childrens?.length &&
              state.getOneShipments?.id
            "
            data-testid="ModalShComlitUpdate-OrderPositions"
          >
            <h4 data-testid="ModalShComlitUpdate-OrderPositionsTitle">
              Позиции по Счету:
            </h4>
            <TableShipments
              v-if="state.childrens?.length"
              :fixed_table="'fixed_table_10'"
              :shipmentsArr="state.childrens"
              :cheked_show="true"
              :select_sh="state.getOneShipments?.id"
              @unmount_dbclick="unmount_dbclick"
              @unmount_sh="unmount_sh"
              :return_dbclick="true"
              :no_set="true"
              :is_search="false"
              data-testid="ModalShComlitUpdate-TableShipments"
            />
          </div>
        </div>

        <div
          width="300px;"
          class="flex_direction"
          data-testid="ModalShComlitUpdate-AdditionalInfo"
        >
          <div data-testid="ModalShComlitUpdate-AdditionalInfoNote">
            <h3 data-testid="ModalShComlitUpdate-AdditionalInfoNoteTitle">
              Примечание
            </h3>
            <textarea
              maxlength="250"
              v-model="state.description"
              disabled
              data-testid="ModalShComlitUpdate-AdditionalInfoNoteTextarea"
            ></textarea>
          </div>
          <div
            class="file_content"
            data-testid="ModalShComlitUpdate-AdditionalInfoDocuments"
          >
            <h3 data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTitle">
              Документы
            </h3>
            <div
              v-if="
                state.getOneShipments?.documents &&
                state.getOneShipments?.documents?.length
              "
              data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsList"
            >
              <table
                data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTable"
              >
                <thead
                  data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTableHead"
                >
                  <tr
                    data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTableHeadRow"
                  >
                    <th
                      data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTableHeadFileName"
                    >
                      Файл
                    </th>
                  </tr>
                </thead>
                <tbody
                  data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTableBody"
                >
                  <tr
                    v-for="fil of state.getOneShipments.documents"
                    :key="fil"
                    class="td-row"
                    @click="setDocs(fil)"
                    data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTableRow"
                  >
                    <td
                      data-testid="ModalShComlitUpdate-AdditionalInfoDocumentsTableRowFileName"
                    >
                      {{ fil.name }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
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
      <ModalKomplect
        v-if="state.selectShipment"
        :key="state.komplectGenerateKey"
        :shipment-id="state.selectShipment?.id"
        data-testid="ModalShComlitUpdate-ModalKomplect"
      />
      <ModalAddFile
        :parametrs="state.docFiles"
        v-if="state.isChangeFolderFile"
        @unmount="unmount"
        :typeGetFile="'getfile'"
        :key="state.keyWhenModalGenerate"
        data-testid="ModalShComlitUpdate-ModalAddFile"
      />
      <ModalOpenFile
        :parametrs="state.docFiles"
        v-if="state.showModalFiles"
        :key="state.keyWhenModalGenerateFileOpen"
        data-testid="ModalShComlitUpdate-ModalOpenFile"
      />
      <ModalUsersList
        v-if="state.showModalUser"
        :key="state.keyModalUser"
        :get_one="true"
        @unmount="unmount_user_modal"
        data-testid="ModalShComlitUpdate-ModalUsersList"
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
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalUsersList from '@/components/Users/ModalListUser';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect';
import ShipmentsHeader from '@/components/IssueShipment/ShipmentsHeader';
import { useModal } from '@/extensions/use-modal';
import { reactive, onMounted, computed, defineAsyncComponent } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useBuyerStore } from '@/stores/buyer';
import { useShipmentStore } from '@/stores/shipments';
import { IModalShComlitUpdateProps } from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import { dateToFormat, organiseListToFormat } from '@sep-erp-server/zod-shared';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const buyerStore = useBuyerStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalShComlitUpdateProps>(), {});

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  isChangeFolderFile: false,
  formData: new FormData(),
  komplectGenerateKey: random(1, 999),
  showModalUser: false,
  keyModalUser: random(1, 999),

  child: [],
  selectShipment: null,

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

const TableShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/TableKomplect')
);

const unmount_user_modal = data => {
  if (!data) return false;

  if (state.typeOpen == 'executor') state.createrUser = data;
  if (state.typeOpen == 'controller') state.responsibleUser = data;
  state.typeOpen = '';
};

/**
 * @TODO функция не определена.
 * @date 22.07.2024
 */
const unmount = data => {
  console.log(data);
};

/**
 * @TODO функция не определена.
 * @date 22.07.2024
 */
const unmount_sh = data => {
  console.log(data);
};

/**
 * @TODO функция не определена.
 * @date 22.07.2024
 */
const unmount_dbclick = data => {
  console.log(data);
};

/**
 * @TODO функция не определена.
 * @date 22.07.2024
 */
const setDocs = data => {
  console.log(data);
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  state.nameCheck = '';
  state.lastFormData = state.formData;
  state.table_document_key = random(1, 999);
  for (const fd of state.formData.getAll('document')) {
    state.documentsData.push(fd);
    state.nameCheck += ` ${fd.name}`;
  }
};

const childrenSord = async id => {
  try {
    const result = await shipmentsStore.fetchAllShipmentsById({
      id,
      light: true
    });

    if (!result) return destroyModalF();
    shipmentsStore.setOneShipment(result);

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });
    if (childrens) {
      const child = childrens.childrens.filter(el => el.id != result.id);
      state.childrens = child;
    }
    const res = [result];
    state.childrens.push(res[0]);
  } catch (err) {
    console.error(err, 'shipments modal beforeCreateF');
  }
};

const update = async () => {
  state.loader = true;
  const res = await shipmentsStore.fetchShComplitById(props.complit.id);

  state.date_shipments = res.date_shipments;
  state.date_shipments_fakt = dateToFormat(res.date_shipments_fakt);
  state.transport = res.transport;
  state.numberComplit = res.number_complit;

  state.child = res.shipments;

  let find = null;
  for (const item of state.child) {
    if (!item.parent_id) find = item;
  }
  if (find) await childrenSord(find.id);
  else if (state.child?.length) await childrenSord(state.child[0].id);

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

const openComplectation = shipment => {
  state.komplectGenerateKey = random(1, 999);
  state.selectShipment = shipment;
};

const selectUser = type => {
  state.typeOpen = type;

  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
};

const fetchUpdate = async () => {
  state.formData.append('id', props.complit.id);
  state.formData.append('description', state.description);

  const updateResult = await shipmentsStore.fetchCreateShUpdate(state.formData);
  if (updateResult)
    showMessage('', 'Обновление произошло успешно ' + state.numberComplit, 's');
  else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');

  return destroyModalF();
};

onMounted(async () => {
  state.loader = true;
  if (!props.complit) return destroyModalF();
  await buyerStore.fetchAllBuyers(true);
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
.file_div > div {
  margin: 0px;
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
