<template>
  <YModal
    :open="state.openModal"
    @close="state.openModal = false"
    class="right-menu-modal"
  >
    <div class="modal-shipments-component" v-if="state.getOneShipments">
      <h3>
        Заказ {{ state.pretterNumberOrder }}
        <span class="warning-block">
          <YIcon name="alert-triangle" width="24" height="24" />
        </span>
      </h3>
      <div class="modal-shipments-component__info">
        <div class="modal-shipments-component__info__left">
          <ShipmentsHeader />

          <div class="modal-shipments-component__info__left__content">
            <div class="complectaion_block">
              <ShipmentComplect :shipment="state.getOneShipments" in-editor />
            </div>
            <div class="file_content">
              <h3>Медиа файлы</h3>
              <AttachFileComponent
                :model-value="state.getOneShipments.documents"
              />
            </div>
          </div>

          <ShComplit
            v-if="state.getOneShipments?.sh_complit_id"
            :sh_complit_id="state.getOneShipments?.sh_complit_id"
            :ship="state.getOneShipments"
          />
          <ModalDetal
            :key="state.detalModalKey"
            v-if="state.parametrs_detal"
            :id="state.parametrs_detal"
          />
          <ModalCbed
            :id="state.parametrs_cbed"
            :key="state.cbedModalKey"
            v-if="state.parametrs_cbed"
          />
          <ModalBaseFiles
            v-if="state.showModalFile"
            :key="state.fileModalKey"
            :fileArrModal="state.documentsData"
            @unmount="unmountFileModal"
          />
          <ModalShComlit
            v-if="state.showShipmentModal && state.getOneShipments"
            :key="state.shipmentKey"
            :selected_sh="state.selected_sh"
            @unmount="unmount_sh_complit_handle"
          />
          <ModalHistoryAction
            v-if="state.action_modal_key && state.getOneShipments?.number_order"
            :key="state.action_modal_key"
            :type="'shipment'"
            :object-id="state.getOneShipments?.id"
            :name="state.historyActionName"
          />
          <Loader v-if="state.loader" :description="'Загрузка Заказов'" />
        </div>

        <div class="modal-shipments-component__info__right">
          <div class="attachments-section">
            <div>
              <span class="title">Изделие:</span>
              <div class="custom-icon">КИ</div>
              <span class="link" @click="state.openModalProduct = true">{{
                state.getOneShipments.product?.name
              }}</span>
            </div>
            <div>
              <span class="title">Покупатель:</span>
              <span class="link" @click="state.openModalBuyer = true">{{
                state.getOneShipments.buyer?.name
              }}</span>
            </div>
            <div>
              <span class="title">Основание:</span>
              <span class="link" @click="handleOpenModalDocument">{{
                state.getOneShipments.base
              }}</span>
            </div>
          </div>
          <div class="description-section">
            <h3>Примечание</h3>
            <YTextarea
              readonly
              maxlength="250"
              v-model="state.getOneShipments.description"
            />
          </div>
          <YButton class="history-btn" type="outline" @click="historyAction()"
            >История изменений</YButton
          >
        </div>
      </div>

      <div id="tablebody">
        <div>
          <div
            v-if="
              state.childrens &&
              state.childrens.length &&
              state.getOneShipments?.id
            "
          >
            <h4>Позиции по Счету:</h4>
            <TableShipments
              v-if="state.childrens.length"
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
            <ComplectIzd
              v-if="state.print_click"
              :list_cbed_detal="state.list_cbed_detal"
            />
          </div>

          <div v-if="props.shipment_sclad" id="tablebody_select">
            <div v-if="state.selected_sh && state.selected_sh.length">
              <h4>Выбранные на отгрузку :</h4>
              <TableShipments
                :fixed_table="'fixed_table_10'"
                :shipmentsArr="state.selected_sh"
                :remove_show="true"
                :return_dbclick="true"
                @unmount_dbclick="unmount_dbclick"
                :select_sh="state.getOneShipments?.id"
                @unmount_sh_remove="unmount_sh_remove"
                :no_set="true"
                :is_search="false"
              />
            </div>
            <ComplectIzd
              v-if="state.print_click"
              :list_cbed_detal="state.list_cbed_detal"
            />
          </div>
        </div>
      </div>

      <div class="table_block" v-if="!props.shipment_sclad">
        <div>
          <h3>Комплектация изделия</h3>
          <table>
            <thead>
              <tr>
                <th>№</th>
                <th>Обозначение</th>
                <th>Наименование СБ или детали</th>
                <th>Кол-во</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(obj, inx) of state.list_cbed_detal"
                :key="obj"
                class="td-row"
                @click="
                  e => selectTr(inx, (e.target as HTMLElement).parentElement)
                "
              >
                <td class="center">{{ inx + 1 }}</td>
                <td>{{ obj.obj?.designation }}</td>
                <td @click="showInformIzdel(obj.obj?.id, obj?.type)">
                  {{ obj.obj?.name }}
                </td>
                <td class="center">
                  <input
                    type="text"
                    :value="obj.kol"
                    class="input_kol center"
                    disabled
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <ModalProduct
        v-if="state.openModalProduct"
        :id="state.getOneShipments.product?.id"
        @unmount="state.openModalProduct = false"
      />

      <ModalCompany
        v-if="state.openModalBuyer"
        :id="state.getOneShipments.buyer?.id"
        @close="state.openModalBuyer = false"
        view-only
      />

      <ModalOpenFile
        v-if="state.openModalBase"
        :parametrs="state.baseFile"
        @unmount="handleCloseModalDocument"
      />
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на номер заказа в левой колонке "Заказ покупателя на задач на отгрузку"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ShComplit from '@/components/IssueShipment/ShComplit';
import ComplectIzd from '@/components/IssueShipment/ComplectIzd';
import { differencesShipments, eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit';
import ShipmentsHeader from '@/components/IssueShipment/ShipmentsHeader';
import TableShipments from '@/components/IssueShipment/TableKomplect';

import { computed, onBeforeMount, onMounted, onUnmounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import { IModalShipmentsProps } from '@/components/IssueShipment/interfaces/interfaces';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ShipmentComplect from '@/components/IssueShipment/ShipmentComplect.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalShipmentsProps>(), {});

const emit = defineEmits(['unmount_sh_complit']);

const state = reactive({
  openModal: false,
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),

  select_tr_inx: null,
  tr: null,
  formData: new FormData(),
  baseFormData: new FormData(),
  itemFiles: null,

  openModalProduct: false,
  openModalBuyer: false,
  openModalBase: false,
  baseFile: null,

  detalModalKey: random(1, 999),
  parametrs_detal: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  historyActionName: computed(() => [
    {
      key: 'Номер заказа:',
      value: state.getOneShipments?.number_order
    }
  ]),
  documentsData: [],

  is_not_product: false,

  showShipmentModal: false,
  shipmentKey: random(1, 999),

  showModalFile: false,
  fileModalKey: random(1, 999),
  selectedBaseProvesses: false,

  loader: false,
  selected_sh: [],
  print_click: false,
  list_cbed_detal: [],
  childrens: [],
  buyer: null,
  action_modal_key: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  pretterNumberOrder: computed(() => {
    if (!state.getOneShipments || !state.getOneShipments?.number_order)
      return '';
    let str = state.getOneShipments.number_order.split('/');
    if (str.length == 2) str = str[0].concat([str[1].substring(2)]);
    else str = str[0];

    return str;
  })
});

onMounted(() => {
  state.openModal = true;
});

const unmount_dbclick = id => {
  childrenSord(id);
};

const unmount_sh = sh => {
  if (sh.status === 'Отгружено')
    return showMessage('', 'Задача уже отгружена!', 'w');
  for (const item of state.selected_sh) {
    if (item.id == sh.id) return showMessage('', 'Задача уже выбранная', 'w');
  }
  state.selected_sh.push(sh);
};

const unmount_sh_remove = sh => {
  state.selected_sh = state.selected_sh.filter(el => el.id != sh.id);
};

/**
 * @TODO не реализована функция.
 * @date 22.07.2024
 */
const unmountFileModal = data => {
  console.log(data);
};

const handleOpenModalDocument = () => {
  state.baseFile = state.getOneShipments.documents.find(
    sh => sh.name === state.getOneShipments.base
  );
  if (state.baseFile) {
    state.openModalBase = true;
  }
};

const handleCloseModalDocument = () => {
  state.baseFile = null;
  state.openModalBase = false;
};

const unmount_sh_complit_handle = async is_true => {
  state.loader = true;
  if (is_true) {
    for (const item of state.selected_sh) {
      item.status = 'Отгружено';
    }
  } else emit('unmount_sh_complit');
  state.loader = false;
};

const childrenSord = async id => {
  try {
    state.list_cbed_detal = [];

    const result = await shipmentsStore.fetchAllShipmentsById({
      id,
      light: true
    });

    if (!result) {
      state.openModal = false;
      return;
    }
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

const historyAction = () => {
  state.action_modal_key = random(1, 888);
};

const selectTr = (inx, e) => {
  if (state.select_tr_inx == inx && state.tr)
    return (state.select_tr_inx = null);

  state.tr = eSelectSpan(state.tr, e);
  state.select_tr_inx = inx;
};

const showInformIzdel = (id, type) => {
  if (type == 'cbed') {
    if (id) {
      state.parametrs_cbed = id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == 'detal') {
    if (id) {
      state.parametrs_detal = id;
      state.detalModalKey = random(1, 999);
    }
  }
};

onBeforeMount(async () => {
  state.loader = true;
  try {
    if (!props.id_shipments) {
      state.openModal = false;
      return;
    }
    await childrenSord(props.id_shipments);
  } catch (err) {
    console.error(err, 'shipments modal mounted');
  }

  state.loader = false;
});

onUnmounted(() => {
  state.openModal = false;
});
</script>

<style scoped>
.right-menu-modal {
  width: max-content;
}

.modal-shipments-component {
  padding: 30px;
  min-height: 100vh;
  width: 1728px;

  & h3 {
    margin: 0;
    font-weight: 700;
    font-size: 20px;
    line-height: 24.2px;

    & .warning-block {
      float: none;
      margin: 0;
    }
  }

  & .modal-shipments-component__info {
    display: flex;
    gap: 20px;
    margin-top: 15px;

    & .modal-shipments-component__info__left {
      width: 1124px;

      & .modal-shipments-component__info__left__content {
        display: flex;
        margin-top: 20px;
        gap: 20px;

        & .complectaion_block {
          width: 586px;
          padding: 15px;
          background-color: var(--blue15);
          border-radius: 10px;
        }

        & .file_content {
          width: 518px;
          padding: 15px;
          background-color: var(--blue15);
          border-radius: 10px;

          & .attach-file-component {
            --white: --blue15;
          }

          & h3 {
            margin: 0 0 10px;
            font-weight: 400;
            font-size: 18px;
            line-height: 21.78px;
            letter-spacing: 0;
          }
        }
      }
    }

    & .modal-shipments-component__info__right {
      width: 519px;

      & .attachments-section {
        padding: 20px;
        border-radius: 5px;
        background-color: var(--blue15);
        display: grid;
        gap: 20px;

        & > div {
          display: flex;
          gap: 10px;

          & .title {
            font-weight: 400;
            font-size: 16px;
            line-height: 19.36px;
          }

          & .custom-icon {
            font-weight: 700;
            font-size: 12px;
            line-height: 0;
            color: var(--grey6);
            background-color: var(--grey2);
            width: 24px;
            height: 22px;
            border-radius: 5px;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-shrink: 0;
            margin-left: -5px;
          }

          & .link {
            font-weight: 400;
            font-size: 14px;
            line-height: 16.94px;
            color: var(--blue1);
            cursor: pointer;
            text-decoration: underline;
          }
        }
      }

      & .description-section {
        margin-top: 20px;

        & h3 {
          font-weight: 400;
          font-size: 18px;
          line-height: 21.78px;
          margin-bottom: 10px;
        }
      }

      & .history-btn {
        margin-top: 20px;
        height: 40px;
      }
    }
  }

  :deep(.description-section .input-yui-kit) {
    --white: var(--blue15);
  }
}
</style>
