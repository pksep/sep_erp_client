<template>
  <div>
    <h4 v-if="Number(route.params.parent)">Прикрепить к заказу</h4>
    <TableShipments
      v-if="state.getParentsShipments.length && Number(route.params.parent)"
      :shipmentsArr="state.getParentsShipments"
      :no_set="true"
    />
    <h3>
      {{ route.params?.edit == 'true' ? 'Изменить' : 'Создать' }} заказ
      {{ state.numberOrder }}
    </h3>
    <div class="block">
      <p class="p_flex">
        <span>Дата заказа:</span>
        <DatePicterCustom
          :key="dateToFormat(state.date_order)"
          @unmount="changeDatePicter"
          :dateStart="dateToFormat(state.date_order)"
        />
        <span>Выбрать изделие: </span>
        <span
          v-if="state.selectProduct"
          class="select_span_href"
          @click="openIzd(state.selectProduct)"
          >{{ sliceNameHandle(state.selectProduct.name) }}</span
        >
        <button class="btn-small btn-add" @click="selectProduct">
          Выбрать
        </button>

        <input
          type="text"
          v-model="state.nameCustomProduct"
          v-if="
            (state.isCustomProduct && route.params.edit !== 'true') ||
            (state.isCustomProduct && state.isSwitchedProduct)
          "
          @blur="checkDesignationUniq"
          placeholder="Введите название изделия"
          style="width: 200px"
        />
        <label for="is_custom_product">Кастомное изделие ?:</label>
        <input
          :disabled="route.params.edit === 'true' && state.isCustomProduct"
          id="is_custom_product"
          type="checkbox"
          @change="
            () => {
              state.isSwitchedProduct = true;
            }
          "
          v-model="state.isCustomProduct"
        />

        <span>Количество:</span>
        <input
          type="number"
          min="1"
          v-model="state.kol"
          :disabled="state.isCustomProduct"
        />
        <button
          v-if="
            state.hasAcess &&
            state.changeKol &&
            (route.params?.edit !== 'true' ||
              state.getOneShipments?.kol !== state.kol)
          "
          class="btn-add"
          @click="changeKolStart"
        >
          Применить изменения
        </button>
      </p>

      <p class="p_flex">
        <span>Дата план. отгрузки:</span>
        <DatePicterCustom
          :key="dateToFormat(state.date_shipments)"
          @unmount="changeDatePicterShipments"
          :dateStart="dateToFormat(state.date_shipments)"
        />
        <label for="bran">Бронь:</label>
        <input id="bran" type="checkbox" v-model="state.bron" />

        <label for="file_folder">Основание:</label>
        <span class="active" style="margin-left: 20px; margin-right: 20px">{{
          state.base
        }}</span>

        <span class="hover" @click="selectBuyer">Покупатель:</span>

        <span class="tooltip">
          <select class="select-small buyer_select" v-model="state.buyer">
            <option
              v-for="buyer in state.allBuyer"
              :key="buyer"
              :value="buyer.id"
            >
              {{ buyer.name }}
            </option>
          </select>
          <span class="tooltiptext"> {{ returnObj() }}</span>
        </span>
      </p>
    </div>

    <div class="table_block">
      <div>
        <h3>Комплектация изделия</h3>
        <table>
          <thead>
            <tr>
              <th>№</th>
              <th>Тип</th>
              <th>Обозначением</th>
              <th style="width: 400px">Наименование СБ или детали</th>
              <th>Кол-во</th>
            </tr>
          </thead>

          <tbody v-for="(obj, inx) of state.list_cbed_detal" :key="obj">
            <tr
              style="position: relative"
              class="td-row"
              @click="
                e => {
                  selectTr(inx, (e.target as HTMLElement).parentElement);
                }
              "
            >
              <td>{{ inx + 1 }}</td>
              <td class="center">{{ obj.type == 'cbed' ? 'СБ' : 'Д' }}</td>
              <td>{{ obj.obj.designation }}</td>
              <td @dblclick="showInformIzdel(obj.obj.id, obj.type)">
                {{ obj.obj.name }}
              </td>

              <td class="center">
                <input
                  type="number"
                  :disabled="!state.isCustomProduct"
                  :value="obj.kol"
                  class="input_kol center"
                  min="1"
                  @change="
                    e =>
                      editKolVo(
                        inx,
                        (e.target as HTMLInputElement).value,
                        state.list_cbed_detal
                      )
                  "
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div class="btn-control" v-if="state.hasAcess && state.isCustomProduct">
          <button
            class="btn-small btn-add"
            v-if="state.tr"
            @click="updateKolvo"
          >
            Обновить спетификацию
          </button>
          <button class="btn-small" @click="deleteCbEdDetal">Удалить</button>
          <button class="btn-small" @click="addCbEdDetal">
            Добавить СБ/деталь
          </button>
        </div>

        <!-- Комплектация -->
        <div class="scroll-table">
          <div
            class="card"
            @click="state.showAllComplect = !state.showAllComplect"
          >
            {{ state.showAllComplect ? 'Закрыть' : 'Открыть' }} спетификацию
            Задачи на отгрузку
          </div>
          <table v-if="state.showAllComplect">
            <thead>
              <tr>
                <th>№</th>
                <th>Тип</th>
                <th>Обозначение</th>
                <th style="width: 400px">Наименование СБ или детали</th>
                <th>Кол-во</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(obj, inx) of state.list_hidden_cbed_detal"
                :key="obj"
                class="td-row"
              >
                <td>{{ inx + 1 }}</td>
                <td class="center">{{ obj.type == 'cbed' ? 'СБ' : 'Д' }}</td>
                <td>{{ obj.obj.designation }}</td>
                <td @click="showInformIzdel(obj.obj.id, obj.type)">
                  {{ obj.obj.name }}
                </td>
                <td class="center">{{ obj.kol }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <h3>Примечание</h3>
        <textarea maxlength="250" v-model="state.description"></textarea>
        <h3 class="link_h3" @click="historyAction()">История изменений</h3>
      </div>
      <div class="file_content">
        <h3>Документы</h3>
        <div v-if="state.documents.length">
          <table>
            <thead>
              <tr>
                <th>Файл</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="fil of state.documents"
                :key="fil"
                class="td-row"
                @click="setDocs(fil)"
              >
                <td
                  :class="fil.ban ? 'del_background' : ''"
                  :style="fil.ava ? 'background: orange; ' : ''"
                >
                  {{ fil.name }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style="height: 50px">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          <div
            class="btn-control"
            style="margin-top: 20px"
            v-if="state.hasAcess"
          >
            <button class="btn-small" @click="addFileModal">
              Добавить из базы
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="state.childrens.length">
      <h4>Остальные заказы</h4>
      <TableShipments
        v-if="state.childrens.length"
        :shipmentsArr="state.childrens"
        :select_sh="state.getOneShipments?.id"
        :no_set="true"
      />
    </div>

    <PrintComplect
      v-if="state.tablebody"
      :shipments="state.getOneShipments"
      @unmount_print="unmount_print"
    />

    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control">
        <button class="btn-status" style="height: 0px" @click="printPage()">
          Печать
        </button>
        <button class="btn-status" style="height: 0px" @click="router.back()">
          Отменить
        </button>
        <div v-if="state.hasAcess">
          <button
            class="btn-status"
            style="height: 0px"
            @click="addNewPositionProduct"
          >
            Добавить новое изделие к заказу
          </button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            @click="saveOrder"
          >
            Сохранить Заказ
          </button>
        </div>
      </div>
    </div>

    <ModalAllProduct
      v-if="state.showProduct"
      :key="state.keyProductModal"
      @unmount="unmount_product"
    />
    <ModalBaseProductAll
      v-if="state.showModalDetalCb"
      :key="state.keyModalDetalCb"
      :enum="'two'"
      @unmount="responseDetalCb"
    />
    <ModalProduct
      :id="state.parametrsProduct"
      :key="state.productModalKey"
      v-if="state.parametrsProduct"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      v-if="state.parametrsCbed"
    />
    <ModalListBuyer
      :key="state.keyGenerateBuyer"
      v-if="state.showBuyer"
      @unmount="unmount_buyer"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmountFileModal"
    />
    <ModalHistoryAction
      v-if="state.actionModalKey && state.numberOrder"
      :key="state.actionModalKey"
      :type="'shipment'"
      :object-id="state.getOneShipments.id"
      :name="state.historyActionName"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0
 * [DiscoveryConditions]:
 *
 */

import { random } from 'lodash';
import PrintComplect from '@/components/IssueShipment/PrintComplect';
import DatePicterCustom from '@/UI/DatePicter';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalAllProduct from '@/components/BaseProduct/ModalAllProduct';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import TableShipments from '@/components/IssueShipment/TableKomplect';
import ModalBaseProductAll from '@/components/BaseProduct/ModalBaseProductAll';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import { IzdType, ModelDocuments } from '@sep-erp-server/zod-shared';
import { sha256 } from 'js-sha256';
import {
  eSelectSpan,
  dateToTimestampFormat,
  dateToFormat,
  sliceName
} from '@sep-erp-server/zod-shared';
import { useCompanyStore } from '@/stores/company';
import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const companyStore = useCompanyStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const state = reactive({
  showProduct: false,
  keyProductModal: random(1, 999),
  isSwitchedProduct: false,
  idWithThisDesignation: Number(route.params.id),
  hashObjet: {},
  showModalDetalCb: false,
  keyModalDetalCb: random(1, 999),
  isChangeFolderFile: false,
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  select_tr_inx: null,
  tr: null,
  formData: new FormData(),
  documents: [],
  itemFiles: null,

  detalModalKey: random(1, 999),
  parametrsDetal: false,
  parametrsCbed: null,
  cbedModalKey: random(1, 999),
  showBuyer: false,
  keyGenerateBuyer: random(1, 999),
  documentsData: [],

  date_order: dateToTimestampFormat(new Date()),
  date_shipments: dateToTimestampFormat(new Date()),
  kol: 1,
  bron: false,
  base: '',
  buyer: 0,
  selectProduct: null,
  description: '',
  nameCustomProduct: '',
  list_cbed_detal: [],
  list_hidden_cbed_detal: [],
  isCustomProduct: false,
  parametrsProduct: false,
  productModalKey: random(1, 999),

  numberOrder: null,

  showModalFile: false,
  fileModalKey: random(1, 999),

  tablebody: false,
  childrens: [],

  showAllComplect: false,
  historyActionName: computed(() => [
    {
      key: 'Номер заказа:',
      value: state.numberOrder
    }
  ]),
  changeKol: false,
  actionModalKey: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  allBuyer: computed(() => companyStore.allBuyer),
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  getParentsShipments: computed(() => shipmentsStore.getParentsShipments)
});

watch(
  () => state.kol,
  (newVal, OldValue) => {
    if (newVal !== OldValue) {
      state.changeKol = true;
    }
  }
);

watch(
  () => state.isCustomProduct,
  async val => {
    state.kol = 1;

    if (val) {
      await changeKolForCustom();
      state.selectProduct = null;
    } else {
      if (state.isSwitchedProduct) {
        state.list_cbed_detal = [];
        state.list_hidden_cbed_detal = [];
      }
    }
    await nextTick();

    state.changeKol = false;
  }
);

watch(
  () => state.getOneShipments,
  val => {
    if (!val) return false;
  }
);

const unmount_buyer = buyer => {
  if (buyer) state.buyer = buyer.id;
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;

  for (const doc of e.formData.getAll('document')) {
    state.documents.push(doc);
  }
};

const unmountFileModal = (res: ModelDocuments): void => {
  if (res) res.forEach(doc => state.documents.push(doc));
};

const unmount_print = () => {
  state.tablebody = false;
};

const organiseListCbedDetal = (obj: any, type: IzdType) => {
  return {
    type: type,
    obj: {
      id: obj.id,
      name: obj.name,
      designation: obj.designation
    },
    kol: obj.quantity
  };
};

const unmount_product = async product => {
  if (!product) return 0;
  state.isCustomProduct = false;
  state.list_cbed_detal = [];
  state.loader = true;
  if (route.params.edit === 'true' && state.isCustomProduct) {
    state.isSwitchedProduct = true;
  }
  for (const listCbedItem of product.listCbed) {
    state.list_cbed_detal.push(
      organiseListCbedDetal(listCbedItem, IzdType.cbed)
    );
  }
  const cbedDetalCopy = state.list_cbed_detal.slice(0);
  state.list_hidden_cbed_detal = await shipmentsStore.fetchOrganiseChildrenList(
    {
      entity: JSON.stringify(
        cbedDetalCopy.map(cbedDetalEntity => {
          return {
            id: cbedDetalEntity.obj.id,
            quantity: cbedDetalEntity.kol,
            type: IzdType.cbed
          };
        })
      )
    }
  );
  for (const listDetalItem of product.listDetal) {
    state.list_cbed_detal.push(
      organiseListCbedDetal(listDetalItem, IzdType.detal)
    );
  }

  state.kol = 1;
  state.selectProduct = product;
  state.changeKol = false;
  state.loader = false;
};

const changeKolForCustom = async () => {
  state.loader = true;
  state.list_cbed_detal = [];
  state.list_hidden_cbed_detal = [];

  for (const listCbedItem of state.selectProduct.listCbed) {
    state.list_cbed_detal.push(
      organiseListCbedDetal(listCbedItem, IzdType.cbed)
    );
  }

  const cbedDetalCopy = state.list_cbed_detal.slice(0);
  state.list_hidden_cbed_detal = await shipmentsStore.fetchOrganiseChildrenList(
    {
      entity: JSON.stringify(
        cbedDetalCopy.map(cbedDetalEntity => {
          return {
            id: cbedDetalEntity.obj.id,
            quantity: cbedDetalEntity.kol,
            type: IzdType.cbed
          };
        })
      )
    }
  );
  for (const listDetalItem of state.selectProduct.listDetal) {
    state.list_cbed_detal.push(
      organiseListCbedDetal(listDetalItem, IzdType.detal)
    );
  }
  state.loader = false;
};

const setDocs = dc => {
  state.itemFiles = dc;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const changeKolStart = async () => {
  if (!state.selectProduct) return 0;
  state.loader = true;
  const savedKol = state.kol;

  await unmount_product(state.selectProduct);

  state.kol = savedKol;
  await nextTick();

  state.list_cbed_detal = state.list_cbed_detal.map(listCbedDetal => {
    return {
      ...listCbedDetal,
      kol: listCbedDetal.kol * state.kol
    };
  });

  state.list_hidden_cbed_detal = state.list_hidden_cbed_detal.map(
    listCbedDetal => {
      return {
        ...listCbedDetal,
        kol: listCbedDetal.kol * state.kol
      };
    }
  );

  state.changeKol = false;
  state.loader = false;
};

const historyAction = () => {
  state.actionModalKey = random(1, 888);
};

const returnObj = () => {
  if (!state.buyer) return 'нет';
  const buyer = state.allBuyer.filter(e => e.id == state.buyer);
  if (!buyer || !buyer.length) return 'нет';
  return buyer[0]?.name || 'нет';
};
const checkDesignationUniq = async () => {
  if (state.nameCustomProduct === '-') {
    state.idWithThisDesignation = 0;
    return;
  }
  const hash = sha256(state.nameCustomProduct);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisDesignation = state.hashObjet[hash];
  } else {
    const result = await productStore.checkDesignationUniq(
      state.nameCustomProduct
    );
    state.idWithThisDesignation = result;
    state.hashObjet[hash] = result;
  }
  if (
    state.idWithThisDesignation !== Number(route.params.id) &&
    state.idWithThisDesignation
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
};
const printPage = () => {
  state.tablebody = true;
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

const selectBuyer = () => {
  state.showBuyer = true;
  state.keyGenerateBuyer = random(1, 999);
};

const editVariable = async () => {
  state.date_order = state.getOneShipments?.date_order;
  state.date_shipments = state.getOneShipments?.date_shipments;
  state.kol = state.getOneShipments?.kol;
  state.bron = state.getOneShipments?.bron;
  state.base = state.getOneShipments?.base;
  state.buyer = state.getOneShipments?.buyer?.id;
  state.numberOrder = state.getOneShipments?.number_order;
  state.isCustomProduct = state.getOneShipments?.is_custom_product;

  if (state.getOneShipments?.productId) {
    const res = await productStore.getAllProductByIdLight(
      state.getOneShipments.productId
    );
    if (res) state.selectProduct = res;

    if (state.isCustomProduct && state.selectProduct) {
      const { name } = state.selectProduct;
      const chank = name?.split('№')[0];
      state.nameCustomProduct = chank?.split('КИ')[1]?.trim();
    }
  }
  if (state.getOneShipments?.documents)
    state.documents = state.getOneShipments.documents;
  try {
    if (state.getOneShipments?.list_cbed_detal)
      state.list_cbed_detal = JSON.parse(state.getOneShipments.list_cbed_detal);
    if (state.getOneShipments?.list_hidden_cbed_detal)
      state.list_hidden_cbed_detal = JSON.parse(
        state.getOneShipments.list_hidden_cbed_detal
      );
  } catch (e) {
    console.error(e);
  }
  state.description = state.getOneShipments.description;
};

const updateData = async (id = route.params.id) => {
  const shipments = await shipmentsStore.fetchAllShipmentsById({
    id,
    light: true
  });
  if (!shipments) {
    state.loader = false;
    return router.back();
  }
  shipmentsStore.setOneShipment(shipments);
  editVariable();

  const ship_id_for_children = shipments.parent_id || shipments.id;

  const childrens = await shipmentsStore.fetchIncludesFolderSh({
    id: ship_id_for_children,
    includes: ['childrens']
  });
  if (childrens)
    state.childrens = childrens.childrens.filter(el => el.id != shipments.id);
  state.childrens.push(shipments);
};

const addNewPositionProduct = async () => {
  if (route.params.edit != 'true')
    return showMessage('', 'Сначала сохраните заказ', 'w');
  if (!route.params.id)
    return showMessage(
      '',
      'Выберите заказ к которому хотите присвоить изделие',
      'w'
    );

  const id = state.getOneShipments?.parent_id || route.params.id;

  state.loader = true;
  await updateData(id);
  state.loader = false;

  shipmentsStore.filterToParentShipments(id);

  router.push(`/addorder/false/${id}/${0}`);
};

const addCbEdDetal = () => {
  state.showModalDetalCb = true;
  state.keyModalDetalCb = random(1, 999);
};

const changeDatePicter = date => {
  state.date_order = dateToTimestampFormat(date);
};

const changeDatePicterShipments = date => {
  state.date_shipments = dateToTimestampFormat(date);
};

const selectProduct = () => {
  state.kol = 1;
  state.showProduct = true;
  state.keyProductModal = random(1, 999);
};

/**
 * Добавляем СБ или Д
 */
const responseDetalCb = async (res, kolvo = 1) => {
  if (!res) return false;
  state.loader = true;
  let isChange = false;

  state.list_cbed_detal = state.list_cbed_detal.map(listItem => {
    if (listItem.obj.id === res.obj.id && listItem.type === res.type) {
      isChange = true;
      return {
        ...listItem,
        kol: listItem.kol + kolvo
      };
    } else {
      return listItem;
    }
  });

  if (!isChange) {
    state.list_cbed_detal.push(
      organiseListCbedDetal(
        { ...res.obj, quantity: kolvo },
        IzdType.cbed === res.type ? IzdType.cbed : IzdType.detal
      )
    );
  }
  if (res.type === IzdType.cbed) {
    state.list_hidden_cbed_detal =
      await shipmentsStore.fetchOrganiseChildrenList({
        entity: JSON.stringify([
          {
            id: res.obj.id,
            quantity: kolvo,
            type: IzdType.cbed
          }
        ]),
        listHidden: JSON.stringify(state.list_hidden_cbed_detal)
      });
  }

  state.loader = false;
};

// ТО DO: Изменение работает только для определенного элемента на детей оно не распростроняется!!!
const editKolVo = (inx, val, arr) => {
  if (!arr[inx].kol) return false;

  const new_kol = Number(val);
  arr[inx].kol = new_kol;
};

const updateKolvo = async () => {
  state.loader = true;

  const difference_array = state.list_cbed_detal;
  state.list_cbed_detal = [];
  state.list_hidden_cbed_detal = [];
  for (const item of difference_array) {
    await responseDetalCb(item, item.kol);
  }

  state.tr = null;
  state.loader = false;
};

const deleteCbEdDetal = () => {
  if (state.select_tr_inx == null) return 0;

  state.list_cbed_detal = state.list_cbed_detal.filter(
    (_, inx) => inx != state.select_tr_inx
  );
  state.select_tr_inx = null;
};

const selectTr = (inx, e) => {
  if (state.select_tr_inx == inx && state.tr) {
    state.tr.classList.remove('td-row-all');
    return (state.select_tr_inx = null);
  }

  state.tr = eSelectSpan(state.tr, e);
  state.select_tr_inx = inx;
};

const saveOrder = async () => {
  if (
    state.idWithThisDesignation !== Number(route.params.id) &&
    state.idWithThisDesignation &&
    state.isCustomProduct
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
  if (!state.isCustomProduct && !state.selectProduct)
    return showMessage('', 'Выберите Изделие', 'w');

  if (state.tr)
    return showMessage(
      '',
      'Вы не обновили Комплектацию изделия которое изменяли!',
      'w'
    );

  if (!state.buyer)
    return showMessage('', 'Выберите Покупателя или склад', 'w');

  const data = {
    date_order: state.date_order,
    date_shipments: state.date_shipments,
    kol: state.kol,
    bron: state.bron,
    base: state.base,
    buyer: state.buyer,
    is_custom_product: state.isCustomProduct,
    description: state.description,
    list_cbed_detal: JSON.stringify(state.list_cbed_detal),
    list_hidden_cbed_detal: JSON.stringify(state.list_hidden_cbed_detal),
    name_custom_product: state.nameCustomProduct
  };

  if (state.documentsData.length) {
    const new_arr = [];
    for (const dat of state.documentsData) {
      new_arr.push(dat.id);
    }
    data['documentsData'] = JSON.stringify(new_arr);
  }

  if (state.selectProduct) {
    data['product'] = {
      id: state.selectProduct.id,
      name: state.selectProduct.name
    };
  }

  try {
    if (route.params.edit === 'true') {
      data['id'] = state.getOneShipments?.id;
      state.formData.append('data', JSON.stringify(data));

      state.loader = true;
      const res = await shipmentsStore.fetchUpdateShipments(state.formData);
      state.loader = false;

      if (res) {
        showMessage('', 'Заказ успешно обновлен!', 's');
      } else {
        showMessage('', 'Произошла ошибка при создании заказа', 'e');
      }

      window.location.reload();
      return;
    }

    if (Number(route.params.parent))
      data['parent_id'] = Number(route.params.parent);

    state.formData.append('data', JSON.stringify(data));

    state.loader = true;
    const res = await shipmentsStore.fetchCreateShipments(state.formData);

    state.loader = false;

    if (res) {
      showMessage('', 'Заказ успешно создан!', 's');
      router.push(`/addorder/true/false/${res.id}`);
    } else {
      showMessage('', 'Произошла ошибка при создании заказа', 'e');
    }

    nextTick(() => {
      setTimeout(() => window.location.reload(), 1000);
    });
  } catch (err) {
    showMessage('', 'Произошла ошибка', 'e');
    console.error(err);
  }
};

const showInformIzdel = (id, type) => {
  if (type == 'cbed') {
    if (id) {
      state.parametrsCbed = id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == 'detal') {
    if (id) {
      state.parametrsDetal = id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const openIzd = izd => {
  if (!izd || !izd.id) return false;
  state.parametrsProduct = izd.id;
  state.productModalKey = random(1, 999);
};

const sliceNameHandle = str => {
  return sliceName(str, 32);
};

onMounted(async () => {
  const { parent: parent_id, edit, id: params_id } = route.params;

  if (edit === 'true' && !params_id) {
    return router.back();
  }

  state.loader = true;

  await companyStore.fetchAllCompaniesPagination({
    filterByTypes: [EnumCompanyType.buyer]
  });

  state.list_cbed_detal = [];
  state.list_hidden_cbed_detal = [];

  if (edit === 'true') {
    await updateData();
  } else if (Number(parent_id)) {
    shipmentsStore.filterToParentShipments(Number(parent_id));
  }

  state.loader = false;
});
</script>

<style scoped>
.card {
  width: 90%;
  height: 40px;
}
.buyer_select {
  width: fit-content;
}
.file_content {
  max-width: 500px;
  padding: 40px;
}
.file_content td {
  max-width: 500px !important;
  overflow: hidden;
}
select {
  width: 100px;
}
label {
  margin: 0px;
  padding: 0px;
  color: black;
  font-weight: bold;
  margin-left: 5px;
  font-size: 15px;
  cursor: pointer;
  user-select: none;
}
.input_kol {
  width: 50px;
}
.block p * {
  margin-left: 5px;
}
.block p input[type='text'],
.block p input[type='number'] {
  width: 60px;
}
.table_block {
  display: flex;
}
.table_block div {
  margin: 10px;
}
textarea {
  height: 140px;
}
.out-btn-control {
  position: fixed;
  width: 85%;
  bottom: 10px;
}
.p_flex {
  display: flex;
  align-items: center;
}
.table_inform th {
  width: 200px;
}
.hover {
  text-decoration: underline;
}
</style>
