<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" id="print_body_deep_deficit">
        <div v-if="izdel">
          <h3>
            Полный дефицит на комплектацию
            {{ assembly?.type_izd === 'cbed' ? 'Сборки' : 'Изделия' }}
          </h3>

          <div class="header-izd-block">
            <table class="fix_height">
              <tr>
                <th class="th_black">Изображение</th>
                <th class="th_black">Обозначение сборки</th>
                <th class="th_black">Наименование сборки</th>
                <th class="th_black">Дата отгрузки</th>
                <th class="th_black">Необходимое кол-во <br /></th>
              </tr>
              <tr>
                <td class="td_img">
                  <img v-if="ava" :src="ava" alt="Изображение" />
                  <img
                    v-else
                    src="@/assets/img/not_fount_img.jpg"
                    alt="Изображение отсутствует"
                  />
                </td>
                <td class="center" npo-copy npo-copy-content>
                  {{ izdel?.articl }}
                </td>
                <td class="center" npo-copy npo-copy-content>
                  {{ izdel?.name }}
                </td>
                <td class="center">
                  {{
                    returnFirstDate(izdel?.shipments) == '-'
                      ? returnFirstDate(izdel?.workings)
                      : returnFirstDate(izdel?.shipments)
                  }}
                </td>
                <td class="center">
                  {{ leftToDoIzd() }}
                </td>
              </tr>
            </table>

            <table>
              <tr>
                <th class="th_black">№ Заказа</th>
                <th class="th_black">Дата</th>
                <th class="th_black" style="width: 200px">Заказчик</th>
                <th class="th_black">Кол-во</th>
              </tr>

              <tr v-for="item of shipments_arr" :key="item.id" class="td-row">
                <td class="center" @click="openShipments(item.id)">
                  {{ item.number_order }}
                </td>
                <td class="center" @click="openShipments(item.id)">
                  {{ item.date_order }}
                </td>
                <td class="center" @click="openShipments(item.id)">
                  {{ getBuyer(item?.buyerId) }}
                </td>
                <td class="center">{{ item.kolvoIzd }}</td>
              </tr>

              <tr>
                <th colspan="5">Всего: {{ allKolvo }}</th>
              </tr>

              <tr>
                <th colspan="5">Заказы склада</th>
              </tr>

              <tr
                v-for="item of sclad_arr"
                :key="item.id"
                class="td-row"
                @click="openScladShipments(item)"
              >
                <td class="center">№{{ item?.working?.number_order }}</td>
                <td class="center">{{ item?.working?.date_shipments }}</td>
                <td class="center">{{ 'Склад' }}</td>
                <td class="center">{{ item?.count_shipments }}</td>
              </tr>
              <tr>
                <th colspan="5">Всего: {{ this.allKolvoSclad }}</th>
              </tr>
            </table>
          </div>

          <p style="font-size: 14px">
            <span style="color: red; font-size: 20px">*</span>
            Дефицит сборок = (Свободное кол-во + Собранные наборы) - Потребность
          </p>
          <p style="font-size: 14px">
            <span style="color: red; font-size: 20px">*</span>
            Дефицит деталей и материалов = (Свободное кол-во + Собранные
            наборы*кол-во на ед.) – Потребность
          </p>

          <h3>Комплектация</h3>

          <table v-if="!loader" style="width: 100%">
            <tr class="fixed_table">
              <th class="th_black" rowspan="2" v-if="isPrintProcess">
                Выбрать для печати
              </th>
              <th class="th_black" colspan="2">Принадлежность</th>
              <th class="th_black" rowspan="2">Артикул</th>
              <th class="th_black" rowspan="2">Наименование</th>
              <th class="th_black" rowspan="2">Ед.</th>
              <th class="th_black" rowspan="2">Кол-во на ед.</th>
              <th class="th_black" rowspan="2">Потребность</th>
              <th class="th_black" rowspan="2">Собрано наборов родителя</th>
              <th class="th_black" rowspan="2">Общая потребность на склад</th>
              <th class="th_black" colspan="5">На складе</th>
              <th class="th_black" rowspan="2">Статус</th>
              <th class="th_black" rowspan="2">Заказано</th>
              <th class="th_black" rowspan="2">Операции</th>
              <th class="th_black" rowspan="2">% Готовности</th>
            </tr>
            <tr class="fixed_table_30">
              <th>Наименование</th>
              <th>Артикул</th>

              <th>Свободное кол-во</th>
              <th>Кол-во</th>
              <th>Дефицит</th>
              <th>В наборах</th>
              <th>Место</th>
            </tr>
            <tr v-if="izdel.cbs.length">
              <td colspan="15" class="center">
                <h3>Сборки</h3>
              </td>
            </tr>
            <tr v-for="item of izdel.cbs" :key="item?.id" class="td-row">
              <td v-if="isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="(e) => isPrint(item, 'cbs')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_articl }}</td>
              <td class="hover">{{ item.art }}</td>
              <td class="hover" @dblclick="setObject(item, 'cbed')">
                {{ item.name }}
              </td>
              <td class="center">ШТ</td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="item?.KOLVO_COLLECTED_PARENT"
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td
                class="center href"
                @click="openNeedsShipmentsToSclad(item, 'cbed')"
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td class="center">{{ item.quantity }}</td>
              <!-- Кол-во -->
              <td class="center">{{ getDeficit(item, 'cbed') }}</td>
              <!-- Дефицит -->
              <td class="center">{{ item?.in_kit }}</td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.assemble_kolvo
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.assemble_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td class="center">{{ item?.assemble_kolvo }}</td>
              <!-- Заказано -->
              <td class="center" id="operation">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPathAssembly(item)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Операции -->
              <td class="center">{{ getPrecentDone(item, 'cbed') }}</td>
              <!-- % Готовности -->
            </tr>

            <tr v-if="izdel.dets.length">
              <td colspan="15" class="center">
                <h3>Детали</h3>
              </td>
            </tr>
            <tr v-for="item of izdel.dets" :key="item?.id" class="td-row">
              <td v-if="isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="(e) => isPrint(item, 'dets')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_articl }}</td>

              <td>{{ item.art }}</td>
              <td class="hover" @dblclick="setObject(item, 'detal')">
                {{ item.name }}
              </td>
              <td class="center">ШТ</td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="item?.KOLVO_COLLECTED_PARENT"
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td
                class="center href"
                @click="openNeedsShipmentsToSclad(item, 'detal')"
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td class="center">{{ item.quantity }}</td>
              <!-- Кол-во -->
              <td class="center">{{ getDeficit(item, 'detal') }}</td>
              <!-- Дефицит -->
              <td class="center">{{ item?.in_kit }}</td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.metalloworking_kolvo
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.metalloworking_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td class="center">{{ item?.metalloworking_kolvo }}</td>
              <!-- Заказано -->
              <td class="center" id="operation">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPathMetall(item)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Операции -->
              <td class="center">{{ getPrecentDone(item, 'detal') }}</td>
              <!-- % Готовности -->
            </tr>

            <tr v-if="izdel.pds.length">
              <td colspan="15" class="center">
                <h3>Покупные Детали</h3>
              </td>
            </tr>
            <tr v-for="item of izdel.pds" :key="item?.id" class="td-row">
              <td v-if="isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="(e) => isPrint(item, 'pds')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_articl }}</td>

              <td>{{ item.art }}</td>
              <td class="hover" @dblclick="setObject(item, 'pd')">
                {{ item.name }}
              </td>
              <td class="center">
                <span v-if="item.ez == 1"> шт</span>
                <span v-if="item.ez == 2"> л </span>
                <span v-if="item.ez == 3"> кг</span>
                <span v-if="item.ez == 4"> м </span>
                <span v-if="item.ez == 5"> м.куб</span>
              </td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="
                  item?.KOLVO_COLLECTED_PARENT && item.parent_type != 'detal'
                "
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td class="center">{{ commonNeeds(item) }}</td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td class="center">{{ item.quantity }}</td>
              <!-- Кол-во -->
              <td class="center">{{ getDeficit(item, 'mat') }}</td>
              <!-- Дефицит -->
              <td class="center">{{ item?.in_kit }}</td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.deliveries_kolvo
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <td class="center">{{ item?.deliveries_kolvo }}</td>
              <!-- Заказано -->
              <td class="center" id="operation"></td>
              <!-- Операции -->
              <td class="center"></td>
              <!-- % Готовности -->
            </tr>

            <tr v-if="izdel.mats.length">
              <td colspan="15" class="center">
                <h3>Материалы</h3>
              </td>
            </tr>
            <tr v-for="item of izdel.mats" :key="item?.id" class="td-row">
              <td v-if="isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="(e) => isPrint(item, 'mats')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_articl }}</td>

              <td>{{ item.art }}</td>
              <td class="hover" @dblclick="setObject(item, 'mat')">
                {{ item.name }}
              </td>
              <td class="center">
                <span v-if="item.ez == 1"> шт</span>
                <span v-if="item.ez == 2"> л </span>
                <span v-if="item.ez == 3"> кг</span>
                <span v-if="item.ez == 4"> м </span>
                <span v-if="item.ez == 5"> м.куб</span>
              </td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="
                  item?.KOLVO_COLLECTED_PARENT && item.parent_type != 'detal'
                "
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td class="center">{{ commonNeeds(item) }}</td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td class="center">{{ item.quantity }}</td>
              <!-- Кол-во -->
              <td class="center">{{ getDeficit(item, 'mat') }}</td>
              <!-- Дефицит -->
              <td class="center">{{ item?.in_kit }}</td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.deliveries_kolvo > 0
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <td class="center">{{ item?.deliveries_kolvo }}</td>
              <!-- Заказано -->
              <td class="center" id="operation"></td>
              <!-- Операции -->
              <td class="center"></td>
              <!-- % Готовности -->
            </tr>
          </table>
        </div>

        <MiniLoader v-else />

        <div class="container__out-btn-control">
          <div
            id="btnelement"
            class="btn-control out-btn-control wh_70p"
            v-if="
              hasRoleAcess('sclad', 'changeEverything', 'completeSets', true)
            "
          >
            <button class="btn-status" @click="destroyModalF">Закрыть</button>
            <button
              class="btn-status btn-black"
              @click="printConfiguration()"
              v-if="!isPrintProcess"
            >
              Выбрать поля для печати
            </button>
            <button
              class="btn-status btn-black"
              @click="printConfiguration(true)"
              v-if="!isPrintProcess"
            >
              Печатать дефицитов
            </button>
            <button
              class="btn-status btn-black"
              v-if="isPrintProcess"
              @click="printInit()"
            >
              Печать
            </button>
          </div>
        </div>
      </div>
    </div>

    <DetalModal
      v-if="parametrs_detal"
      :id="parametrs_detal"
      :key="detalModalKey"
    />
    <CbedModalInfo
      v-if="parametrs_cbed"
      :id="parametrs_cbed"
      :key="cbedModalKey"
    />
    <ModalNeedShipmentsToSclad
      :id="selectIzd?.id"
      :key="modalNeedShipKey"
      :type="typeSelectIzd"
      v-if="modalNeedShipKey && selectIzd"
    />
    <OperationPathMetall
      :metaloworking="metal_props"
      v-if="metal_props"
      :key="keyOperationPathMetall"
    />

    <OperationPathAssembly
      :assemble="assembly_props"
      v-if="assembly_props"
      :key="keyOperationPathAssembly"
    />

    <ShipmentsOpen
      :key="key_modal_shipments"
      v-if="shipments_id"
      :id_shipments="shipments_id"
    />

    <WorkerModal
      :select_worker_id="select_worker_id"
      v-if="select_worker_id"
      :key="key_worker"
      :acess="hasRoleAcess('sclad', 'changeEverything', 'completeSets', true)"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script>
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
import { lessPlusNum } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { mapActions, mapGetters } from 'vuex';
import { returnShipmentsDate } from '@/js/operation';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import WorkerModal from '@/components/Sclad/WorkerModal';
import { precentWorksAsOperation } from '@/js/operation';
import DetalModal from '@/components/BaseDetal/DetalModal';
import MixShimentsForIzd from '@/mixins/shipments_for_izd';
import ShipmentsOpen from '@/components/IssueShipment/ShipmentsModal';
import ComplectationCbed from '@/components/Assembly/ComplectationTable';
import OperationPathAssembly from '@/components/Assembly/OperationPathModal';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import OperationPathMetall from '@/components/Metalloworking/OperationPathMetaloworking';

export default {
  props: {
    assembly: {
      type: Object,
    },
    prevIzd: {
      example: {
        id: Number,
        type: String,
      },
    },
  },
  data() {
    return {
      izdel: null,
      loader: true,

      parametrs_detal: null,
      detalModalKey: null,
      parametrs_cbed: null,
      cbedModalKey: null,

      material_arr: {
        one: [],
        two: [],
        free: [],
      },
      izd_cbed_arr: [],
      /**
       * this.izd_detal_arr = [{
       *  kol: Number,
       *  obj: {name: String, articl: String, type: String, id: Number, obj: {...}},
       *  type: String,
       *  ava_path: String,
       *  CB: {ava_path: String, articl: String}
       * }]
       */
      izd_detal_arr: [],
      detals: [],

      selectIzd: null,
      modalNeedShipKey: null,
      typeSelectIzd: '',

      isPrintProcess: false,

      assembly_props: null,
      metal_props: null,
      keyOperationPathMetall: null,
      keyOperationPathAssembly: null,

      key_modal_shipments: null,
      shipments_id: null,

      select_worker_id: null,
      key_worker: null,

      shipments_arr: [],
    };
  },
  computed: {
    ...mapGetters(['allBuyer', 'hasRoleAcess']),
    ava() {
      if (!this.assembly?.cbed?.ava_path) return false;

      const reuslt = PATH_TO_FILE_CDN + this.assembly?.cbed?.ava_path;
      return reuslt;
    },
  },
  mixins: [MixModal, MixShimentsForIzd],
  components: {
    DetalModal,
    CbedModalInfo,
    ComplectationCbed,
    ModalNeedShipmentsToSclad,
    OperationPathAssembly,
    OperationPathMetall,
    ShipmentsOpen,
    WorkerModal,
  },
  methods: {
    ...mapActions([
      'getOneCbEdById',
      'getOneDetal',
      'fetchGetOnePPM',
      'getAllChildrensListProduct',
      'getAllChildrensListCbed',
      'countValueKitByObj',
      'getOneCbEdField',
      'fetchIncludesDetal',
      'fetchAssembleById',
      'fetchMetaloworkingById',
      'fetchIncludesProduct',
      'fetchAllBuyers',
      'fetchAllWorkings',
      'fetchWorkingByObject',
      'fetchNeedsByParent',
    ]),
    async pushingComplect() {
      this.izdel.cbs = [];
      this.izdel.dets = [];
      this.izdel.pds = [];
      this.izdel.mats = [];

      const attributes_cbeds = [
        'id',
        'name',
        'articl',
        'deficit',
        'cbed_kolvo',
        'in_kit',
        'shipments_kolvo',
        'deficit_by_sclad',
        'assemble_kolvo',
      ];
      const attributes_detals = [
        'id',
        'name',
        'articl',
        'deficit',
        'detal_kolvo',
        'in_kit',
        'shipments_kolvo',
        'deficit_by_sclad',
        'metalloworking_kolvo',
      ];
      const attributes_materials = [
        'id',
        'name',
        'deficit',
        'quantity',
        'in_kit',
        'shipments_kolvo',
        'instance_type',
        'deliveries_kolvo',
      ];
      const includes_detals = ['materials'];

      const { detals, cbeds, materials } =
        this.assembly.type_izd === 'prod'
          ? await this.getAllChildrensListProduct({
              product_id: this.izdel.id,
              is_appended_materials: true,
              is_appended_parent_attr: true,

              attributes_cbeds: attributes_cbeds,
              attributes_detals: attributes_detals,
              attributes_materials: attributes_materials,

              includes_detals: includes_detals,
            })
          : await this.getAllChildrensListCbed({
              cbed_id: this.izdel.id,
              is_appended_materials: true,
              is_appended_parent_attr: true,

              attributes: attributes_cbeds,
              attributes_detals: attributes_detals,
              attributes_materials: attributes_materials,

              includes_detals: includes_detals,
            });

      for (let cbed of cbeds) {
        cbed = await this.appendCollectedCountParent(cbed, 'cbed');

        const { assemble } = await this.getOneCbEdField({
          fields: 'assemble',
          id: cbed.id,
        });

        cbed.assemble = assemble?.length
          ? await this.fetchAssembleById(assemble[0].id)
          : null;

        const item = {
          ...cbed,
          art: cbed.articl,
          name: cbed.name,
          quantity: cbed.cbed_kolvo,
        };

        const { KOLVO_COLLECTED } = await this.countValueKitByObj({
          izd_id: cbed.id,
          izd_type: 'cbed',
        });
        item.KOLVO_COLLECTED = KOLVO_COLLECTED;

        this.izdel.cbs.push(item);
      }

      for (let detal of detals) {
        detal = await this.appendCollectedCountParent(detal, 'detal');

        const { metaloworking } = await this.fetchIncludesDetal({
          id: detal.id,
          includes: ['metaloworking'],
        });

        detal.metaloworking = null;
        if (metaloworking?.length && metaloworking[0]?.id)
          await this.fetchMetaloworkingById(metaloworking[0].id);

        this.izdel.dets.push({
          art: detal.articl,
          name: detal.name,
          quantity: detal.detal_kolvo,
          ...detal,
        });
      }

      for (let mat of materials) {
        mat = await this.appendCollectedCountParent(mat, 'mat');

        if (mat.instance_type === 2) {
          this.izdel.pds.push(mat);
        } else this.izdel.mats.push(mat);
      }
    },
    async appendCollectedCountParent(item, type) {
      if (this.assembly.type_izd === 'cbed' && item.parent_type === 'cbed') {
        if (item.parent_id === this.izdel.id) {
          item.KOLVO_COLLECTED_PARENT = this.assembly.KOLVO_COLLECTED;
          if (type === 'cbed' || type === 'detal') {
            const { needs_by_parent_scald_orders } =
              await this.fetchNeedsByParent({
                type,
                id: item.id,
                parent_id: this.izdel.id,
                parent_type: this.assembly.type_izd,
              });

            item.count_to_needs = needs_by_parent_scald_orders;
          }
          return item;
        }
      }

      if (item.parent_type === 'product') {
        item.KOLVO_COLLECTED_PARENT = this.assembly.KOLVO_COLLECTED;
        const { needs_by_parent_scald_orders } = await this.fetchNeedsByParent({
          type,
          id: item.id,
          parent_id: this.izdel.id,
          parent_type: this.assembly.type_izd,
        });
        item.count_to_needs = needs_by_parent_scald_orders;
      } else if (item.parent_type === 'cbed') {
        const find = this.izdel.cbs.find((el) => el.id === item.parent_id);
        if (find) {
          item.KOLVO_COLLECTED_PARENT = find.KOLVO_COLLECTED;

          const { needs_by_parent_scald_orders } =
            await this.fetchNeedsByParent({
              type,
              id: item.id,
              parent_id: item.parent_id,
              parent_type: item.parent_type,
            });
          item.count_to_needs = needs_by_parent_scald_orders;
        }
      } else if (item.parent_type === 'detal') {
        const find = this.izdel.dets.find((el) => el.id === item.parent_id);
        if (find) {
          item.KOLVO_COLLECTED_PARENT = item.KOLVO_COLLECTED_PARENT
            ? item.KOLVO_COLLECTED_PARENT + find.KOLVO_COLLECTED_PARENT
            : find.KOLVO_COLLECTED_PARENT;
        }
      }

      return item;
    },
    /**
     * type = det | mat | cb
     */
    findNeedInSpetification(parentObj, type, findId) {
      try {
        let parse = [];
        if (type === 'det') {
          parse = parentObj.listDetal ? JSON.parse(parentObj.listDetal) : [];
        } else if (type === 'mat') {
          if (parentObj.listPokDet) parse = JSON.parse(parentObj.listPokDet);
          if (parentObj.materialList)
            parse = parse.concat(parentObj.materialList);
        }

        for (const item of parse) {
          if (item[type].id === findId) return Number(item.kol);
        }

        return 0;
      } catch (err) {
        console.error(err);
        return 0;
      }
    },
    setObject(obj, type) {
      if (!obj.id) return;

      console.log(type, obj);
      if (type === 'detal') {
        this.parametrs_detal = obj?.id;
        this.detalModalKey = random(1, 999);
      }
      if (type === 'cbed') {
        this.parametrs_cbed = obj?.id;
        this.cbedModalKey = random(1, 999);
      }
    },
    returnFirstDate(shipments, znach_return = 1) {
      return returnShipmentsDate(shipments, znach_return);
    },
    leftToDoIzd() {
      const leftToFabric =
        this.assembly?.kolvo_shipments - this.assembly?.kolvo_create;
      const newCollected =
        this.assembly?.KOLVO_COLLECTED - this.assembly?.kolvo_create;
      return moreMinusNum(leftToFabric - newCollected);
    },
    freeQuantity({ quantity, in_kit }) {
      return moreMinusNum(quantity - in_kit);
    },
    falseStatus() {
      return 'Не заказано';
    },
    trueStatus() {
      return 'Заказано';
    },
    getStatus(workings, deficit_by_sclad, kolvo) {
      return workings + kolvo >= deficit_by_sclad;
    },
    commonNeeds({ deficit_by_sclad }) {
      if (deficit_by_sclad === undefined) return 0;
      return deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
    },
    morePlusNums(nums) {
      return lessPlusNum(nums);
    },
    printConfiguration(onlyDeficits = false) {
      if (onlyDeficits) {
        this.izdel.cbs = this.izdel.cbs.filter(
          (el) => this.getDeficit(el, 'cbed') < 0,
        );
        this.izdel.dets = this.izdel.dets.filter(
          (el) => this.getDeficit(el, 'detal') < 0,
        );
        this.izdel.pds = this.izdel.pds.filter(
          (el) => this.getDeficit(el, 'mat') < 0,
        );
        this.izdel.mats = this.izdel.mats.filter(
          (el) => this.getDeficit(el, 'mat') < 0,
        );
      }

      this.isPrintProcess = true;
    },
    async printInit() {
      print({
        printable: 'print_body_deep_deficit',
        style: 'td { color: red; }',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Полный дефицит на комплектацию',
        font_size: '10pt',
        maxWidth: '100%',
        ignoreElements: ['btnelement'],
      });

      this.isPrintProcess = false;

      this.loader = true;
      await this.pushingComplect();
      this.loader = false;
    },
    isPrint(izd, arrType) {
      this.izdel[arrType] = this.izdel[arrType].filter(
        (el) => el.id !== izd.id,
      );
    },
    getDeficit(item, type) {
      let part_count =
        this.freeQuantity(item) + (item?.KOLVO_COLLECTED_PARENT || 0);
      if (type !== 'cbed') part_count = part_count * item.count_to_obj;

      const part_needs = this.needs(item);
      return this.morePlusNums(part_count - part_needs);
    },
    /**
     * Потребность это реальная потребность, т.е в данныый момент на объект родителя
     *
     */
    needs(item) {
      // const needToParent = this.leftToDoIzd() * item.count_to_needs;
      // const commonNeeds = this.commonNeeds(item);
      // return commonNeeds < needToParent ? commonNeeds : needToParent;
      return item.count_to_needs;
    },
    /**
     * @param izd Detal | Cbed | Material
     * @param type 'cbed' or 'detal'
     */
    openNeedsShipmentsToSclad(izd, type) {
      this.selectIzd = izd;
      this.typeSelectIzd = type;

      this.modalNeedShipKey = random(1, 999);
    },
    async openOperationPathAssembly(cbed) {
      this.loader = true;
      const { assemble } = cbed;

      if (assemble) {
        if (assemble?.cbed?.techProcesses)
          assemble.tech_process = assemble.cbed.techProcesses;

        this.assembly_props = assemble;
        this.keyOperationPathAssembly = random(1, 999);
      } else {
        showMessage('', 'СБ не отправлена на сборку', 'i');
      }
      this.loader = false;
    },
    async openOperationPathMetall(detal) {
      this.loader = true;
      const { metaloworking } = detal;

      if (metaloworking) {
        if (metaloworking?.detal?.techProcesses)
          metaloworking.tech_process = metaloworking.detal.techProcesses;

        this.metal_props = metaloworking;
        this.keyOperationPathMetall = random(1, 999);
      } else {
        showMessage('', 'Деталь не отправлена на сборку', 'i');
      }
      this.loader = false;
    },
    async openComplectInTab({ parent_id, parent_type }) {
      if (parent_type != 'cbed' && parent_type != 'product')
        return showMessage('', 'Можно открыть только сборку или изделие', 'i');

      this.loader = true;
      const { assemble } =
        parent_type === 'cbed'
          ? await this.getOneCbEdField({
              id: parent_id,
              fields: 'assemble',
            })
          : await this.fetchIncludesProduct({
              id: parent_id,
              includes: ['assemble'],
            });

      if (assemble?.length) {
        const assemblyId = assemble[0].id;
        window.open(`${window.location.origin}/complect_kit/${assemblyId}`);
      } else {
        showMessage('', 'Изделие не отправлено на сборку', 'i');
      }

      this.loader = false;
    },
    /**
     * Получаем % готовности
     */
    getPrecentDone(item, type) {
      const sclad_issue = type == 'cbed' ? item.assemble : item.metaloworking;
      if (!sclad_issue) return `0%`;

      return precentWorksAsOperation(sclad_issue);
    },
    openShipments(_id) {
      this.key_modal_shipments = random(1, 999);
      this.shipments_id = _id;
    },
    getBuyer(buyerId) {
      for (const item of this.allBuyer) {
        if (item.id === buyerId) return item?.name;
      }
    },
    openScladShipments(work) {
      if (work?.id) return false;

      this.select_worker_id = work.id;
      this.key_worker = random(1, 999);
    },
  },
  async mounted() {
    if (!this.assembly?.cbed) return this.destroyModalF('unmount');

    this.izdel = this.assembly.cbed;

    try {
      this.loader = true;
      await this.pushingComplect();
      await this.fetchAllBuyers(true);
      await this.fetchAllWorkings();

      const { shipments } =
        this.assembly.type_izd === 'cbed'
          ? await this.getOneCbEdField({
              fields: 'shipments',
              id: this.izdel.id,
            })
          : await this.fetchIncludesProduct({
              includes: ['shipments'],
              id: this.izdel.id,
            });

      if (shipments) {
        for (const item of shipments) {
          if (this.assembly.type_izd === 'cbed')
            item.kol = this.returnCountIzd(
              item,
              this.izdel,
              'cbed',
              this.assembly.type_izd,
            );

          this.shipments_arr.push(item);
        }
      }

      const wokring = await this.fetchWorkingByObject({
        id_object: this.izdel.id,
        type_object: this.assembly.type_izd,
      });

      this.loader = false;

      const izd = { izd: this.izdel, type: this.assembly.type_izd };
      this.counAllKolvoIzd(izd);
      this.sortedShipmentsAndWorkings(izd, wokring);
    } catch (err) {
      console.error(err);
    }

    this.loader = false;
  },
};
</script>

<style scoped>
.td_img > img {
  width: 125px;
  height: 125px;
}

.header_block {
  display: flex;
  align-items: flex-start;
}

td > h3 {
  margin: 5px;
}

.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}

.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}

.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 80vw;
}

.left-block-modal {
  width: 20vw;
  animation: width-right 1s 1 ease;
}

.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}

.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}

.header-izd-block {
  display: flex;
}

@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 80vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 20vw;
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
    width: 80vw;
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
