<template>
  <div class="table-scroll">
    <table id="tableshipments">
      <thead>
        <tr :class="props.fixed_table">
          <th v-if="props.cheked_show" id="check">
            <unicon name="check" fill="royalblue" />
          </th>
          <th v-if="props.remove_show" id="check">
            <unicon name="glass-tea" fill="#ee0942d0" width="20" />
          </th>
          <th>№</th>
          <th>Заказ</th>
          <th class="fix_size">Артикул изделия</th>
          <th class="fix_size">Наименование изделия</th>
          <th class="fix_size" id="complect">
            Комплектация/особенности заказа
          </th>
          <th>Кол-во, шт.</th>
          <th>Кол-во, дней</th>
          <th>Осталось дней</th>
          <th class="fix_size">Основание</th>
          <th class="fix_size">Покупатель</th>
          <th class="fix_size">Ур. комплектации</th>
          <th class="fix_size">Готовность к отгрузке в %</th>
          <th>Статус</th>
          <th>Дата по срочности</th>
          <th>Дата план. отгрузки</th>
          <th>Дата Факт. отгрузки</th>
          <th>Н/Ч требуется</th>
          <th>Н/Ч выполнено</th>
          <th>Н/Ч осталось</th>
          <th class="fix_size" id="description">Примечание</th>
        </tr>
        <tr v-if="props.is_search">
          <th colspan="4">
            <Search
              :placeholder="'Поиск по Номеру заказа, артиклу или наименованию'"
              @unmount="keySearch"
            />
          </th>
          <th colspan="15"></th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(shipments, inx) of props.shipmentsArr"
          :key="shipments?.id"
          :class="
            'td-row ' + (shipments.id == props.select_sh ? 'td-row-all' : '')
          "
          @click="
            e =>
              setShipments(shipments, (e.target as HTMLElement).parentElement)
          "
          @dblclick="openShipmentsModal(shipments)"
        >
          <td v-if="props.cheked_show" id="check">
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p
                class="checkbox_block"
                @click="responseShipments(shipments)"
              ></p>
            </div>
          </td>
          <td v-if="props.remove_show" id="check">
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p
                class="checkbox_block_del"
                @click="removeShipments(shipments)"
              ></p>
            </div>
          </td>
          <td class="center">
            {{ returnOffsetInx(inx) }}
          </td>
          <td>{{ shipmentsNullOneHandle(shipments.number_order) }}</td>
          <!-- Заказ -->
          <td>
            {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
          </td>
          <!-- Артикул Изделия -->
          <td>
            {{ shipments.product ? shipments.product.name : 'Нет Изделия' }}
          </td>
          <!-- Наименование Изделия -->
          <td
            class="center"
            @click="openComplectation(shipments)"
            id="complect"
          >
            <img
              src="@/assets/img/link.jpg"
              class="link_img"
              atl="Показать"
              v-if="
                getList({
                  kol: shipments.kol,
                  listCbed: shipments.product?.listCbed,
                  listDetal: shipments.product?.listDetal
                }).length
              "
            />
            <p v-else>Нет комплектации</p>
          </td>
          <!-- Комплектация -->
          <td class="center">{{ shipments.kol }}</td>
          <!-- Количество -->
          <td class="center">
            {{
              dateDifferenceHandle(
                shipments.date_order,
                shipments.date_shipments
              )
            }}
          </td>
          <!-- Кол-во Дней -->
          <td class="center">{{ shipments.difference }}</td>
          <!-- Осталось дней -->
          <td
            style="width: 50px; word-break: break-all"
            class="center active"
            @click="openDocuments(shipments)"
          >
            {{ shipments.base }}
          </td>
          <!-- Основание/Счет -->
          <td class="center">
            {{ shipments.buyer ? shipments.buyer?.name : 'нет' }}
          </td>
          <!-- Покупатель -->
          <th
            :class="`center ${Number(shipments?.lvl_complectation) < 100 ? 'work_operation' : 'success_operation'}`"
          >
            {{ shipments?.lvl_complectation + '%' }}
          </th>
          <!-- Ур. комплектации -->
          <td class="center">0</td>
          <!-- Готовность к отгрузки в % -->
          <td
            v-if="shipments.status == state.enumShipments[0]"
            class="work_operation center"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[1]"
            class="delete_operation center"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[2]"
            class="success_operation center"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[3]"
            class="delete_operation center"
          >
            {{ shipments.status }}
          </td>
          <!-- Статус -->
          <td class="center">{{ dateToFormat(shipments.date_by_urgency) }}</td>
          <td class="center">{{ dateToFormat(shipments.date_shipments) }}</td>
          <!-- Дата отгрузки -->
          <td class="center">
            {{
              shipments?.sh_complit?.date_shipments_fakt
                ? dateToFormat(shipments?.sh_complit?.date_shipments_fakt)
                : '-'
            }}
          </td>
          <!-- Дата ФАКТ отгрузки -->
          <td></td>
          <td></td>
          <td></td>
          <td
            class="center fix_size attemtion_spetification_td"
            v-if="!state.description_show"
            id="description"
          >
            <p
              class="attemtion_spetification"
              v-if="shipments.CHANGE_SPETIFICATION"
            >
              <span class="exclamation_item">!</span> Комплектация изделия
              изменена
            </p>
            <img
              src="@/assets/img/link.jpg"
              @click="openDescription(shipments.description)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td v-else id="description">{{ shipments.description }}</td>
        </tr>
      </tbody>
    </table>
    <ModalDescription
      v-if="state.showDescriptionModal"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalKomplect
      v-if="state.selectShipments?.id"
      :key="state.komplect_generate_key"
      :shipment-id="state.selectShipments?.id"
      :shipments="state.selectShipments"
    />
    <ModalShipments
      v-if="state.show_modal_shipments && state.selectShipments.id"
      :key="state.key_modal_shipments"
      :id_shipments="state.selectShipments.id"
    />
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  eSelectSpan,
  dateDifference,
  shipmentsNullOne,
  dateToFormat,
  organiseListToFormat,
  SPETIFICATION_FOR_OBJECT
} from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { reactive, computed, watch } from 'vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect';
import { useShipmentStore } from '@/stores/shipments';
import { ITableKomplectProps } from '@/components/IssueShipment/interfaces/interfaces';

const shipmentsStore = useShipmentStore();

const emit = defineEmits([
  'unmount',
  'unmount_dbclick',
  'unmount_sh',
  'unmount_sh_remove',
  'unmount_search'
]);

const props = withDefaults(defineProps<ITableKomplectProps>(), {
  fixed_table: 'fixed_table_85',
  is_print: false,
  pagination_offset: 0
});

const state = reactive({
  selectShipments: null,
  tr: null,
  description_show: false,

  komplect_generate_key: random(1, 999),

  showDescriptionModal: false,
  descriptionKey: random(1, 999),
  description: '',

  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  key_modal_shipments: random(1, 999),
  show_modal_shipments: false,

  enumShipments: ['Заказано', 'Удалено', 'Отгружено', 'Просрочено'],
  getShipments: computed(() => shipmentsStore.getShipments)
});

watch(
  () => props.is_print,
  val => {
    if (!val) return false;
    state.description_show = true;

    setTimeout(() => {
      print({
        printable: 'tableshipments',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Задачи на отгрузку',
        ignoreElements: ['complect', 'check'],
        font_size: '10pt'
      });
      state.description_show = false;
    });
  }
);

const returnOffsetInx = inx => {
  return inx + (props.pagination_offset * 25 + 1);
};

const keySearch = str => {
  emit('unmount_search', String(str));
};

const shipmentsNullOneHandle = sh => {
  return shipmentsNullOne(sh);
};

const openShipmentsModal = sh => {
  if (props.return_dbclick) return emit('unmount_dbclick', sh.id);
  state.selectShipments = sh;

  state.key_modal_shipments = random(1, 999);
  state.show_modal_shipments = true;
};

const responseShipments = sh => {
  emit('unmount_sh', sh);
};

const removeShipments = sh => {
  emit('unmount_sh_remove', sh);
};

const setShipments = (shipments, e) => {
  if (props.no_set) return false;

  if (state.selectShipments && state.selectShipments.id == shipments.id)
    state.selectShipments = null;
  state.tr = eSelectSpan(state.tr, e);

  shipmentsStore.setOneShipment(shipments);
  state.selectShipments = shipments;
  emit('unmount', state.selectShipments);
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const dateDifferenceHandle = (date1, date2) => {
  return dateDifference(date1, date2);
};

const getList = (data: {
  listDetal: SPETIFICATION_FOR_OBJECT[];
  listCbed: SPETIFICATION_FOR_OBJECT[];
  kol: number;
}) => {
  return organiseListToFormat(data);
};

const openComplectation = shipments => {
  if (
    !organiseListToFormat({
      kol: shipments.kol,
      listCbed: shipments.product?.listCbed,
      listDetal: shipments.product?.listDetal
    })
  )
    return false;

  state.komplect_generate_key = random(1, 999);
  state.selectShipments = shipments;
};

const openDocuments = async shipments => {
  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.keyWhenModalGenerateFileOpen = random(1, 999);
        state.itemFiles = [doc];
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};
</script>

<style scoped>
.attemtion_spetification_td {
  position: relative;
}
.attemtion_spetification {
  position: absolute;
  top: -1px;
  right: 10px;
  width: 250px;
  font-size: 12px;
  font-weight: bold;
  background: white;
  border-radius: 10px;
  color: red;
}
.osob {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
}
.osob * {
  margin: 0px;
}
.fix_size {
  width: 100px;
  word-break: break-all;
}

table th {
  word-break: break-word;
}
</style>
