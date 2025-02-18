<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Информация об Отгрузке</h3>
        <div class="block head_block">
          <p>
            <span style="display: flex; align-items: center; float: left">
              <span>Дата фактический отгрузки: </span>
              <DatePicterCustom
                :key="state.date_shipments_fakt"
                :dateStart="state.date_shipments_fakt"
              />
            </span>
            <span>№ Отгрузки: </span>
            <input type="text" v-model="state.number_complit" />
            <span>Транспортная компания: </span>
            <input type="text" v-model="state.transport" />
          </p>
        </div>

        <div class="flex_direction">
          <div>
            <h3>Примечание</h3>
            <textarea maxlength="250" v-model="state.description"></textarea>
          </div>

          <div class="wh_50p">
            <h3>Файлы</h3>
            <TableDocument
              v-if="state.documentsData?.length"
              :title="''"
              :key="state.table_document_key"
              :documents="state.documentsData"
            />
          </div>
        </div>

        <div class="file_div">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
        </div>

        <div>
          <h3>Информация об отгруженном товаре</h3>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>№ Заказа/подзаказа</th>
                  <th>Артикул заказа/подзаказа</th>
                  <th>Наименование заказа/подзаказа</th>
                  <th>Наименование изделия</th>
                  <th>Кол-во</th>
                  <th>Комплектация</th>
                  <th>Обозначение</th>
                  <th>Дата факт. отгрузки</th>
                  <th>ФИО сборщика</th>
                  <th>ФИО контроль</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="sh of state.child" :key="sh">
                  <td class="center">{{ sh.number_order }}</td>
                  <!-- № Заказа/подзаказа -->
                  <td class="center">{{ sh?.product?.articl }}</td>
                  <!-- Артикул заказа/подзаказа -->
                  <td class="center">{{ sh.base }}</td>
                  <!-- Наименование заказа/подзаказа -->
                  <td class="center">{{ sh?.product?.name }}</td>
                  <!-- Наименование изделия -->
                  <td class="center">{{ sh.kol }}</td>
                  <!-- Кол-во -->
                  <td
                    class="center"
                    @click="openComplectation(sh.list_cbed_detal)"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      class="link_img"
                      atl="Показать"
                      v-if="sh.list_cbed_detal"
                    />
                    <p v-else>Нет комплектации</p>
                  </td>
                  <!-- Комплектация -->
                  <td class="center">{{ sh?.product?.designation }}</td>
                  <!-- Заводской номер -->
                  <td class="center">{{ state.date_shipments_fakt }}</td>
                  <!-- Дата факт. отгрузки -->
                  <td class="center cursor" @click="selectUser('executor')">
                    {{
                      state.creater_user
                        ? state.creater_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <!-- ФИО сборщика -->
                  <td class="center cursor" @click="selectUser('controller')">
                    {{
                      state.responsible_user
                        ? state.responsible_user?.initial
                        : 'Выбрать'
                    }}
                  </td>
                  <!-- ФИО контроль -->
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3>Информация о Заказе</h3>

          <ShipmentsHeader />

          <div
            v-if="
              state.childrens &&
              state.childrens?.length &&
              state.getOneShipments?.id
            "
          >
            <h4>Позиции по Счету:</h4>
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
            />
          </div>
        </div>

        <div width="300px;" class="flex_direction">
          <div>
            <h3>Примечание</h3>
            <textarea
              maxlength="250"
              v-model="state.description"
              disabled
            ></textarea>
          </div>
          <div class="file_content">
            <h3>Документы</h3>
            <div
              v-if="
                state.getOneShipments?.documents &&
                state.getOneShipments?.documents?.length
              "
            >
              <table>
                <thead>
                  <tr>
                    <th>Файл</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="fil of state.getOneShipments.documents"
                    :key="fil"
                    class="td-row"
                    @click="setDocs(fil)"
                  >
                    <td>{{ fil.name }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control" v-if="state.hasAcess">
            <button class="btn-status" @click="destroyModalF()">
              Отменить
            </button>
            <button class="btn-status" @click="combackComplit">
              Отменить отгрузку
            </button>
            <button class="btn-status btn-black" @click="fetchUpdate">
              Внести изменения в отгрузку
            </button>
          </div>
        </div>
      </div>
      <ModalKomplect
        v-if="state.parametrs_komplect"
        :key="state.komplect_generate_key"
        :parametrs="state.parametrs_komplect"
        :change_complect="state.change_complect"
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
import { useShipmentStore } from '@/stores/shipments';
import { IModalShComlitUpdateProps } from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import { differencesShipments, dateToFormat } from '@sep-erp-server/zod-shared';
import { useCompanyStore } from '@/stores/company';
import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';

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
  isChangeFolderFile: false,
  formData: new FormData(),
  change_complect: null,
  parametrs_komplect: null,
  komplect_generate_key: random(1, 999),
  showModalUser: false,
  keyModalUser: random(1, 999),

  child: [],

  number_complit: '',
  date_shipments: new Date().toLocaleDateString('ru-RU'),
  description: '',

  name_check: '',

  responsible_user: null,
  creater_user: null,
  typeOpen: '',

  loader: false,
  list_cbed_detal: [],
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

  if (state.typeOpen == 'executor') state.creater_user = data;
  if (state.typeOpen == 'controller') state.responsible_user = data;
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
  state.name_check = '';
  state.lastFormData = state.formData;
  state.table_document_key = random(1, 999);
  for (const fd of state.formData.getAll('document')) {
    state.documentsData.push(fd);
    state.name_check += ` ${fd.name}`;
  }
};

const childrenSord = async id => {
  try {
    state.list_cbed_detal = [];

    const result = await shipmentsStore.fetchAllShipmentsById({
      id,
      light: true
    });

    if (!result) return destroyModalF();
    shipmentsStore.setOneShipment(result);
    if (result.list_cbed_detal)
      state.list_cbed_detal = JSON.parse(result.list_cbed_detal);

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });
    if (childrens) {
      const child = childrens.childrens.filter(el => el.id != result.id);
      state.childrens = differencesShipments(child);
    }
    const res = differencesShipments([result]);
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
  state.number_complit = res.number_complit;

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

const openComplectation = komplect => {
  state.komplect_generate_key = random(1, 999);
  state.parametrs_komplect = komplect;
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
    showMessage(
      '',
      'Обновление произошло успешно ' + state.number_complit,
      's'
    );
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
