<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyLocal()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" id="print_body">
        <div
          v-if="
            hasRoleAcess('sclad', 'changeEverything', 'completeSets', true) &&
            izdel
          "
        >
          <h3>
            Краткий Дефицит на комплектацию
            {{ assembly?.type_izd === 'cbed' ? 'Сборки' : 'Изделия' }}
            <button class="btn-small btn-add" @click="openDeepDeficit">
              Сформировать полный дефицит на комплектацию
            </button>
          </h3>

          <div>
            <table class="fix_height">
              <tr>
                <th class="th_black">Изображение</th>
                <th class="th_black">Обозначение сборки</th>
                <th class="th_black">Наименование сборки</th>
                <th class="th_black">Дата отгрузки</th>
                <th class="th_black">
                  Необходимое кол-во <br />
                  (с учетом)
                </th>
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
          </div>

          <h3>Комплектация</h3>

          <table v-if="!loader" style="width: 100%">
            <tr class="fixed_table">
              <th class="th_black" rowspan="2">Артикул</th>
              <th class="th_black" rowspan="2">Наименование</th>
              <th class="th_black" rowspan="2">Ед.</th>
              <th class="th_black" rowspan="2">Кол-во на ед.</th>
              <th class="th_black" rowspan="2">Потребность</th>
              <th class="th_black" rowspan="2">Собрано наборов родителя</th>
              <th class="th_black" rowspan="2">Общая потребность на склад</th>
              <th class="th_black" colspan="5">На складе</th>
              <th class="th_black" rowspan="2">Статус</th>
              <th class="th_black" rowspan="2">Заказано на производстве</th>
              <th class="th_black" rowspan="2">Операции</th>
              <th class="th_black" rowspan="2">% Готовности</th>
            </tr>
            <tr>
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
              <td class="hover" @dblclick="openDefitObj(item)">
                {{ item.art }}
              </td>
              <td class="hover" @dblclick="setObject(item, 'cbed')">
                {{ item.name }}
              </td>
              <td class="center">ШТ</td>
              <td class="center">{{ item.count_to_obj }}</td>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td class="center" v-if="item?.KOLVO_COLLECTED">
                <router-link
                  :to="{ path: `/complect_kit/${assembly.id}` }"
                  target="_blank"
                >
                  <strong class="href">{{ item?.KOLVO_COLLECTED }}</strong>
                </router-link>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED }}</th>
              <!-- Собрано наборов родителя -->
              <td class="center">{{ commonNeeds(item) }}</td>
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
              <td>{{ item.art }}</td>
              <td class="hover" @dblclick="setObject(item, 'detal')">
                {{ item.name }}
              </td>
              <td class="center">ШТ</td>
              <td class="center">{{ item.count_to_obj }}</td>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td class="center" v-if="item?.KOLVO_COLLECTED">
                <router-link
                  :to="{ path: `/complect_kit/${assembly.id}` }"
                  target="_blank"
                >
                  <strong class="href">{{ item?.KOLVO_COLLECTED }}</strong>
                </router-link>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED }}</th>
              <!-- Собрано наборов родителя -->
              <td class="center">{{ commonNeeds(item) }}</td>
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
              <td class="center">{{ item.count_to_obj }}</td>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td class="center" v-if="item?.KOLVO_COLLECTED">
                <router-link
                  :to="{ path: `/complect_kit/${assembly.id}` }"
                  target="_blank"
                >
                  <strong class="href">{{ item?.KOLVO_COLLECTED }}</strong>
                </router-link>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED }}</th>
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
              <td class="center">{{}}</td>
              <!-- % Готовности -->
            </tr>

            <tr v-if="izdel.mats.length">
              <td colspan="15" class="center">
                <h3>Материалы</h3>
              </td>
            </tr>
            <tr v-for="item of izdel.mats" :key="item?.id" class="td-row">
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
              <td class="center">{{ item.count_to_obj }}</td>
              <!-- Кол-во на ед. -->
              <td class="center">{{ needs(item) }}</td>
              <!-- Потребность -->
              <td class="center" v-if="item?.KOLVO_COLLECTED">
                <router-link
                  :to="{ path: `/complect_kit/${assembly.id}` }"
                  target="_blank"
                >
                  <strong class="href">{{ item?.KOLVO_COLLECTED }}</strong>
                </router-link>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED }}</th>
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
            <button class="btn-status btn-black" @click="printInit()">
              Вывести на печать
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
    <DeficitForObject
      :assemblyIdProps="selectAssemblyId"
      :key="keyDefKomplectObject"
      v-if="selectAssemblyId && keyDefKomplectObject && izdel"
      :prevIzd="{
        id: izdel.id,
        type: assembly.type_izd,
      }"
    />
    <DeepDeficitForObject
      :assembly="copyObject(assembly)"
      v-if="keyDeepDeficitForObject"
      :key="keyDeepDeficitForObject"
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
    <Loader v-if="loader" />
  </div>
</template>

<script>
import print from 'print-js';
import { random } from 'lodash';
import { mapActions, mapGetters } from 'vuex';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
import { moreMinusNum } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { returnShipmentsDate } from '@/js/operation';
import { lessPlusNum, copyObject } from '@/js/methods';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { precentWorksAsOperation } from '@/js/operation';
import DetalModal from '@/components/BaseDetal/DetalModal';
import ComplectationCbed from '@/components/Assembly/ComplectationTable';
import OperationPathAssembly from '@/components/Assembly/OperationPathModal';
import DeepDeficitForObject from '@/components/Sclad/Complect/DeepDeficitForObject';
import OperationPathMetall from '@/components/Metalloworking/OperationPathMetaloworking';

export default {
  props: {
    assemblyIdProps: {
      type: Number,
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

      selectAssemblyId: null,
      keyDefKomplectObject: null,
      keyDeepDeficitForObject: null,

      assembly_props: null,
      metal_props: null,
      keyOperationPathMetall: null,
      keyOperationPathAssembly: null,

      assembly: null,
    };
  },
  computed: {
    ...mapGetters(['hasRoleAcess']),
    ava() {
      if (!this.assembly?.cbed?.ava_path) return false;

      const result = PATH_TO_FILE_CDN + this.assembly?.cbed?.ava_path;
      return result;
    },
  },
  mixins: [MixModal],
  components: {
    DetalModal,
    CbedModalInfo,
    ComplectationCbed,
    DeepDeficitForObject,
    OperationPathAssembly,
    OperationPathMetall,
  },
  beforeCreate() {
    this.$options.components.DeficitForObject = require(
      `@/components/Sclad/Complect/DeficitForObject`,
    ).default;
  },
  methods: {
    ...mapActions([
      'getOneCbEdById',
      'getOneDetal',
      'fetchGetOnePPM',
      'fetchAssembleById',
      'getOneCbEdField',
      'fetchIncludesProduct',
      'countValueKitByObj',
      'fetchIncludesDetal',
      'fetchAssembleById',
      'fetchMetaloworkingById',
      'fetchNeedsByParent',
    ]),
    copyObject(object) {
      return copyObject(object);
    },
    async pushingComplect() {
      this.izdel.cbs = [];
      this.izdel.dets = [];
      this.izdel.pds = [];
      this.izdel.mats = [];

      if (this.izdel.listCbed) {
        const cb = JSON.parse(this.izdel.listCbed);

        for (let iz of cb) {
          const cbed = await this.getOneCbEdById(iz.cb.id);
          if (!cbed) continue;

          const { KOLVO_COLLECTED } = await this.countValueKitByObj({
            izd_id: cbed.id,
            izd_type: 'cbed',
          });
          cbed.KOLVO_COLLECTED = KOLVO_COLLECTED;

          const { assemble } = await this.getOneCbEdField({
            fields: 'assemble',
            id: cbed.id,
          });

          cbed.assemble = assemble?.length
            ? await this.fetchAssembleById(assemble[0].id)
            : null;

          const { needs_by_parent_scald_orders } =
            await this.fetchNeedsByParent({
              type: 'cbed',
              id: cbed.id,
              parent_id: this.izdel.id,
              parent_type: this.assembly.type_izd,
            });

          this.izdel.cbs.push({
            type: 'СБ',
            art: iz.art,
            name: iz.cb.name,
            count_to_obj: iz.kol,
            ez: iz.ez,
            quantity: cbed.cbed_kolvo,
            ...cbed,
            count_to_needs: needs_by_parent_scald_orders,
          });
        }
      }

      if (this.izdel.listDetal) {
        const det = JSON.parse(this.izdel.listDetal);
        for (const iz of det) {
          const detal = await this.getOneDetal(iz.det.id);
          if (!detal) continue;

          detal.KOLVO_COLLECTED = this.assembly.KOLVO_COLLECTED;

          const { metaloworking } = await this.fetchIncludesDetal({
            id: detal.id,
            includes: ['metaloworking'],
          });

          detal.metaloworking = null;
          if (metaloworking?.length && metaloworking[0]?.id) {
            detal.metaloworking = await this.fetchMetaloworkingById(
              metaloworking[0].id,
            );
          }

          const { needs_by_parent_scald_orders } =
            await this.fetchNeedsByParent({
              type: 'detal',
              id: detal.id,
              parent_id: this.izdel.id,
              parent_type: this.assembly.type_izd,
            });

          this.izdel.dets.push({
            type: 'Д',
            art: iz.art,
            name: iz.det.name,
            count_to_obj: iz.kol,
            ez: iz.ez,
            quantity: detal.detal_kolvo,
            ...detal,
            count_to_needs: needs_by_parent_scald_orders,
          });
        }
      }
      if (this.izdel.listPokDet) {
        const pd = JSON.parse(this.izdel.listPokDet);
        for (const iz of pd) {
          const mat = await this.fetchGetOnePPM({ id: iz.mat.id, light: true });
          if (!mat) continue;

          mat.KOLVO_COLLECTED = this.assembly.KOLVO_COLLECTED;

          this.izdel.pds.push({
            type: 'ПД',
            art: iz.art,
            name: iz.mat.name,
            count_to_obj: iz.kol,
            ez: iz.ez,
            deficit: mat.quantity - mat.shipments_kolvo,
            ...mat,
          });
        }
      }
      if (this.izdel.materialList) {
        const ml = JSON.parse(this.izdel.materialList);

        for (const iz of ml) {
          const mat = await this.fetchGetOnePPM({ id: iz.mat.id, light: true });
          if (!mat) continue;

          mat.KOLVO_COLLECTED = this.assembly.KOLVO_COLLECTED;

          this.izdel.mats.push({
            type: 'РМ',
            art: iz.art,
            name: iz.mat.name,
            count_to_obj: iz.kol,
            ez: iz.ez,
            deficit: mat.quantity - mat.shipments_kolvo,
            ...mat,
          });
        }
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
    morePlusNums(nums) {
      return lessPlusNum(nums);
    },
    printInit() {
      print({
        printable: 'print_body',
        style: 'td { color: red; }',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Дефициты на комплектацию',
        font_size: '10pt',
        maxWidth: '100%',
        ignoreElements: ['btnelement'],
      });
    },
    async openDefitObj({ id: objId }, type = 'cbed') {
      this.loader = true;
      const { assemble } =
        type === 'cbed'
          ? await this.getOneCbEdField({
              fields: 'assemble',
              id: objId,
            })
          : await this.fetchIncludesProduct({
              includes: ['assemble'],
              id: objId,
            });
      this.loader = false;

      if (assemble?.length) {
        const [{ id: assemblyId }] = assemble;
        if (assemblyId) {
          this.destroyModalF();

          return setTimeout(() => {
            this.selectAssemblyId = assemblyId;
            this.keyDefKomplectObject = random(1, 999);
          }, 1000);
        }
      }
      showMessage('', 'Сборки не запущена в производство', 'w');
    },
    async destroyLocal() {
      if (this.prevIzd) {
        await this.openDefitObj(this.prevIzd, this.prevIzd.type);
      } else {
        return this.destroyModalF('unmount');
      }
    },
    openDeepDeficit() {
      this.keyDeepDeficitForObject = random(1, 999);
    },
    commonNeeds({ deficit_by_sclad }) {
      if (deficit_by_sclad === undefined) return 0;
      return deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
    },
    getDeficit(item, type) {
      let part_count = this.freeQuantity(item) + (item?.KOLVO_COLLECTED || 0);
      if (type !== 'cbed') part_count = part_count * item.count_to_obj;

      const part_needs = this.needs(item);
      return this.morePlusNums(part_count - part_needs);
    },
    /**
     * Потребность это реальная потребность, т.е в данныый момент на объект родителя
     */
    needs(item) {
      const needToParent = this.leftToDoIzd() * item.count_to_obj;
      const commonNeeds = this.commonNeeds(item);
      return commonNeeds < needToParent ? commonNeeds : needToParent;
    },
    async openOperationPathAssembly(cbed) {
      this.loader = true;
      const { assemble } = cbed.assemble;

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
    /**
     * Получаем % готовности
     */
    getPrecentDone(item, type) {
      const sclad_issue = type == 'cbed' ? item.assemble : item.metaloworking;
      if (!sclad_issue) return `0%`;

      return precentWorksAsOperation(sclad_issue);
    },
  },
  async mounted() {
    this.loader = true;
    const assembly = await this.fetchAssembleById(this.assemblyIdProps);
    this.loader = false;

    if (!assembly || !assembly?.cbed) {
      showMessage('', 'Сборка не найдена', 'i');
      return this.destroyModalF('unmount');
    }

    this.assembly = assembly;
    this.izdel = this.assembly.cbed;

    try {
      this.loader = true;
      await this.pushingComplect();
      this.loader = false;
    } catch (err) {
      console.error('err: ', err);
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
