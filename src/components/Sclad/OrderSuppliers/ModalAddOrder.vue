<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Создание заказа поставщика</h3>

        <SelectTypeObject
          :typeComing="state.typeComing"
          :key="state.typeComing"
          @unmount="e => (state.typeComing = e)"
        />

        <div class="block header_block">
          <div>
            <span>Поставщик: </span>
            <p v-if="state.typeComing === 'Поставщики'">
              <input
                type="text"
                :value="state.provider ? state.provider.name : ''"
              />
              <button class="btn-small" @click="addProvider">Выбрать</button>
            </p>
            <p v-else style="font-weight: bold">{{ state.typeComing }}</p>
          </div>
          <button class="btn" @click="state.typeComing = ''">
            Изменить выбор
          </button>
        </div>

        <!-- Приход от поставщиков -->
        <div v-if="state.typeComing === 'Поставщики'">
          <div class="block two_header">
            <p>
              <span>№ Счета: </span>
              <input type="text" v-model="state.number_check" />
              <span>Сумма счета, руб:</span>
              <input type="text" v-model="state.count" />
            </p>
            <p>
              <span>Планируемая дата прихода:</span>
              <DatePicterCustom
                :key="state.date_shipments"
                @unmount="unmount_date_picters"
                :dateStart="state.date_shipments"
              />
              <span>НДС %: </span>
              <input type="text" v-model="state.nds" />
            </p>
          </div>

          <div class="block" style="padding: 5px" v-if="!props.only_view">
            <p style="margin: 5px">
              <label for="docsFileSelected" class="btn-small btn_file"
                >Загрузить счет</label
              >
              <input
                id="docsFileSelected"
                @change="e => addDock(e)"
                type="file"
                style="display: none"
                required
                multiple
              />
              <span class="active" @click="openFiles()">{{
                state.name_check
              }}</span>
            </p>
          </div>

          <div>
            <h3>Дефицитный материал</h3>
            <TableObjects @unmount="unmount_table" />
          </div>

          <div class="btn-control" v-if="state.hasAcess && !props.only_view">
            <button class="btn-small btn-add" @click="pushMaterial">
              Добавить к поставщику
            </button>
          </div>

          <div class="table_material_provider scroll-table">
            <h3>Список поставляемого поставщиком</h3>
            <TableMaterialFilter
              :id_product="state.id_product"
              :key="state.table_key"
              :is_empty="state.is_empty"
              @unmount-material="selectDeficitMaterial"
            />
          </div>

          <div class="btn-control" v-if="state.hasAcess && !props.only_view">
            <button class="btn-small btn-add" @click="pushMaterial">
              Добавить к поставщику
            </button>
          </div>

          <div>
            <h3 class="link_h3" @click="newPosition">Выбранные позиции</h3>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Обозначение</th>
                    <th>Наименование</th>
                    <th>ЕИ</th>
                    <th>Кол-во</th>
                    <th>Сумма, руб (за шт.)</th>
                    <th>Примечание</th>
                    <th>Тип</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(pos, inx) of state.position_lists"
                    :key="pos"
                    class="td-row"
                    @click="setSelected(pos)"
                  >
                    <td
                      @keyup="
                        e =>
                          editDesignation(
                            inx,
                            (e.target as HTMLElement).innerText
                          )
                      "
                      contenteditable="true"
                    >
                      {{ pos.designation }}
                    </td>
                    <td>{{ pos.name }}</td>
                    <td class="center">
                      <select
                        class="select-small"
                        v-model="pos.units_type"
                        v-if="pos?.units_measurement"
                      >
                        <option
                          v-for="item of pos.units_measurement"
                          :key="item"
                          :value="item.units_type"
                        >
                          {{ returnEzNames(item.units_type) }}
                        </option>
                      </select>
                      <span
                        v-else
                        :value="pos.units_type"
                        v-text="returnEzNames(pos.units_type)"
                      ></span>
                    </td>
                    <td
                      @keyup="
                        e => editKol(inx, (e.target as HTMLElement).innerText)
                      "
                      @click="editKol(inx, null)"
                      contenteditable="true"
                    >
                      {{ pos.kol }}
                    </td>
                    <td class="tooltip">
                      <input
                        type="number"
                        @change="
                          e =>
                            editSum(inx, (e.target as HTMLInputElement).value)
                        "
                        @click="editSum(inx, null)"
                        min="0"
                        :value="pos.sum"
                      />
                      <span class="tooltiptext" contenteditable="false">{{
                        Number(pos.kol) * Number(pos.sum)
                      }}</span>
                    </td>
                    <td
                      @keyup="
                        e =>
                          editDescription(
                            inx,
                            (e.target as HTMLElement).innerText
                          )
                      "
                      contenteditable="true"
                    >
                      {{ pos.description }}
                    </td>
                    <td>{{ returnTypePositions(pos.type) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="btn-control" v-if="state.hasAcess && !props.only_view">
              <button class="btn-small" @click="clear">Очистить</button>
              <button class="btn-small" @click="clearToSelect">
                Удалить выбранное
              </button>
            </div>
            <h3>Примечание</h3>
            <textarea
              maxlength="250"
              class="textarea"
              v-model="state.description"
            ></textarea>
          </div>
        </div>

        <!-- Изделия, Сборки и Детали -->
        <div v-if="state.typeComing !== 'Поставщики'">
          <p>
            <strong>Выбрано: </strong>
            {{ state.select_sclad_object.length }}
          </p>
          <div class="table-scroll">
            <table id="production_table">
              <tbody class="fixed_table_10">
                <tr>
                  <th style="cursor: pointer">
                    <unicon name="check" fill="royalblue" width="20" />
                  </th>
                  <th>№</th>
                  <th>Обозначение</th>
                  <th>Наименование</th>
                  <th>На складе</th>
                  <th>Заказано у покупателя</th>
                  <th>Минимальный остаток</th>
                  <th>Заказано на производстве</th>
                  <th>Свое кол-во</th>
                  <th>Заказы</th>
                </tr>
                <tr id="search">
                  <th colspan="10">
                    <Search
                      :placeholder="'Поиск по Обозначению и Наименованию'"
                      @unmount="keySearch"
                    />
                  </th>
                </tr>
              </tbody>
              <tr
                v-for="(obj, inx) of getArraysObject()"
                :key="obj.id"
                :class="`td-row ${obj.ban ? 'delete_operation' : ''}`"
              >
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    @click="el => addObjectToScad(obj, el.target)"
                  ></p>
                </td>
                <td class="center">{{ inx + 1 }}</td>
                <td class="min_width-100" @click="showProd(obj)">
                  {{ obj.designation }}
                </td>
                <td class="td-row min_width-100" @click="showProd(obj)">
                  {{ obj.name }}
                </td>
                <td class="center">
                  {{ obj.quantity }}
                </td>
                <!-- На складе -->
                <td class="center">
                  {{ obj.shipments_kolvo }}
                </td>
                <!-- Заказано у покупателя -->
                <td class="center">
                  {{ obj.min_remaining }}
                </td>
                <!-- Минимальный остаток -->
                <td class="center">
                  {{ obj.production_ordered }}
                </td>
                <!-- Заказано на производстве -->
                <td class="center min_width-50">
                  <input
                    class="min_width-50"
                    type="number"
                    @change="
                      el =>
                        changeCountForObject(
                          (el.target as HTMLInputElement).value,
                          obj
                        )
                    "
                  />
                </td>
                <!-- Свое кол-во -->
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="showShipments(obj)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Заказы -->
              </tr>
            </table>
          </div>
        </div>

        <div class="container__out-btn-control" style="width: 35%">
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess && !props.only_view"
          >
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
            <button class="btn-status btn-black" @click="save">Заказать</button>
          </div>
        </div>
      </div>

      <MiniLoader v-if="state.loader" />
    </div>
    <ModalAddFile
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :typeGetFile="'getfile'"
      :key="state.keyWhenModalGenerate"
    />
    <ModalProvider
      :key="state.key_provider_modal"
      v-if="state.allProvider.length"
      :allProvider="state.allProvider"
      :getProvider="true"
      @unmount="unmount_provider"
    />
    <ModalNewPosition
      :key="state.key_position"
      v-if="state.show_position"
      @unmount="unmount_position"
    />
    <ModalOpenFile
      :parametrs="state.docFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />

    <ModalProduct
      v-if="state.parametrs_object && state.product_modal_key"
      :id="state.parametrs_object"
      :key="state.product_modal_key"
    />
    <ModalCbed
      v-if="state.parametrs_object && state.cbed_modal_key"
      :id="state.parametrs_object"
      :key="state.cbed_modal_key"
    />
    <ModalDetal
      v-if="state.parametrs_object && state.detal_modal_key"
      :id="state.parametrs_object"
      :key="state.detal_modal_key"
    />
    <ModalShipmentsToIzed
      v-if="state.shipments_key"
      :key="state.shipments_key"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :acess="state.hasAcess"
    />
    <ModalStartProduction
      :acess="state.hasAcess"
      v-if="state.paremetrs_for_start_production"
      :parametrs="state.paremetrs_for_start_production"
      :key="state.production_modal_key"
      @unmount="unmountStartProduction"
    />
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { useModal } from '@/extensions/use-modal';
import { random, toNumber } from 'lodash';
import SelectTypeObject from '@/components/Sclad/OrderSuppliers/SelectTypeObject';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import DatePicterCustom from '@/UI/DatePicter';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import TableObjects from '@/components/Sclad/MatEqInstrTechTable';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction';
import ModalNewPosition from '@/components/Sclad/ComingToSclad/ModalNewPosition';
import TableMaterialFilter from '@/components/BaseProvider/TableMaterialFilter';
import { reactive, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useScladStore } from '@/stores/sclad';
import { useDeficitStore } from '@/stores/deficit';
import { IModalAddOrderProps } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import {
  returnEzName,
  posToDeliveries,
  returnTypePosition,
  dateToTimestampFormat,
  IzdType
} from '@sep-erp-server/zod-shared';
import { useCompanyStore } from '@/stores/company';
import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';
import { useDeliveriesStore } from '@/stores/deliveries';

const companyStore = useCompanyStore();
const deliveriesStore = useDeliveriesStore();
const deficitStore = useDeficitStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const scladStore = useScladStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalAddOrderProps>(), {});
const emits = defineEmits(['unmount', 'unmountSave']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  date_shipments: new Date().toLocaleString('ru-RU').split(',')[0],
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  isChangeFolderFile: false,
  name_check: '',
  formData: new FormData(),

  key_provider_modal: random(1, 999),
  allProvider: companyStore.allCompanies,
  provider: null,
  number_check: '',
  nds: 20,
  count: 0,
  position_lists: [],
  description: '',

  selected_material: null,

  select_material: null,
  key_position: random(1, 999),
  show_position: false,
  id_product: null,
  table_key: random(1, 999),
  is_empty: false,

  detal_modal_key: null,
  cbed_modal_key: null,
  product_modal_key: null,
  parametrs_object: null,

  typeComing: '',
  idForSchipment: null,
  typeForShipment: null,
  shipments_key: null,
  select_sclad_object: [],

  paremetrs_for_start_production: null,
  production_modal_key: null,

  loader: false,
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allDetal: computed(() => detalStore.allDetal),
  allCbed: computed(() => cbedStore.allCbed),
  allProduct: computed(() => productStore.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'orderingSuppliers',
      true
    )
  )
});

watch(
  () => state.typeComing,
  async function (news) {
    state.loader = true;
    if (news === 'Изделии') await scladStore.fetchRemains(IzdType.product);
    if (news === 'Сборки') await scladStore.fetchRemains(IzdType.cbed);
    if (news === 'Детали') await scladStore.fetchRemains(IzdType.detal);

    state.loader = false;
  }
);

const unmount_table = obj => {
  state.selected_material = obj.obj;
};

const unmount_position = mat_l => {
  materialStore.clearCascheMaterial();
  deficitStore.fetchGetAllDeficitPPM();
  materialStore.getAllTypeMaterial();
  materialStore.getAllSubtypeMaterial();

  if (mat_l && mat_l.length) {
    for (const mat of mat_l) {
      state.selected_material = mat.obj;
      state.selected_material.type = mat.type;
      pushMaterial();
    }
  }
};

const unmount = (e: HTMLFormElement): void => {
  if (!e) return;

  state.formData = e.formData;
  if (state.formData.get('document'))
    state.name_check = state.formData.get('document')['name'];
};

const unmount_provider = provider => {
  if (provider) state.provider = provider;

  state.id_product = provider.id;
  state.table_key = random(1, 999);
};

const unmount_date_picters = val => {
  state.date_shipments = val;
};

const returnEzNames = ez => {
  return returnEzName(ez);
};

const addObjectToScad = (obj, el) => {
  if (el.classList.contains('checkbox_block_select')) {
    state.select_sclad_object = state.select_sclad_object.filter(
      el => el.id !== obj.id
    );
  } else {
    state.select_sclad_object.push({
      ...obj,
      my_kolvo: obj?.my_kolvo || 0
    });
  }

  el.classList.toggle('checkbox_block_select');
};

const unmountStartProduction = (): void => {
  const allSelectElements = document.querySelectorAll(
    '#production_table .checkbox_block_select'
  );
  allSelectElements.forEach(el => el.classList.remove('checkbox_block_select'));

  const type = getRypeObject();
  state.select_sclad_object.forEach(el => {
    if (type === IzdType.detal)
      el.production_ordered += Number(el?.my_kolvo) || 0;
    else el.production_ordered += Number(el?.my_kolvo) || 0;
  });

  state.select_sclad_object = [];
};

const changeCountForObject = (val, el) => {
  el.my_kolvo = Number(val);
  state.select_sclad_object = state.select_sclad_object.map(element => {
    return element.id === el.id
      ? {
          ...element,
          my_kolvo: Number(val)
        }
      : { ...element };
  });
};

// Просматриваем файл-счет
const openFiles = (): void => {
  state.keyWhenModalGenerateFileOpen = random(1, 999);
  state.showModalFiles = true;
};

const returnTypePositions = type => returnTypePosition(type)[0];

const addDock = val => {
  if (!val?.target?.files) return null;
  [...val.target.files].forEach(f => {
    state.docFiles.push(f);
  });

  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const addProvider = async () => {
  await companyStore.fetchAllCompaniesPagination({
    page: 1,
    filterByTypes: [EnumCompanyType.provider]
  });
  state.key_provider_modal = random(1, 999);
};

const selectDeficitMaterial = mat => {
  state.selected_material = mat;
};

const pushMaterial = () => {
  const new_position = posToDeliveries(
    state.selected_material,
    state.position_lists
  );
  state.selected_material = null;

  if (!new_position) return false;

  state.position_lists.push(new_position);
};

const editDesignation = (inx, val) => {
  state.position_lists[inx].designation = val;
};

const editKol = (inx, val) => {
  const check = toNumber(val);
  if (!check || val < 1) return (state.position_lists[inx].kol = 1);

  state.position_lists[inx].kol = toNumber(val);
};

const editSum = (inx, val) => {
  state.position_lists[inx].sum = val;
  changeMainSum();
};

const editDescription = (inx, val) => {
  state.position_lists[inx].description = val;
};

const changeMainSum = () => {
  state.count = 0;
  if (state.position_lists.length) {
    state.position_lists.forEach(
      s => (state.count = Number(state.count) + Number(s.sum) * Number(s.kol))
    );
  }
};

const newPosition = () => {
  state.key_position = random(1, 999);
  state.show_position = true;
};

const clear = () => {
  state.position_lists = [];
  state.count = 0;
};

const clearToSelect = () => {
  if (!state.select_material) return 0;
  state.position_lists = state.position_lists.filter(
    e => e.id != state.select_material.id
  );
};

const setSelected = material => (state.select_material = material);

const checkMaterialList = () => {
  if (!state.position_lists.length) return false;
  for (const mat of state.position_lists) {
    if (!Number(mat.units_type) || !mat.units_type) mat.units_type = 1;
  }
};

const getRypeObject = () => {
  let type;
  if (state.typeComing === 'Изделии') type = IzdType.product;
  if (state.typeComing === 'Сборки') type = IzdType.cbed;
  if (state.typeComing === 'Детали') type = IzdType.detal;
  return type;
};

const showShipments = izd => {
  const type = getRypeObject();
  state.typeForShipment = type;
  state.idForSchipment = izd.id;
  state.shipments_key = random(1, 999);
};

const save = async () => {
  if (state.typeComing !== 'Поставщики') {
    if (!state.select_sclad_object.length)
      return showMessage(
        '',
        'Сначала выберите объекты для запуска в производство',
        'i'
      );

    state.paremetrs_for_start_production = {
      izd: state.select_sclad_object,
      type: getRypeObject()
    };

    state.production_modal_key = random(1, 999);
    return 0;
  }

  if (!state.provider) return showMessage('', 'Выберите поставщика', 'w');
  if (!state.position_lists.length)
    return showMessage('', 'Выберите позиции для прихода', 'w');
  if (!state.number_check) return showMessage('', 'Введите номер счета', 'w');
  checkMaterialList();

  state.formData.append('provider_id', state.provider.id);
  state.formData.append('number_check', state.number_check);
  state.formData.append('nds', `${state.nds}`);
  state.formData.append('count', `${state.count}`);
  state.formData.append(
    'delivery_position_list',
    JSON.stringify(state.position_lists)
  );

  state.formData.append(
    'date_shipments',
    dateToTimestampFormat(state.date_shipments)
  );
  state.formData.append('description', state.description);

  let res = null;
  if (props.orderParametr) {
    state.formData.append('id', props.orderParametr.id);
    res = await deliveriesStore.updateDeliveries(state.formData);
    if (!res)
      return showMessage('', 'Произошла ошибка при обновлении поставки', 'e');
  } else {
    res = await deliveriesStore.fetchNewDeliveries(state.formData);
    if (!res)
      return showMessage('', 'Произошла ошибка при создании поставки', 'e');
  }

  emits('unmount', res);

  showMessage('', 'Успешно!', 's', state);
  destroyModalF();
};

const editVariables = order => {
  state.provider = order.provider;
  state.number_check = order.number_check;
  state.nds = order.nds;
  state.count = order.count;
  state.description = order.description;

  if (order.product) {
    try {
      state.position_lists = JSON.parse(order.product);
    } catch (e) {
      console.error(e);
    }
  }

  if (order.documents && order.documents.length) {
    state.name_check = order.documents[0].name;
    state.docFiles = order.documents;
  }

  state.date_shipments = order.date_shipments;
};

const keySearch = str => {
  if (state.typeComing === 'Изделии') productStore.searchProduct(String(str));
  if (state.typeComing === 'Сборки') cbedStore.searchCbed(String(str));
  if (state.typeComing === 'Детали')
    detalStore.filterDetalToDesignation(String(str));
};

const getArraysObject = () => {
  if (state.typeComing === 'Изделии') return state.allProduct;
  if (state.typeComing === 'Сборки') return state.allCbed;
  if (state.typeComing === 'Детали') return state.allDetal;
};

const showProd = izd => {
  if (state.typeComing === 'Изделии') {
    state.product_modal_key = random(1, 999);
    state.parametrs_object = izd.id;
  }
  if (state.typeComing === 'Сборки') {
    state.cbed_modal_key = random(1, 999);
    state.parametrs_object = izd.id;
  }
  if (state.typeComing === 'Детали') {
    state.detal_modal_key = random(1, 999);
    state.parametrs_object = izd.id;
  }
};

onMounted(async () => {
  state.loader = true;
  await deficitStore.fetchGetAllDeficitPPM();
  state.loader = false;

  if (props.orderParametr) editVariables(props.orderParametr);
});
</script>

<style scoped>
.table-scroll {
  height: 450px;
  overflow: auto;
}
.header_block * {
  margin-left: 5px;
}
.header_block input[type='checkbox'] {
  width: max-content;
}
.header_block > div > p > input {
  width: 80%;
}
.header_block > div > p {
  width: 74%;
}
.header_block > div {
  display: flex;
  width: 74%;
  align-items: center;
  margin: 0px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
.table_material {
  height: 100%;
  width: auto;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 50vw;
}
.table_material {
  display: flex;
  height: 650px !important;
}
.table_material_provider {
  height: 650px !important;
}
.left-block-modal {
  width: 50vw;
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
    width: 50vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50vw;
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
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 70vw;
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
