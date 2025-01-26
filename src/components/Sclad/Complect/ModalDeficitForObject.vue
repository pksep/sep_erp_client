<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyLocal()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" id="print_body">
        <div v-if="state.izdel">
          <h3>
            Краткий Дефицит на комплектацию
            {{
              state.assembly?.type_izd === IzdType.cbed ? 'Сборки' : 'Изделия'
            }}
            <button
              v-if="state.hasAcess"
              class="btn-small btn-add"
              @click="openDeepDeficit"
            >
              Сформировать полный дефицит на комплектацию
            </button>
          </h3>

          <div>
            <table class="fix_height">
              <thead>
                <tr>
                  <th class="th_black">Изображение</th>
                  <th class="th_black">Обозначение сборки</th>
                  <th class="th_black">Наименование сборки</th>
                  <th class="th_black">Дата по срочонсти</th>
                  <th class="th_black">Дата план. отгрузки</th>
                  <th class="th_black">Заказано</th>
                  <th class="th_black">Собрано наборов</th>
                  <th class="th_black">
                    Необходимое кол-во <br />
                    наборов
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="td_img">
                    <img v-if="state.ava" :src="state.ava" alt="Изображение" />
                    <img
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                      alt="Изображение отсутствует"
                    />
                  </td>
                  <td class="center" npo-copy npo-copy-content>
                    {{ state.izdel?.designation }}
                  </td>
                  <td class="center" npo-copy npo-copy-content>
                    {{ state.izdel?.name }}
                  </td>
                  <td class="center">
                    {{
                      dateToFormat(state.assembly?.shipment?.date_by_urgency)
                    }}
                  </td>
                  <td class="center">
                    {{ dateToFormat(state.assembly?.shipment?.date_shipments) }}
                  </td>
                  <td class="center">
                    {{
                      moreMinusNum(
                        state.assembly?.kolvo_shipments -
                          state.assembly?.kolvo_create
                      )
                    }}
                  </td>
                  <td class="center">
                    <router-link
                      :to="{ path: `/complect_kit/${state.assembly.id}` }"
                      target="_blank"
                    >
                      <strong class="href">{{
                        state.assembly?.collected
                      }}</strong>
                    </router-link>
                  </td>
                  <td class="center">
                    {{ leftToDoIzd() }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Комплектация</h3>

          <table v-if="!state.loader" style="width: 100%">
            <thead>
              <tr class="fixed_table">
                <th class="th_black" rowspan="2">Обозначение</th>
                <th class="th_black" rowspan="2">Наименование</th>
                <th class="th_black" rowspan="2">ЕИ</th>
                <th class="th_black" rowspan="2">Кол-во на ед.</th>
                <th class="th_black" rowspan="2">Потребность</th>
                <th class="th_black" rowspan="2">Дефицит по Комплектации</th>
                <th class="th_black" rowspan="2">Общая потребность на склад</th>
                <th class="th_black" rowspan="2">Общий дефицит</th>

                <th class="th_black" colspan="4">На складе</th>
                <th class="th_black" rowspan="2">Статус</th>
                <th class="th_black" rowspan="2">Заказано на производстве</th>
                <th class="th_black" rowspan="2">Операции</th>
                <th class="th_black" rowspan="2">% Готовности</th>
              </tr>
              <tr>
                <th>Свободное кол-во</th>
                <th>Кол-во</th>
                <th>В наборах</th>
                <th>Место</th>
              </tr>
              <tr v-if="state.izdel.cbs.length">
                <td colspan="16" class="center">
                  <h3>Сборки</h3>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item of state.izdel.cbs"
                :key="item?.id"
                class="td-row"
              >
                <td
                  class="hover"
                  @dblclick="openDefitObj(item, ActionObjectTypes.cbed, true)"
                >
                  {{ item.designation }}
                </td>
                <td
                  class="hover"
                  @dblclick="setObject(item, ActionObjectTypes.cbed)"
                >
                  {{ item.name }}
                </td>
                <td class="center">ШТ</td>
                <td class="center">{{ item.count_to_obj }}</td>
                <!-- Кол-во на ед. -->
                <td class="center">{{ needs(item) }}</td>
                <!-- Потребность -->
                <td class="center">
                  {{ getDeficit(item, ActionObjectTypes.cbed) }}
                </td>
                <!-- Дефицит по Комплектации -->
                <td
                  class="center href"
                  @click="
                    openNeedsShipmentsToSclad(item, ActionObjectTypes.cbed)
                  "
                >
                  {{ commonNeeds(item) }}
                </td>
                <!-- Общая потребность на склад -->
                <td class="center">{{ item.deficit }}</td>
                <!-- Общий дефицит -->
                <td class="center">{{ freeQuantity(item) }}</td>
                <!-- Свободное Кол-во -->
                <td
                  class="center href"
                  @click="
                    () => {
                      openRevisionPage(item.id, ActionObjectTypes.cbed);
                    }
                  "
                >
                  {{ item.quantity }}
                </td>
                <!-- Кол-во -->
                <td
                  class="center"
                  @click="openKitsModal(item.id, ActionObjectTypes.cbed)"
                >
                  <span class="href"> {{ item?.in_kit }}</span>
                </td>
                <!-- В наборах -->
                <td class="center">-</td>
                <td
                  :class="
                    item?.production_ordered
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{ item?.production_ordered ? trueStatus() : falseStatus() }}
                </td>
                <!-- Статус -->
                <td class="center">{{ item?.production_ordered }}</td>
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
                <td class="center">
                  {{ getPrecentDone(item, ActionObjectTypes.cbed) }}
                </td>
                <!-- % Готовности -->
              </tr>

              <tr v-if="state.izdel.dets.length">
                <td colspan="16" class="center">
                  <h3>Детали</h3>
                </td>
              </tr>

              <tr
                v-for="item of state.izdel.dets"
                :key="item?.id"
                class="td-row"
              >
                <td>{{ item.designation }}</td>
                <td class="hover" @dblclick="setObject(item, 'detal')">
                  {{ item.name }}
                </td>
                <td class="center">ШТ</td>
                <td class="center">{{ item.count_to_obj }}</td>
                <!-- Кол-во на ед. -->
                <td class="center">{{ needs(item) }}</td>
                <!-- Потребность -->
                <td class="center">
                  {{ getDeficit(item, ActionObjectTypes.detal) }}
                </td>
                <!-- Дефицит по Комплектации -->
                <td
                  class="center href"
                  @click="
                    openNeedsShipmentsToSclad(item, ActionObjectTypes.detal)
                  "
                >
                  {{ commonNeeds(item) }}
                </td>
                <!-- Общая потребность на склад -->
                <td class="center">{{ item.deficit }}</td>
                <!-- Общий дефицит -->
                <td class="center">{{ freeQuantity(item) }}</td>
                <!-- Свободное Кол-во -->

                <td
                  class="center href"
                  @click="
                    () => {
                      openRevisionPage(item.id, ActionObjectTypes.detal);
                    }
                  "
                >
                  {{ item.quantity }}
                </td>
                <!-- Кол-во -->
                <td
                  class="center"
                  @click="openKitsModal(item.id, ActionObjectTypes.detal)"
                >
                  <span class="href"> {{ item?.in_kit }}</span>
                </td>
                <!-- В наборах -->
                <td class="center">-</td>
                <td
                  :class="
                    item?.production_ordered
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{ item?.production_ordered ? trueStatus() : falseStatus() }}
                </td>
                <!-- Статус -->
                <td class="center">{{ item?.production_ordered }}</td>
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
                <td class="center">
                  {{ getPrecentDone(item, ActionObjectTypes.detal) }}
                </td>
                <!-- % Готовности -->
              </tr>

              <tr v-if="state.izdel.pds.length">
                <td colspan="16" class="center">
                  <h3>Покупные Детали</h3>
                </td>
              </tr>
              <tr
                v-for="item of state.izdel.pds"
                :key="item?.id"
                class="td-row"
              >
                <td>{{ item.designation }}</td>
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
                <td class="center">
                  {{ getDeficit(item, ActionObjectTypes.material) }}
                </td>
                <!-- Дефицит по Комплектации -->
                <td class="center">{{ commonNeeds(item) }}</td>
                <!-- Общая потребность на склад -->
                <td class="center">{{ item.deficit }}</td>
                <!-- Общий дефицит -->
                <td class="center">{{ freeQuantity(item) }}</td>
                <!-- Свободное Кол-во -->
                <td
                  class="href center"
                  @click="
                    () => {
                      openRevisionPage(item.id, ActionObjectTypes.material);
                    }
                  "
                >
                  {{ item.quantity }}
                </td>
                <!-- Кол-во -->
                <td class="center">
                  {{ getDeficit(item, ActionObjectTypes.material) }}
                </td>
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

              <tr v-if="state.izdel.mats.length">
                <td colspan="16" class="center">
                  <h3>Материалы</h3>
                </td>
              </tr>

              <tr
                v-for="item of state.izdel.mats"
                :key="item?.id"
                class="td-row"
              >
                <td>{{ item.designation }}</td>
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
                <td class="center">
                  {{ getDeficit(item, ActionObjectTypes.material) }}
                </td>
                <!-- Дефицит по Комплектации -->
                <td class="center">{{ commonNeeds(item) }}</td>
                <!-- Общая потребность на склад -->
                <td class="center">{{ item.deficit }}</td>
                <!-- Общий дефицит -->
                <td class="center">{{ freeQuantity(item) }}</td>
                <!-- Свободное Кол-во -->
                <td class="center">{{ item.quantity }}</td>
                <!-- Кол-во -->
                <td class="center">
                  {{ getDeficit(item, ActionObjectTypes.material) }}
                </td>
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
            </tbody>
          </table>
        </div>

        <MiniLoader v-else />

        <div class="container__out-btn-control">
          <div id="btnelement" class="btn-control out-btn-control wh_70p">
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Закрыть
            </button>
            <button class="btn-status" @click="initFetch">
              Актуализировать
            </button>
            <button class="btn-status btn-black" @click="printInit()">
              Вывести на печать
            </button>
          </div>
        </div>
      </div>
    </div>

    <ModalDetal
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
      :key="state.detalModalKey"
    />
    <ModalCbed
      v-if="state.parametrsCbed"
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
    />
    <ModalDeficitForObject
      :assembly-id-props="state.selectAssemblyId"
      :key="state.keyDefKomplectObject"
      :prev-izd="state.prevIzdArray"
      v-if="state.selectAssemblyId && state.keyDefKomplectObject && state.izdel"
    />

    <ModalDeficitForObjectChild
      :assembly-id-props="state.selectAssemblyId"
      :key="state.keyDefKomplectObjectChild"
      v-if="
        state.selectAssemblyId && state.keyDefKomplectObjectChild && state.izdel
      "
      :prev-izd="
        state.prevIzdArray.concat({
          id: state.izdel.id,
          type: state.assembly.type_izd
        })
      "
    />

    <ModalDeepDeficitForObject
      :assembly="copyObject(state.assembly)"
      v-if="state.keyDeepDeficitForObject"
      :key="state.keyDeepDeficitForObject"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmountOperationPathMetal"
      :metaloworking-id="state.metalProps.id"
      v-if="state.metalProps"
      :key="state.keyOperationPathMetall"
    />

    <ModalOperationPath
      @unmount="unmountOperationPath"
      :assemble-id="state.assemblyProps.id"
      v-if="state.assemblyProps"
      :key="state.keyOperationPathAssembly"
    />

    <AssemblyKitByParent
      :entity-id="state.entityKitsModalId"
      :entity-type="state.entityKitsModalType"
      v-if="state.entityKitsModalId && state.entityKitsModalId"
      :key="state.kitsModalKey"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :key="state.modalNeedShipKey"
      :type="state.typeSelectIzd"
      v-if="state.modalNeedShipKey && state.selectIzd"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { dateToFormat, openInNewTab } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalDeepDeficitForObject from '@/components/Sclad/Complect/ModalDeepDeficitForObject';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { reactive, onMounted, computed, nextTick } from 'vue';
import { useModal } from '@/extensions/use-modal';
import ModalDeficitForObject from '@/components/Sclad/Complect/ModalDeficitForObject';
import ModalDeficitForObjectChild from '@/components/Sclad/Complect/ModalDeficitForObject';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useScladStore } from '@/stores/sclad';
import { useAssembleStore } from '@/stores/assemble';
import { useProductStore } from '@/stores/product';
import { IModalDeficitForObjectProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import { IzdType, moreMinusNum } from '@sep-erp-server/zod-shared';
import {
  ActionObjectTypes,
  lessPlusNum,
  copyObject
} from '@sep-erp-server/zod-shared';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import AssemblyKitByParent from '@/components/Assembly/AssemblyKitByParent';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();
const materialStore = useMaterialStore();
const assembleStore = useAssembleStore();
const scladStore = useScladStore();

const props = withDefaults(defineProps<IModalDeficitForObjectProps>(), {
  prevIzd: () => []
});
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  izdel: null,
  loader: true,
  prevIzdArray: [],

  parametrsDetal: null,
  detalModalKey: null,
  parametrsCbed: null,
  cbedModalKey: null,

  selectAssemblyId: null,
  keyDefKomplectObject: null,
  keyDefKomplectObjectChild: null,
  keyDeepDeficitForObject: null,

  assemblyProps: null,
  metalProps: null,
  keyOperationPathMetall: null,
  keyOperationPathAssembly: null,

  assembly: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  ava: computed(() => {
    if (!state.assembly?.cbed?.ava_path) return false;
    const result = PATH_TO_FILE_CDN + state.assembly?.cbed?.ava_path;
    return result;
  }),

  entityKitsModalId: null,
  entityKitsModalType: null,
  kitsModalKey: null,

  selectIzd: null,
  modalNeedShipKey: null,
  typeSelectIzd: ''
});

const unmountOperationPath = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmountOperationPathMetal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const commonNeeds = ({ deficit_by_sclad }): number => {
  if (deficit_by_sclad === undefined) return 0;
  return deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
};

const pushingComplect = async (): Promise<void> => {
  state.izdel.cbs = [];
  state.izdel.dets = [];
  state.izdel.pds = [];
  state.izdel.mats = [];

  if (state.izdel.listCbed) {
    const cb = state.izdel.listCbed;

    for (const iz of cb) {
      const cbed = await cbedStore.getOneCbEdById({
        id: iz.id
      });
      if (!cbed) continue;

      const { collected } = await assembleStore.countValueKitByObj({
        izd_id: cbed.id,
        izd_type: ActionObjectTypes.cbed
      });
      cbed.collected = collected;

      const { assemble } = await cbedStore.fetchIncludesCbed({
        includes: ['assemble'],
        id: cbed.id,
        isCount: false
      });

      cbed.assemble = assemble?.length
        ? await assembleStore.fetchAssembleById(assemble[0].id)
        : null;

      const { needs_by_parent_scald_orders } =
        await scladStore.fetchNeedsByParent({
          type: IzdType.cbed,
          id: cbed.id,
          parent_id: state.izdel.id,
          parent_type: state.assembly.type_izd
        });

      state.izdel.cbs.push({
        type: 'СБ',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        ez: iz.units,
        quantity: cbed.quantity,
        ...cbed,
        count_to_needs: needs_by_parent_scald_orders
      });
    }
  }

  if (state.izdel.listDetal) {
    const det = state.izdel.listDetal;
    for (const iz of det) {
      const detal = await detalStore.getOneDetal({
        id: iz.id
      });
      if (!detal) continue;

      detal.collected = state.assembly.collected;

      const { metaloworking } = await detalStore.fetchIncludesDetal({
        isCount: false,
        id: detal.id,
        includes: ['metaloworking']
      });

      detal.metaloworking = null;
      if (metaloworking?.length && metaloworking[0]?.id) {
        detal.metaloworking = await metalWorkingStore.fetchMetaloworkingById(
          metaloworking[0].id
        );
      }

      const { needs_by_parent_scald_orders } =
        await scladStore.fetchNeedsByParent({
          type: IzdType.detal,
          id: detal.id,
          parent_id: state.izdel.id,
          parent_type: state.assembly.type_izd
        });

      state.izdel.dets.push({
        type: 'Д',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        units: iz.units,
        quantity: detal.quantity,
        ...detal,
        count_to_needs: needs_by_parent_scald_orders
      });
    }
  }
  if (state.izdel.listPokDet) {
    const pd = state.izdel.listPokDet;
    for (const iz of pd) {
      const mat = await materialStore.fetchGetOneMaterial({
        id: iz.id,
        light: true
      });
      if (!mat) continue;

      mat.collected = state.assembly.collected;

      state.izdel.pds.push({
        type: 'ПД',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        units: iz.units,
        deficit: mat.quantity - mat.shipments_kolvo,
        ...mat
      });
    }
  }
  if (state.izdel.materialList) {
    const ml = state.izdel.materialList;

    for (const iz of ml) {
      const mat = await materialStore.fetchGetOneMaterial({
        id: iz.id,
        light: true
      });
      if (!mat) continue;

      mat.collected = state.assembly.collected;

      state.izdel.mats.push({
        type: 'РМ',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        units: iz.units,
        deficit: mat.quantity - mat.shipments_kolvo,
        ...mat
      });
    }
  }
};

const openRevisionPage = (
  entityId: number,
  entityType: ActionObjectTypes
): void => {
  openInNewTab(`/revision/${entityType}/${entityId}`);
};

const setObject = (obj, type) => {
  if (!obj.id) return;

  if (type === IzdType.detal) {
    state.parametrsDetal = obj?.id;
    state.detalModalKey = random(1, 999);
  }
  if (type === IzdType.cbed) {
    state.parametrsCbed = obj?.id;
    state.cbedModalKey = random(1, 999);
  }
};

/**
 * Отображает сколько осталось собрать с учетом уже собранных наборов
 */
const leftToDoIzd = (): number => {
  const leftToDesignation =
    state.assembly?.kolvo_shipments -
    state.assembly?.kolvo_create -
    state.assembly?.collected;
  return moreMinusNum(leftToDesignation);
};

const freeQuantity = ({ quantity, in_kit }) => {
  return moreMinusNum(quantity - in_kit);
};

const falseStatus = (): string => 'Не заказано';

const trueStatus = (): string => 'Заказано';

const morePlusNums = (nums: number) => lessPlusNum(nums);

const printInit = async () => {
  await nextTick();
  print({
    printable: 'print_body',
    style: 'td { color: red; }',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Дефициты на комплектацию',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement'],
    onLoadingEnd: async () => {
      state.starting_print = false;
    }
  } as any);
};

const openDefitObj = async ({ id: objId }, type, isForChild) => {
  state.loader = true;
  const { assemble } =
    type === ActionObjectTypes.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['assemble'],
          id: objId,
          isCount: false
        })
      : await productStore.fetchIncludesProduct({
          includes: ['assemble'],
          id: objId
        });
  state.loader = false;

  if (assemble?.length) {
    const [{ id: assemblyId }] = assemble;
    if (assemblyId) {
      destroyModalF();

      return setTimeout(() => {
        state.selectAssemblyId = assemblyId;
        if (isForChild) {
          state.keyDefKomplectObjectChild = random(1, 999);
        } else {
          state.keyDefKomplectObject = random(1, 999);
        }
      }, 1000);
    }
  }
  showMessage('', 'Сборки не запущена в производство', 'w');
};

const destroyLocal = async () => {
  const lastPrevIzd = state.prevIzdArray.pop();
  if (lastPrevIzd) {
    await openDefitObj(lastPrevIzd, lastPrevIzd.type, false);
  } else {
    return destroyModalF('unmount');
  }
};

const openDeepDeficit = () => {
  state.keyDeepDeficitForObject = random(1, 999);
};

/**
 * Потребность это реальная потребность, т.е в данныый момент на объект родителя
 */
const needs = item => {
  const needToParent = leftToDoIzd() * item.count_to_obj;
  const commonNeedsResult = commonNeeds(item);
  return commonNeedsResult < needToParent ? commonNeedsResult : needToParent;
};

const getDeficit = (item: any, type: ActionObjectTypes): number => {
  let partСount = freeQuantity(item) + (item?.collected || 0);
  if (type !== ActionObjectTypes.cbed)
    partСount = partСount * item.count_to_obj;

  const partNeeds = needs(item);
  return morePlusNums(partСount - partNeeds);
};

const openOperationPathAssembly = async cbed => {
  const { assemble } = cbed;
  if (!assemble) return showMessage('', 'СБ не отправлена на сборку', 'i');

  if (assemble?.cbed?.techProcesses)
    assemble.tech_process = assemble.cbed.techProcesses;

  state.assemblyProps = assemble;
  state.keyOperationPathAssembly = random(1, 999);
};

const openOperationPathMetall = async detal => {
  const { metaloworking } = detal;
  if (!metaloworking)
    return showMessage('', 'Деталь не отправлена на сборку', 'i');

  if (metaloworking?.detal?.techProcesses)
    metaloworking.tech_process = metaloworking.detal.techProcesses;

  state.metalProps = metaloworking;
  state.keyOperationPathMetall = random(1, 999);
};

/**
 * Получаем % готовности
 */
const getPrecentDone = (item: any, type: ActionObjectTypes): string => {
  const scladIssue =
    type == ActionObjectTypes.cbed ? item.assemble : item.metaloworking;
  if (!scladIssue) return `0%`;

  return scladIssue?.precentCreated ? `${scladIssue?.precentCreated}%` : '0%';
};

const openKitsModal = (entityId: number, type: ActionObjectTypes): void => {
  state.entityKitsModalId = entityId;
  state.entityKitsModalType = type;
  state.kitsModalKey = random(1, 999);
};

const initFetch = async () => {
  state.loader = true;
  const assembly = await assembleStore.fetchAssembleById(props.assemblyIdProps);
  state.loader = false;

  if (!assembly || !assembly?.cbed) {
    showMessage('', 'Сборка не найдена', 'i');
    return destroyModalF('unmount');
  }

  state.assembly = assembly;
  state.izdel = state.assembly.cbed;

  state.prevIzdArray = props.prevIzd.slice(0);

  try {
    state.loader = true;
    await pushingComplect();
    state.loader = false;
  } catch (err) {
    console.error('err: ', err);
  }

  state.loader = false;
};

/**
 * @param izd Detal | Cbed | Material
 * @param type
 */
const openNeedsShipmentsToSclad = (izd: any, type: ActionObjectTypes): void => {
  state.selectIzd = izd;
  state.typeSelectIzd = type;
  state.modalNeedShipKey = random(1, 999);
};

onMounted(async () => {
  await initFetch();
});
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
