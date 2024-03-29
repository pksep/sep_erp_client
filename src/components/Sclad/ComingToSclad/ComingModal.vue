<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>
          Создать приход. Накладная № {{ parametrs + 1 }} от
          {{ new Date().toLocaleString('ru-RU').split(',')[0] }}
        </h3>

        <SelectTypeComing
          :typeComing="typeComing"
          :key="typeComing"
          @unmount="(e) => (typeComing = e)"
        />

        <div class="block header_block">
          <div>
            <span>Поставщик:</span>
            <p v-if="!sclad">
              <input type="text" :value="provider ? provider.name : ''" />
              <button class="btn-small" @click="addProvider">Выбрать</button>
            </p>
            <p v-else style="font-weight: bold">{{ typeComing }}</p>
          </div>

          <button class="btn" @click="typeComing = ''">Изменить выбор</button>
        </div>

        <div>
          <h3>Потенциальные от {{ typeComing }}</h3>
          <div v-if="typeComing === 'Поставщики'">
            <div class="table-scroll">
              <table>
                <tr>
                  <th
                    style="cursor: pointer"
                    @click="allItemsAdd('provider', product)"
                  >
                    <unicon name="check" fill="royalblue" width="20" />
                  </th>
                  <th>Артикул</th>
                  <th>Тип</th>
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Кол-во</th>
                  <th>Стоимость за ед., руб</th>
                  <th>Сумма, руб</th>
                </tr>
                <tr v-for="(prod, inx) of product" :key="prod" class="td-row">
                  <td
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click="delProd(prod, selected_products, product)"
                    ></p>
                  </td>
                  <td
                    contenteditable="true"
                    @keyup="(e) => editArt(inx, e.target.innerText, product)"
                  >
                    {{ prod.art }}
                  </td>
                  <td>{{ returnTypePosition(prod.type) }}</td>
                  <td>{{ prod.name }}</td>
                  <td class="center">
                    <select
                      class="select-small"
                      v-model="prod.units_type"
                      v-if="prod?.units_measurement"
                    >
                      <option
                        v-for="item of prod.units_measurement"
                        :key="item"
                        :value="item.units_type"
                      >
                        {{ returnEzName(item.units_type) }}
                      </option>
                    </select>
                    <span
                      v-else
                      :value="prod.units_type"
                      v-text="returnEzName(prod.units_type)"
                    ></span>
                  </td>
                  <!-- ЕИ -->
                  <td>
                    <input
                      type="number"
                      @change="(e) => editKol(inx, e.target.value, product)"
                      min="1"
                      :value="prod.kol"
                    />
                  </td>
                  <td class="tooltip">
                    <input
                      type="number"
                      @change="(e) => editSum(inx, e.target.value)"
                      min="1"
                      :value="prod.sum"
                    />
                    <span class="tooltiptext" contenteditable="false">{{
                      Number(prod.kol) * Number(prod.sum)
                    }}</span>
                  </td>
                  <!-- Стоимость за ед., руб -->
                  <td class="center">{{ prod.kol * prod.sum }}</td>
                  <!-- Сумма, руб -->
                </tr>
              </table>
            </div>
            <div
              class="btn-control"
              v-if="
                hasRoleAcess(
                  'sclad',
                  'changeEverything',
                  'receiptsWarehouseForSuppliersAndProduction',
                  true,
                )
              "
            >
              <button class="btn-small" @click="newPosition">
                Создать новый
              </button>
            </div>
          </div>

          <!-- Металл и Сборка -->
          <div v-if="typeComing !== 'Поставщики'">
            <div class="table-scroll">
              <table>
                <tbody class="fixed_table_10">
                  <tr>
                    <th
                      style="cursor: pointer"
                      @click="allItemsAdd('sclad', scladArr)"
                    >
                      <unicon name="check" fill="royalblue" width="20" />
                    </th>
                    <th>Артикул</th>
                    <th>Наименование</th>
                    <th>Заказано/Сделано/Осталось</th>
                    <th>ЕИ</th>
                    <th>Тип</th>
                    <th>Кол-во/План приход</th>
                    <th>Заказы</th>
                    <th>Процент готовности</th>
                    <th>План. дата прихода</th>
                  </tr>
                  <tr id="search">
                    <th colspan="10">
                      <Search
                        :placeholder="'Поиск по Артиклу и Наименованию'"
                        @unmount="keySearch"
                      />
                    </th>
                  </tr>
                </tbody>
                <tr
                  v-for="(prod, inx) of scladArr"
                  :key="prod"
                  :class="
                    'td-row' + prod.ban === true ? 'delete_operation' : ''
                  "
                  @click="showProd(prod)"
                >
                  <td
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click="delProd(prod, scladArrSelected, scladArr)"
                    ></p>
                  </td>
                  <td
                    contenteditable="true"
                    @keyup="(e) => editArt(inx, e.target.innerText, scladArr)"
                  >
                    {{ prod.art }}
                  </td>
                  <td
                    class="td-row"
                    @click="showInformIzdel(prod.id, prod.type)"
                  >
                    {{ prod.name }}
                  </td>
                  <td class="center">
                    {{ prod.kolvo_shipments }} | {{ prod.kolvo_create }} |
                    {{
                      moreMinNull(prod.kolvo_shipments - prod.kolvo_create || 0)
                    }}
                  </td>
                  <td class="center">шт</td>
                  <!-- ЕИ -->
                  <td class="center">
                    {{
                      prod.type == 'cbed'
                        ? 'СБ'
                        : prod.type == 'prod'
                          ? 'Изд.'
                          : prod.type == 'met' || prod.type == 'detal'
                            ? 'Д'
                            : '-'
                    }}
                  </td>
                  <td>
                    <input
                      type="number"
                      @change="(e) => editKol(inx, e.target.value, scladArr)"
                      min="0"
                      :value="prod.kol"
                      :max="getMaxValue(prod)"
                    />
                  </td>
                  <!-- Кол-во/План приход -->
                  <td class="center">
                    <img
                      src="@/assets/img/link.jpg"
                      @click="returnShipmentsDateModal(prod)"
                      class="link_img"
                      atl="Показать"
                    />
                  </td>
                  <!-- Заказы -->
                  <td
                    :class="
                      returnStatus(prod?.status, prod?.precentCreated) +
                      ' tooltip center'
                    "
                  >
                    {{ prod?.precent || 0 }} %
                  </td>
                  <td class="center">{{ prod.date }}</td>
                </tr>
              </table>
            </div>
            <div
              class="btn-control"
              v-if="
                hasRoleAcess(
                  'sclad',
                  'changeEverything',
                  'receiptsWarehouseForSuppliersAndProduction',
                  true,
                ) && typeComing === 'Сборка'
              "
            >
              <button class="btn-small" @click="openIzdModal">
                Добавить Изделие
              </button>
              <button class="btn-small" @click="openCbedModal">
                Добавить Сборку
              </button>
            </div>
            <div
              class="btn-control"
              v-else-if="typeComing === 'Металлообработка'"
            >
              <button class="btn-small" @click="openDetalModal">
                Добавить Деталь из базы
              </button>
            </div>
          </div>
        </div>

        <!-- Выбранные позиции -->
        <div>
          <h3>Выбранные позиции</h3>
          <div class="table-scroll">
            <table v-if="typeComing === 'Поставщики'">
              <tr>
                <th
                  style="cursor: pointer"
                  @click="allItemsDel('provider', selected_products)"
                >
                  <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                </th>
                <th>Артикул</th>
                <th>Тип</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во</th>
                <th>Стоимость за ед., руб</th>
                <th>Сумма, руб</th>
              </tr>
              <tr v-for="prod of selected_products" :key="prod" class="td-row">
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block_del"
                    @click="delProd(prod, product, selected_products)"
                  ></p>
                </td>
                <td>{{ prod.art }}</td>
                <td>{{ returnTypePosition(prod.type) }}</td>
                <td>{{ prod.name }}</td>
                <td class="center">
                  <span
                    :value="prod.units_type"
                    v-text="returnEzName(prod.units_type)"
                  ></span>
                </td>
                <td class="center">{{ prod.kol }}</td>
                <td class="center">{{ prod.sum }}</td>
                <td class="center">{{ prod.kol * prod.sum }}</td>
              </tr>
            </table>

            <table v-else>
              <tr>
                <th
                  style="cursor: pointer"
                  @click="allItemsDel('sclad', scladArrSelected)"
                >
                  <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                </th>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во</th>
                <th>План. дата прихода</th>
              </tr>
              <tr v-for="prod of scladArrSelected" :key="prod" class="td-row">
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block_del"
                    @click="delProd(prod, scladArr, scladArrSelected)"
                  ></p>
                </td>
                <td>{{ prod.art }}</td>
                <td>{{ prod.name }}</td>
                <td class="center">шт</td>
                <td class="center">{{ prod.kol }}</td>
                <td class="center">{{ prod.date }}</td>
              </tr>
            </table>
          </div>
          <h3>Примечание</h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="description"
          ></textarea>
        </div>

        <div class="block" style="padding: 5px">
          <p style="margin: 5px">
            <label for="docsFileSelected" class="btn-small btn-file"
              >Прикрепить документ</label
            >
            <input
              id="docsFileSelected"
              @change="(e) => addDock(e)"
              type="file"
              style="display: none"
              required
              multiple
            />
            <span class="active" style="margin-left: 5px"> {{ document }}</span>
          </p>
        </div>

        <div
          class="container__out-btn-control"
          v-if="
            hasRoleAcess(
              'sclad',
              'changeEverything',
              'receiptsWarehouseForSuppliersAndProduction',
              true,
            )
          "
        >
          <div class="btn-control out-btn-control">
            <button class="btn-status" @click="destroyModalF">Отменить</button>
            <button class="btn-status">Печать</button>
            <button
              class="btn-status btn-black"
              v-if="
                hasRoleAcess(
                  'sclad',
                  'changeEverything',
                  'receiptsWarehouseForSuppliersAndProduction',
                  true,
                )
              "
              @click="pushToServer"
            >
              Создать приход
            </button>
          </div>
        </div>
      </div>
    </div>
    <AddFile
      :parametrs="docFiles"
      v-if="
        isChangeFolderFile &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      @unmount="unmount"
      :typeGetFile="'getfile'"
      :key="keyWhenModalGenerate"
    />

    <ProviderList
      :key="key_provider_modal"
      v-if="
        key_provider_modal &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      :allProvider="allProvider"
      :getProvider="true"
      @unmount="unmount_provider"
    />

    <AddPosition
      :key="key_position"
      v-if="
        show_position &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      @unmount="unmount_position"
    />
    <BaseDetalModal
      :key="detalModalKey"
      v-if="
        detalModalIs &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      :getListDetal="scladArr"
      @responsDetal="unmount_product"
    />
    <BaseCbedModal
      :key="cbedModalKey"
      v-if="
        cbedModalIs &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      :getListCbed="scladArr"
      @responsCbed="unmount_product"
    />
    <BaseProductModal
      :key="izdModalKey"
      v-if="
        izdModalIs &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      :getListCbed="scladArr"
      @unmount="(prod) => unmount_product([prod], 'prod')"
    />

    <DetalModal
      :key="detalModalKey"
      :acess="
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      v-if="parametrs_detal"
      :id="parametrs_detal"
    />
    <CbedModalInfo
      :id="parametrs_cbed"
      :key="cbedModalKey"
      v-if="
        parametrs_cbed &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
    />
    <ProductModalInfo
      :id="parametrs_product"
      :key="productModalKey"
      v-if="
        parametrs_product &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
    />

    <ShipmentsModal
      v-if="shipmentKey"
      :acess="
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'receiptsWarehouseForSuppliersAndProduction',
          true,
        )
      "
      :key="shipmentKey"
      :izd="izdForSchipment"
    />
    <Loader
      v-if="loader"
      :key="description_loader"
      :description="description_loader"
    />
  </div>
</template>
<script>
import { showMessage } from '@/js/';
import AddPosition from './NewPosition';
import MixModal from '@/mixins/mixmodal';
import { random, toNumber } from 'lodash';
import { returnEzName } from '@/js/edizm';
import { moreMinusNum } from '../../../js/methods';
import AddFile from '@/components/FileBase/AddFile';
import { returnStatus } from '../../../js/operation';
import { returnShipmentsDate } from '@/js/operation';
import SelectTypeComing from '../SelectTypeComing.vue';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import DetalModal from '@/components/BaseDetal/DetalModal';
import BaseCbedModal from '@/components/CbEd/BaseCbedModal';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import BaseDetalModal from '@/components/BaseDetal/BaseDetalModal';
import { returnTypePosition, posToDeliveries } from '@/js/methods';
import ProviderList from '@/components/BaseProvider/ProviderModal';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import BaseProductModal from '@/components/BaseProduct/AllProductModal';

export default {
  props: {
    parametrs: {
      type: Number,
      default: 0,
    },
    serch_in_array_detals: {
      type: Array,
      default: () => [],
    },
    serch_in_array_cbeds: {
      type: Array,
      default: () => [],
    },
    serch_in_array_materials: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      date_shipments: null,
      docFiles: [],
      keyWhenModalGenerate: random(1, 999),
      isChangeFolderFile: false,
      document: '',
      formData: new FormData(),

      key_position: random(1, 999),
      show_position: false,

      key_provider_modal: null,
      allProvider: [],
      provider: null,
      sclad: false,

      product: [],
      selected_products: [],

      scladArr: [],
      scladArrSelected: [],
      description: '',

      select_m: null,

      loader: false,
      description_loader: '',

      typeComing: '',
      detalModalKey: random(1, 999),
      detalModalIs: false,
      cbedModalKey: random(1, 999),
      cbedModalIs: false,
      middleware_sclad: [],

      izdModalKey: random(1, 999),
      izdModalIs: false,

      parametrs_product: null,
      parametrs_cbed: null,
      parametrs_detal: null,
      productModalKey: random(1, 999),

      izdForSchipment: null,
      shipmentKey: null,
    };
  },
  computed: {
    ...mapGetters([
      'getAllDeliveries',
      'getMetaloworkings',
      'getAssembles',
      'hasRoleAcess',
    ]),
  },
  mixins: [MixModal],
  components: {
    AddFile,
    ProviderList,
    AddPosition,
    BaseDetalModal,
    BaseCbedModal,
    BaseProductModal,

    CbedModalInfo,
    DetalModal,
    ProductModalInfo,

    ShipmentsModal,
    SelectTypeComing,
  },
  watch: {
    typeComing: function (news) {
      if (news !== 'Поставщики') this.sclad = true;
      else this.sclad = false;
      this.scladArr = [];
      this.middleware_sclad = [];
      this.scladArrSelected = [];
      this.selected_products = [];
      this.product = [];

      if (news == 'Металлообработка') {
        this.loader = true;
        this.fetchMetalNoConduct().then(() => {
          this.formingMetatall();
          this.loader = false;
        });
      } else if (news === 'Сборка') {
        this.loader = true;
        this.fetchAssNoComing().then(() => {
          this.formingAss();
          this.loader = false;
        });
      } else this.editVariable();
    },
  },
  methods: {
    ...mapActions([
      'fetchPushWaybillCreate',
      'fetchGetDeliveriesComing',
      'fetchAssNoComing',
      'fetchMetalNoConduct',
      'fetchAllWorkings',
      'fetchGetOnePPM',
      'getOneCbEdField',
      'fetchIncludesDetal',
      'fetchIncludesProduct',
      'fetchUpdateAllDeficit',
    ]),
    ...mapMutations(['sortMetalloworkignByPrecent']),
    unmount(e) {
      if (!e) return 0;
      this.formData = e.formData;
      if (this.formData.get('document'))
        this.document = this.formData.get('document').name;
    },
    async unmount_provider(provider) {
      if (provider && provider.product) {
        this.provider = provider;
        const { product } = provider;
        this.product = [];
        if (!product || !product.length) return false;

        for (const item of product) {
          if (item.type == 'mat') {
            const material = await this.fetchGetOnePPM({
              id: item.id,
              light: true,
            });
            material.type = item.type;
            const new_item = posToDeliveries(material, this.product);
            if (new_item) this.product.push(new_item);
          }
        }
      }
    },
    unmount_position(position_list) {
      if (!position_list) return false;

      for (const item of position_list) {
        const position = item.obj;
        position.type = item.type;

        const result = posToDeliveries(position, this.product);
        if (!result) continue;

        this.product.push(result);
      }
    },
    unmount_product(arr, typeProd = '') {
      if (!arr || !arr.length) return false;
      for (const item of arr) {
        const obj = this.typeComing == 'Металлообработка' ? item.det : item.cb;
        const type = this.typeComing == 'Металлообработка' ? 'met' : 'cbed';

        this.scladArr.push({
          art: item?.art || item.articl,
          name: obj?.name || item.name,
          id: obj?.id || item.id,
          kol: item?.kol || 1,
          units_type: 1,
          description: '',
          sum: 0,
          date: '-',
          number_order: '-',
          type: typeProd || type,
          ban: obj.ban,
        });
      }
    },
    showProd(prod) {
      console.log(prod);
    },
    formingMetatall() {
      this.sortMetalloworkignByPrecent();

      for (const item of this.getMetaloworkings) {
        if (!item?.detal?.articl || !item?.detal?.name || !item?.detal?.id)
          continue;

        if (this.serch_in_array_detals.length) {
          let find = false;

          for (const det of this.serch_in_array_detals) {
            if (det.id == item.detal.id) find = true;
          }
          if (!find) continue;
        }

        this.scladArr.push({
          art: item?.detal?.articl,
          name: item?.detal?.name,
          id: item?.detal?.id,
          kol: item.kolvo_shipments - item.kolvo_create || 1,
          ez: 1,
          description: '',
          sum: 0,
          date: returnShipmentsDate(item?.detal?.shipments, 1),
          number_order: item.number_order || '-',
          worker_id: item.id,
          type: 'met',
          ban: item.detal.ban,
          precent: item.precentCreated,
          status: item.status,
          kolvo_shipments: item.kolvo_shipments,
          kolvo_create: item.kolvo_create,
        });
      }
    },
    formingAss() {
      for (const item of this.getAssembles) {
        if (this.serch_in_array_cbeds.length) {
          let find = false;

          for (const det of this.serch_in_array_cbeds) {
            if (det.id == item.cbed?.id) find = true;
          }
          if (!find) continue;
        }

        const KOLVO_SUBMITTED = item?.KOLVO_SUBMITTED || 0; // 1
        const remain = item.kolvo_shipments - item.kolvo_create; // 4
        const diff = KOLVO_SUBMITTED - item.kolvo_create;

        let kol;
        if (diff < 0) kol = 0;
        else if (KOLVO_SUBMITTED > remain) kol = remain;
        else kol = diff;

        this.scladArr.push({
          art: item?.cbed.articl,
          name: item?.cbed?.name,
          id: item?.cbed.id,
          kol: kol,
          ez: 1,
          description: '',
          sum: 0,
          date: returnShipmentsDate(item?.cbed?.shipments, 1),
          number_order: item.number_order || '-',
          worker_id: item.id,
          type: item.type_izd == 'cbed' ? 'cbed' : 'prod',
          ban: item?.cbed?.ban,
          precent: 0,
          status: item.status,
          kolvo_shipments: item.kolvo_shipments,
          kolvo_create: item.kolvo_create,
          KOLVO_COLLECTED: item.KOLVO_COLLECTED,
          KOLVO_SUBMITTED: item.KOLVO_SUBMITTED,
        });
      }
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },
    returnStatus(status, precent) {
      return returnStatus(status, precent);
    },
    keySearch(str) {
      if (!this.middleware_sclad.length) this.middleware_sclad = this.scladArr;

      this.scladArr = this.middleware_sclad.filter(
        (el) =>
          String(el.art).slice(0, String(str).length) == String(str) ||
          el.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1,
      );
    },
    openDetalModal() {
      this.scladArr = [];
      this.middleware_sclad = [];
      this.detalModalKey = random(1, 999);
      this.detalModalIs = true;
    },
    openCbedModal() {
      this.scladArr = [];
      this.middleware_sclad = [];
      this.cbedModalKey = random(1, 999);
      this.cbedModalIs = true;
    },
    openIzdModal() {
      this.scladArr = [];
      this.middleware_sclad = [];
      this.izdModalKey = random(1, 999);
      this.izdModalIs = true;
    },
    returnEzName(ez) {
      return returnEzName(ez);
    },
    addDock(val) {
      if (!val?.target?.files) return (this.docFiles = []);

      [...val.target.files].forEach((el) => (this.docFiles = [el]));
      this.keyWhenModalGenerate = random(10, 999);
      this.isChangeFolderFile = true;
    },
    addProvider() {
      this.key_provider_modal = random(1, 999);
    },
    /**
     * Сортирует список поставщиков по тем от кого ожидаем доставки.
     */
    editVariable() {
      let is_find = false;

      for (const dev of this.getAllDeliveries) {
        for (const prov of this.allProvider) {
          if (prov.id != dev.provider.id) continue;
          if (!prov.product?.length) continue;

          prov.product = prov.product.concat(dev.delivery_position_list);
          is_find = true;

          break;
        }

        if (is_find) continue;

        this.allProvider.push({
          ...dev.provider,
          product: dev.delivery_position_list,
        });
      }
    },
    returnTypePosition(type) {
      return returnTypePosition(type)[0];
    },
    async pushToServer() {
      if (!this.provider && !this.sclad)
        return showMessage('', 'Выберите поставщика!', 'w');
      // if (!this.formData.get('docs') && !this.formData.get('document'))
      //   return showMessage('', 'Обязательно прикрепите документ!', 'w');
      if (!this.selected_products.length && !this.scladArrSelected.length)
        return showMessage('', 'Выберите позиции для прихода', 'w');

      this.formData.append('provider_id', this.provider?.id || null);
      this.formData.append('sclad', this.sclad);
      this.formData.append('description', this.description);
      this.formData.append(
        'product_list',
        this.sclad
          ? JSON.stringify(this.scladArrSelected)
          : JSON.stringify(this.selected_products),
      );
      this.formData.append('typeComing', this.typeComing);

      this.loader = true;
      await this.fetchPushWaybillCreate(this.formData);
      this.loader = false;

      // this.loader = true;
      // this.description_loader = 'Обновление дефицитов';
      // const resultUpdateDeficits = await this.fetchUpdateAllDeficit();
      // this.description_loader = '';
      // this.loader = false;

      // resultUpdateDeficits ?
      //   showMessage('', 'Дефициты обновлены', 's') :
      //     showMessage('', 'Произошла ошибка', 'e');

      this.destroyModalF();
      this.$emit('unmount', {
        selected_works: this.scladArrSelected,
        selected_products: this.selected_products,
        type_coming: this.typeComing,
      });
    },
    delProd(prod, arr, select_arr) {
      arr.push(prod);
      for (let inx in select_arr) {
        if (select_arr[inx].id == prod.id && select_arr[inx].art == prod.art)
          select_arr.splice(inx, 1);
      }
    },
    allItemsAdd(type, arr) {
      for (const prod of arr) {
        type == 'provider'
          ? this.selected_products.push(prod)
          : this.scladArrSelected.push(prod);
      }
      type == 'provider' ? (this.product = []) : (this.scladArr = []);
    },
    allItemsDel(type, arr) {
      for (const prod of arr) {
        type == 'provider' ? this.product.push(prod) : this.scladArr.push(prod);
      }
      type == 'provider'
        ? (this.selected_products = [])
        : (this.scladArrSelected = []);
    },
    newPosition() {
      this.key_position = random(1, 999);
      this.show_position = true;
    },
    editArt(inx, val, arr) {
      arr[inx].art = val;
    },
    editKol(inx, val, arr) {
      let check = toNumber(val);
      if (!check) return (arr[inx].kol = 0);

      arr[inx].kol = toNumber(val);
    },
    editSum(inx, val) {
      this.product[inx].sum = val;
    },
    showInformIzdel(id, type) {
      if (type == 'cbed') {
        if (id) {
          this.parametrs_cbed = id;
          this.cbedModalKey = random(1, 999);
        }
      }
      if (type == 'prod') {
        if (id) {
          this.parametrs_product = id;
          this.productModalKey = random(1, 999);
        }
      }
      if (type == 'met' || type == 'detal') {
        if (id) {
          this.parametrs_detal = id;
          this.detalModalKey = random(1, 999);
        }
      }
    },
    async returnShipmentsDateModal(prod) {
      this.loader = true;
      let { type, id } = prod;
      let res = null;
      if (!id || !type)
        return showMessage('', 'Не удалось получить заказы #1', 'i');

      if (type == 'cbed')
        res = await this.getOneCbEdField({ fields: 'shipments', id });
      if (type == 'prod')
        res = await this.fetchIncludesProduct({ includes: ['shipments'], id });
      if (type == 'met' || type == 'detal') {
        res = await this.fetchIncludesDetal({ includes: ['shipments'], id });
        if (type == 'met') type = 'detal';
      }

      const izd = { izd: prod, ...res };
      this.izdForSchipment = { izd, type: type };
      this.shipmentKey = random(1, 999);

      this.loader = false;
    },
    getMaxValue({ type, kolvo_create, KOLVO_COLLECTED, kolvo_shipments, kol }) {
      if (type == 'cbed' || type == 'prod') {
        return moreMinusNum(KOLVO_COLLECTED - kolvo_create);
      }

      return kolvo_shipments || kol || 0;
    },
  },
  async mounted() {
    this.loader = true;
    await this.fetchGetDeliveriesComing();
    this.editVariable();
    await this.fetchAllWorkings();
    this.loader = false;
  },
};
</script>

<style scoped>
.table-scroll {
  height: 450px;
  overflow: auto;
}
input[type='number'] {
  width: 50px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.header_block * {
  margin-left: 5px;
}
label {
  margin: 0px;
  padding: 0px;
  user-select: none;
}
.header_block input[type='checkbox'] {
  width: max-content;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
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
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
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
    width: 50vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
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
