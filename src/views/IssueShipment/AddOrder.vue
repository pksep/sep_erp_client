<template>
  <div data-testid="AddAddOrder-Root">
    <h4
      v-if="Number(route.params.parent)"
      data-testid="AddAddOrder-AttachToOrderTitle"
    >
      Прикрепить к заказу
    </h4>
    <TableShipments
      v-if="state.getParentsShipments.length && Number(route.params.parent)"
      :shipmentsArr="state.getParentsShipments"
      :no_set="true"
      data-testid="AddAddOrder-ParentsShipmentsTable"
    />
    <h3 data-testid="AddAddOrder-OrderTitle">
      {{ route.params?.edit == 'true' ? 'Изменить' : 'Создать' }} заказ
      {{ state.numberOrder }}
    </h3>
    <div class="block" data-testid="AddAddOrder-Block">
      <p class="p_flex" data-testid="AddAddOrder-OrderDateSection">
        <span data-testid="AddAddOrder-OrderDateSection-Title"
          >Дата заказа:</span
        >
        <DatePicterCustom
          :key="dateToFormat(state.dateOrder)"
          @unmount="changeDatePicter"
          :dateStart="dateToFormat(state.dateOrder)"
          data-testid="AddAddOrder-OrderDateInput"
        />
        <span data-testid="AddAddOrder-OrderSelection-Title"
          >Выбрать изделие:
        </span>
        <span
          v-if="state.selectProduct"
          class="select_span_href"
          @click="openIzd(state.selectProduct)"
          data-testid="AddAddOrder-SelectProductLink"
        >
          {{ sliceNameHandle(state.selectProduct.name) }}
        </span>
        <button
          class="btn-small btn-add"
          @click="selectProduct"
          v-if="!state.getOneShipments?.sh_complits?.length"
          data-testid="AddAddOrder-SelectProductButton"
        >
          Выбрать
        </button>
        <span
          v-if="state.selectProductId"
          data-testid="AddAddOrder-CustomProductSection"
        >
          <button
            class="btn-small"
            @click="switchCustomProduct"
            v-if="!state.getOneShipments?.sh_complits?.length"
            data-testid="AddAddOrder-CreateCustomProductButton"
          >
            Создать КИ копированием
          </button>
          <span data-testid="AddAddOrder-CustomProductLabel">
            Кастомное изделие?: {{ state.isCustomProduct ? 'Да' : 'Нет' }}
          </span>
        </span>
        <span
          v-if="state.selectProductId"
          data-testid="AddAddOrder-QuantitySection"
        >
          <span data-testid="AddAddOrder-QuantitySection-Counter"
            >Количество:</span
          >
          <input
            type="number"
            min="1"
            v-model="state.kol"
            data-testid="AddAddOrder-QuantityInput"
          />
          <button
            v-if="
              state.hasAcess &&
              state.changeKol &&
              (route.params?.edit !== 'true' ||
                state.getOneShipments?.kol !== state.kol ||
                !state.isSwitchedProduct)
            "
            class="btn-add"
            @click="changeKolStart"
            data-testid="AddAddOrder-ApplyChangesButton"
          >
            Применить изменения
          </button>
        </span>
      </p>
      <p class="p_flex" data-testid="AddAddOrder-ShipmentDateSection">
        <span data-testid="AddAddOrder-ShipmentDateSection-PlanTitle"
          >Дата план. отгрузки:</span
        >
        <DatePicterCustom
          :key="dateToFormat(state.dateShipments)"
          @unmount="changeDatePicterShipments"
          :dateStart="dateToFormat(state.dateShipments)"
          data-testid="AddAddOrder-ShipmentDateSection-DatePicterCustomPlan"
        />

        <span>Дата по срочности :</span>
        <DatePicterCustom
          :key="dateToFormat(state.dateUrgency)"
          @unmount="changeDateUrgency"
          :date-start="
            state.dateUrgency ? dateToFormat(state.dateUrgency) : null
          "
          data-testid="AddAddOrder-ShipmentDateSection-DatePicterCustomShipment"
        />
        <button
          class="btn-del"
          @click="clearUrgencyDate"
          data-testid="AddAddOrder-ShipmentDateSection-urgencyDate"
        >
          X
        </button>
        <label
          for="bran"
          data-testid="AddAddOrder-ShipmentDateSection-Reservation"
          >Бронь:</label
        >
        <input
          id="bran"
          type="checkbox"
          v-model="state.bron"
          data-testid="AddAddOrder-ShipmentDateSection-ReservationInput"
        />

        <label for="file_folder" data-testid="AddAddOrder-Label-Basis"
          >Основание:</label
        >
        <span
          class="active"
          style="margin-left: 20px; margin-right: 20px"
          data-testid="AddAddOrder-Span-Basis"
        >
          {{ state.base }}
        </span>
        <span
          class="hover"
          @click="selectBuyer"
          data-testid="AddAddOrder-Span-Buyer"
          >Покупатель:</span
        >
        <span class="tooltip" data-testid="FileFolder-Span-Tooltip">
          <select
            class="select-small buyer_select"
            v-model="state.buyer"
            data-testid="AddAddOrder-Select-Buyer"
          >
            <option
              v-for="buyer in state.allBuyer"
              :key="buyer"
              :value="buyer.id"
              :data-testid="`AddAddOrder-Option-${buyer.name}`"
            >
              {{ buyer.name }}
            </option>
          </select>
          <span class="tooltiptext" data-testid="AddAddOrder-Span-TooltipText">
            {{ returnObj() }}</span
          >
        </span>
      </p>
    </div>

    <div class="table_block" data-testid="AddAddOrder-Div-TableBlock">
      <div class="specification" data-testid="AddAddOrder-Div-Specification">
        <h3 data-testid="AddAddOrder-H3-Kitting">Комплектация</h3>
        <TableSpetification
          :listCbed="state.listCbed"
          :listDetal="state.listDetal"
          :listPokDet="state.listPokDet"
          :materialList="state.materialList"
          :izd="state.selectProduct"
          :type_izd="'izd'"
          data-testid="AddAddOrder-TableSpetification"
        />
      </div>
      <div data-testid="AddAddOrder-Div-Note">
        <h3 data-testid="AddAddOrder-H3-Note">Примечание</h3>
        <textarea
          maxlength="250"
          v-model="state.description"
          data-testid="AddAddOrder-Textarea-Description"
        ></textarea>
        <h3
          class="link_h3"
          @click="historyAction()"
          data-testid="AddAddOrder-H3-ChangeHistory"
        >
          История изменений
        </h3>
      </div>
      <div class="file_content" data-testid="AddAddOrder-Div-FileContent">
        <h3 data-testid="AddAddOrder-H3-Documents">Документы</h3>
        <div
          v-if="state.documents.length"
          data-testid="AddAddOrder-Div-DocumentsList"
        >
          <table data-testid="AddAddOrder-Table-Documents">
            <thead data-testid="AddAddOrder-Thead-Documents">
              <tr data-testid="AddAddOrder-Tr-DocumentsHeaders">
                <th data-testid="AddAddOrder-Th-File">Файл</th>
              </tr>
            </thead>
            <tbody data-testid="AddAddOrder-Tbody-DocumentsRows">
              <tr
                v-for="fil of state.documents"
                :key="fil"
                class="td-row"
                @click="setDocs(fil)"
                :data-testid="`AddAddOrder-Tr-Document-${fil.name}`"
              >
                <td
                  :class="fil.ban ? 'del_background' : ''"
                  :style="fil.ava ? 'background: orange; ' : ''"
                  data-testid="AddAddOrder-Td-FileName"
                >
                  {{ fil.name }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style="height: 50px" data-testid="AddAddOrder-Div-FileLoader">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          <div
            class="btn-control"
            style="margin-top: 20px"
            v-if="state.hasAcess"
            data-testid="AddAddOrder-Div-ButtonControl"
          >
            <button
              class="btn-small"
              @click="addFileModal"
              data-testid="AddAddOrder-Button-AddFromBase"
            >
              Добавить из базы
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="state.childrens.length" data-testid="AddOrder-Div-OtherOrders">
      <h4 data-testid="AddOrder-H4-OtherOrders">Остальные заказы</h4>
      <TableShipments
        v-if="state.childrens.length"
        :shipmentsArr="state.childrens"
        :select_sh="state.getOneShipments?.id"
        :no_set="true"
        data-testid="AddOrder-TableShipments"
      />
    </div>
    <PrintComplect
      v-if="state.tablebody"
      :shipments="state.getOneShipments"
      @unmount_print="unmount_print"
      data-testid="AddOrder-PrintComplect"
    />
    <div
      class="container__out-btn-control"
      data-testid="AddOrder-Div-ButtonControl"
    >
      <div class="btn-control out-btn-control">
        <button
          class="btn-status"
          style="height: 0px"
          @click="printPage()"
          data-testid="AddOrder-Button-Print"
        >
          Печать
        </button>
        <button
          class="btn-status"
          style="height: 0px"
          @click="routerBack"
          data-testid="AddOrder-Button-Cancel"
        >
          Отменить
        </button>
        <div v-if="state.hasAcess" data-testid="AddOrder-Div-AcessButtons">
          <button
            class="btn-status"
            style="height: 0px"
            @click="addNewPositionProduct"
            data-testid="AddOrder-Button-AddNewProduct"
          >
            Добавить новое изделие к заказу
          </button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            v-if="!state.changeKol"
            @click="saveOrder"
            data-testid="AddOrder-Button-SaveOrder"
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
      :data-testid="`AddOrder-Modal-AllProduct${state.selectProductId}`"
    />
    <ModalProduct
      :id="state.parametrsProduct"
      :key="state.productModalKey"
      v-if="state.parametrsProduct"
      :data-testid="`AddOrder-Modal-Product${state.selectProductId}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`AddOrder-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
      :data-testid="`AddOrder-Modal-Detail${state.parametrsDetal}`"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      v-if="state.parametrsCbed"
      :data-testid="`AddOrder-Modal-Cbed${state.parametrsCbed}`"
    />
    <ModalListBuyer
      :key="state.keyGenerateBuyer"
      v-if="state.showBuyer"
      @unmount="unmount_buyer"
      :data-testid="`AddOrder-Modal-ListBuyer${state.keyGenerateBuyer}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :data-testid="`AddOrder-Modal-BaseFiles${state.fileModalKey}`"
    />
    <ModalHistoryAction
      v-if="state.actionModalKey && state.numberOrder"
      :key="state.actionModalKey"
      :type="'shipment'"
      :object_id="state.getOneShipments.id"
      :name="`Номер заказа: ${state.numberOrder}`"
      :data-testid="`AddOrder-Modal-HistoryAction${state.numberOrder}`"
    />
    <Loader v-if="state.loader" data-testid="AddOrder-Loader" />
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
import ModalHistoryAction from '@/components/ModalHistoryAction';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalAllProduct from '@/components/BaseProduct/ModalAllProduct';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import TableShipments from '@/components/IssueShipment/TableKomplect';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import { useBuyerStore } from '@/stores/buyer';
import { useProductStore } from '@/stores/product';
import TableSpetification from '@/components/CbEd/TableSptification';
import { useShipmentStore } from '@/stores/shipments';
import { openInNewTab } from '@sep-erp-server/zod-shared';
import {
  dateToTimestampFormat,
  dateToFormat,
  sliceName
} from '@sep-erp-server/zod-shared';

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const buyerStore = useBuyerStore();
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
  isChangeFolderFile: false,
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  loader: false,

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

  dateOrder: dateToTimestampFormat(`${new Date()}`),
  dateShipments: dateToTimestampFormat(`${new Date()}`),
  dateUrgency: null,
  kol: 1,
  bron: false,
  base: '',
  buyer: 0,
  selectProduct: null,
  selectProductId: null,
  description: '',
  nameCustomProduct: '',
  isCustomProduct: false,
  parametrsProduct: false,
  productModalKey: random(1, 999),

  numberOrder: null,

  showModalFile: false,
  fileModalKey: random(1, 999),

  tablebody: false,
  childrens: [],

  showAllComplect: false,

  changeKol: false,
  actionModalKey: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  allBuyer: computed(() => buyerStore.allBuyer),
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

const unmount_filemodal = res => {
  if (res) res.forEach(doc => state.documents.push(doc));
};

const unmount_print = () => {
  state.tablebody = false;
};

const unmount_product = async product => {
  if (!product) return 0;
  state.loader = true;
  if (route.params.edit === 'true' && state.isCustomProduct) {
    state.isSwitchedProduct = true;
  }

  state.isCustomProduct = product.is_custom;

  state.listCbed = product.listCbed;
  state.listDetal = product.listDetal;
  state.listPokDet = product.listPokDet;
  state.materialList = product.materialList;

  state.kol = 1;
  state.selectProductId = product.id;
  state.selectProduct = product;
  state.changeKol = false;
  state.loader = false;
};

const routerBack = async () => {
  await router.back();
  setTimeout(() => {
    location.reload();
  }, 500);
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

  state.listCbed = state.listCbed.map(cbed => {
    return { ...cbed, quantity: cbed.quantity * state.kol };
  });
  state.listDetal = state.listDetal.map(detal => {
    return { ...detal, quantity: detal.quantity * state.kol };
  });
  state.listPokDet = state.listPokDet.map(pokdet => {
    return { ...pokdet, quantity: pokdet.quantity * state.kol };
  });
  state.materialList = state.materialList.map(material => {
    return { ...material, quantity: material.quantity * state.kol };
  });

  state.changeKol = false;
  state.loader = false;
};

const historyAction = () => {
  state.actionModalKey = random(1, 888);
};

const switchCustomProduct = () => {
  state.isSwitchedProduct = true;

  state.selectProductId
    ? openInNewTab(`/product/edit/true/${state.selectProductId}`)
    : openInNewTab(`/createproduct`);
};

const returnObj = () => {
  if (!state.buyer) return 'нет';
  const buyer = state.allBuyer.filter(e => e.id == state.buyer);
  if (!buyer || !buyer.length) return 'нет';
  return buyer[0]?.name || 'нет';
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

const clearUrgencyDate = () => {
  state.dateUrgency = null;
};

const editVariable = async () => {
  state.dateOrder = state.getOneShipments?.date_order;
  state.dateShipments = state.getOneShipments?.date_shipments;
  if (state.getOneShipments?.date_by_urgency)
    state.dateUrgency = state.getOneShipments.date_by_urgency;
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

    state.listCbed = res.listCbed.map(item => {
      return { ...item, quantity: item.quantity * state.kol };
    });
    state.listDetal = res.listDetal.map(item => {
      return { ...item, quantity: item.quantity * state.kol };
    });
    state.listPokDet = res.listPokDet.map(item => {
      return { ...item, quantity: item.quantity * state.kol };
    });
    state.materialList = res.materialList.map(item => {
      return { ...item, quantity: item.quantity * state.kol };
    });

    if (state.isCustomProduct && state.selectProduct) {
      const { name } = state.selectProduct;
      const chank = name?.split('№')[0];
      state.nameCustomProduct = chank?.split('КИ')[1]?.trim();
    }
  }
  if (state.getOneShipments?.documents)
    state.documents = state.getOneShipments.documents;
  state.description = state.getOneShipments.description;

  await nextTick();
  state.changeKol = false;
};

const updateData = async (id = Number(route.params.id)) => {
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

  state.selectProductId = shipments.productId;

  const shipIdForChildren = shipments.parent_id || shipments.id;

  const childrens = await shipmentsStore.fetchIncludesFolderSh({
    id: shipIdForChildren,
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
  shipmentsStore.setOneShipment(null);

  shipmentsStore.filterToParentShipments(id);

  router.push(`/addorder/false/${id}/${0}`);
};

const changeDatePicter = date => {
  state.dateOrder = dateToTimestampFormat(date);
};

const changeDatePicterShipments = date => {
  state.dateShipments = dateToTimestampFormat(date);
};

const changeDateUrgency = date => {
  state.dateUrgency = date === null ? null : dateToTimestampFormat(date);
};

const selectProduct = () => {
  state.kol = 1;
  state.showProduct = true;
  state.keyProductModal = random(1, 999);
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

  const data: any = {
    date_order: state.dateOrder,
    date_shipments: state.dateShipments,
    kol: state.kol,
    bron: state.bron,
    base: state.base,
    buyer: state.buyer,
    is_custom_product: state.isCustomProduct,
    description: state.description,
    name_custom_product: state.nameCustomProduct
  };

  if (state.dateUrgency) data.date_by_urgency = state.dateUrgency;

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

  await buyerStore.fetchAllBuyers(true);
  state.loader = false;

  state.listCbed = [];
  state.listDetal = [];
  state.listPokDet = [];
  state.materialList = [];

  if (edit === 'true') {
    await updateData();
  } else if (Number(parent_id)) {
    shipmentsStore.filterToParentShipments(Number(parent_id));
  }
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

.specification {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
