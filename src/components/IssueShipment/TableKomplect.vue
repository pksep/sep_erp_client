<template>
  <div class="table-scroll" :data-testid="props.dataTestid">
    <table id="tableshipments" data-testid="TableKomplect-Table">
      <thead data-testid="TableKomplect-Header">
        <tr
          :class="props.fixed_table"
          data-testid="TableKomplect-Header-TableRow"
        >
          <th
            v-if="props.cheked_show"
            id="check"
            data-testid="TableKomplect-Header-Check"
          >
            <unicon
              name="check"
              fill="royalblue"
              data-testid="TableKomplect-Header-CheckIcon"
            />
          </th>
          <th
            v-if="props.remove_show"
            id="check"
            data-testid="TableKomplect-Header-Remove"
          >
            <unicon
              name="glass-tea"
              fill="#ee0942d0"
              width="20"
              data-testid="TableKomplect-Header-RemoveIcon"
            />
          </th>
          <th data-testid="TableKomplect-Header-Number">№</th>
          <th data-testid="TableKomplect-Header-Order">Заказ</th>
          <th class="fix_size" data-testid="TableKomplect-Header-Article">
            Артикул изделия
          </th>
          <th class="fix_size" data-testid="TableKomplect-Header-Name">
            Наименование изделия
          </th>
          <th
            class="fix_size"
            id="complect"
            data-testid="TableKomplect-Header-Complect"
          >
            Комплектация/особенности заказа
          </th>
          <th data-testid="TableKomplect-Header-Quantity">Кол-во, шт.</th>
          <th data-testid="TableKomplect-Header-Days">Кол-во, дней</th>
          <th data-testid="TableKomplect-Header-DaysLeft">Осталось дней</th>
          <th class="fix_size" data-testid="TableKomplect-Header-Base">
            Основание
          </th>
          <th class="fix_size" data-testid="TableKomplect-Header-Buyer">
            Покупатель
          </th>
          <th
            class="fix_size"
            data-testid="TableKomplect-Header-CompletionLevel"
          >
            Ур. комплектации
          </th>
          <th
            class="fix_size"
            data-testid="TableKomplect-Header-ReadinessPercentage"
          >
            Готовность к отгрузке в %
          </th>
          <th data-testid="TableKomplect-Header-Status">Статус</th>
          <th data-testid="TableKomplect-Header-UrgencyDate">
            Дата по срочности
          </th>
          <th data-testid="TableKomplect-Header-PlannedShipmentDate">
            Дата план. отгрузки
          </th>
          <th data-testid="TableKomplect-Header-ActualShipmentDate">
            Дата Факт. отгрузки
          </th>
          <th data-testid="TableKomplect-Header-HoursRequired">
            Н/Ч требуется
          </th>
          <th data-testid="TableKomplect-Header-HoursCompleted">
            Н/Ч выполнено
          </th>
          <th data-testid="TableKomplect-Header-HoursLeft">Н/Ч осталось</th>
          <th
            class="fix_size"
            id="description"
            data-testid="TableKomplect-Header-Note"
          >
            Примечание
          </th>
        </tr>
        <tr v-if="props.is_search" data-testid="TableKomplect-Header-SearchRow">
          <th colspan="4" data-testid="TableKomplect-TableRow-SearchHeader">
            <Search
              :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
              @unmount="keySearch"
              data-testid="TableKomplect-TableRow-SearchInput"
            />
          </th>
          <th data-testid="TableKomplect-TableRow-Empty" colspan="15"></th>
        </tr>
      </thead>
      <tbody data-testid="TableKomplect-Tbody">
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
          :data-testid="`TableKomplect-TableRow${shipments.id}`"
        >
          <td
            v-if="props.cheked_show"
            id="check"
            :data-testid="`TableKomplect-Cell-Check${shipments.id}`"
          >
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
              :data-testid="`TableKomplect-Cell-CheckParent${shipments.id}`"
            >
              <p
                class="checkbox_block"
                :data-testid="`TableKomplect-Cell-CheckParagraph${shipments.id}`"
                @click="responseShipments(shipments)"
              ></p>
            </div>
          </td>
          <td
            v-if="props.remove_show"
            id="check"
            :data-testid="`TableKomplect-Cell-Remove${shipments.id}`"
          >
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
              :data-testid="`TableKomplect-Cell-RemoveParent${shipments.id}`"
            >
              <p
                class="checkbox_block_del"
                @click="removeShipments(shipments)"
                :data-testid="`TableKomplect-Cell-RemoveParagraph${shipments.id}`"
              ></p>
            </div>
          </td>
          <td
            class="center"
            :data-testid="`TableKomplect-Cell-Number${shipments.id}`"
          >
            {{ returnOffsetInx(inx) }}
          </td>
          <td :data-testid="`TableKomplect-Cell-Order${shipments.id}`">
            {{ shipmentsNullOneHandle(shipments.number_order) }}
          </td>

          <!-- Заказ -->
          <td :data-testid="`TableKomplect-Cell-Articl${shipments.id}`">
            {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
          </td>
          <!-- Артикул Изделия -->
          <td :data-testid="`TableKomplect-Cell-Name${shipments.id}`">
            {{ shipments.product ? shipments.product.name : 'Нет Изделия' }}
            <AlertTriangle
              v-if="shipments.product?.product?.attention"
              :text="shipments.product?.product?.description"
            />
            <DiscontinuedIcon v-if="shipments.product.discontinued" />
          </td>
          <!-- Наименование Изделия -->
          <td
            class="center"
            @click="openComplectation(shipments)"
            id="complect"
            :data-testid="`TableKomplect-Cell-Complectation${shipments.id}`"
          >
            <img
              src="@/assets/img/link.jpg"
              class="link_img"
              atl="Показать"
              :data-testid="`TableKomplect-Cell-ComplectationImage${shipments.id}`"
              v-if="
                getList({
                  quantity: shipments.kol,
                  listCbed: shipments.product?.listCbed,
                  listDetal: shipments.product?.listDetal
                }).length
              "
            />
            <p
              v-else
              :data-testid="`TableKomplect-Cell-NotComplectationParagraph${shipments.id}`"
            >
              Нет комплектации
            </p>
          </td>
          <!-- Комплектация -->
          <td
            :data-testid="`TableKomplect-Cell-Complectation${shipments.id}`"
            class="center"
          >
            {{ shipments.kol }}
          </td>
          <!-- Количество -->
          <td
            class="center"
            :data-testid="`TableKomplect-Cell-Count${shipments.id}`"
          >
            {{
              dateDifferenceHandle(
                shipments.date_order,
                shipments.date_shipments
              )
            }}
          </td>
          <!-- Кол-во Дней -->
          <td
            :data-testid="`TableKomplect-Cell-Difference${shipments.id}`"
            :class="{
              center: true,
              color_red: daysToGo(shipments.date_shipments) < 0
            }"
          >
            {{ daysToGo(shipments.date_shipments) }}
          </td>
          <!-- Осталось дней -->
          <td
            style="width: 50px; word-break: break-all"
            class="center active"
            @click="openDocuments(shipments)"
            :data-testid="`TableKomplect-Cell-Base${shipments.id}`"
          >
            {{ shipments.base }}
          </td>
          <!-- Основание/Счет -->
          <td
            class="center"
            :data-testid="`TableKomplect-Cell-BuyerName${shipments.id}`"
          >
            {{ shipments.buyer ? shipments.buyer?.name : 'нет' }}
          </td>
          <!-- Покупатель -->
          <th
            :class="`center ${Number(shipments?.lvl_complectation) < 100 ? 'work_operation' : 'success_operation'}`"
            :data-testid="`TableKomplect-Cell-LvlComplectation${shipments.id}`"
          >
            {{ shipments?.lvl_complectation + '%' }}
          </th>
          <!-- Ур. комплектации -->
          <td
            class="center"
            :data-testid="`TableKomplect-Cell-OrderComplete${shipments.id}`"
          >
            0
          </td>
          <!-- Готовность к отгрузки в % -->
          <td
            v-if="shipments.status == state.enumShipments[0]"
            class="work_operation center"
            :data-testid="`TableKomplect-Cell-Status0${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[1]"
            class="delete_operation center"
            :data-testid="`TableKomplect-Cell-Status1${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[2]"
            class="success_operation center"
            :data-testid="`TableKomplect-Cell-Status2${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[3]"
            class="delete_operation center"
            :data-testid="`TableKomplect-Cell-Status3${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <!-- Статус -->
          <td
            :data-testid="`TableKomplect-Cell-DateByUrgency${shipments.id}`"
            class="center"
          >
            {{ dateToFormat(shipments.date_by_urgency) }}
          </td>
          <td
            class="center"
            :data-testid="`TableKomplect-Cell-DateShipments${shipments.id}`"
          >
            {{ dateToFormat(shipments.date_shipments) }}
          </td>
          <!-- Дата отгрузки -->
          <td
            class="center"
            :data-testid="`TableKomplect-Cell-DateOrder${shipments.id}`"
          >
            {{
              shipments?.sh_complit?.date_shipments_fakt
                ? dateToFormat(shipments?.sh_complit?.date_shipments_fakt)
                : '-'
            }}
          </td>
          <!-- Дата ФАКТ отгрузки -->
          <td :data-testid="`TableKomplect-Cell-Empty${shipments.id}`"></td>
          <td :data-testid="`TableKomplect-Cell-Empty1${shipments.id}`"></td>
          <td :data-testid="`TableKomplect-Cell-Empty2${shipments.id}`"></td>
          <td
            class="center fix_size attemtion_spetification_td"
            v-if="!state.description_show"
            id="description"
            :data-testid="`TableKomplect-Cell-DescriptionShow${shipments.id}`"
          >
            <p
              class="attemtion_spetification"
              v-if="shipments.CHANGE_SPETIFICATION"
              :data-testid="`TableKomplect-Cell-DescriptionShowParagraph${shipments.id}`"
            >
              <span
                class="exclamation_item"
                :data-testid="`TableKomplect-Cell-ExclamationItem${shipments.id}`"
                >!</span
              >
              Комплектация изделия изменена
            </p>
            <img
              src="@/assets/img/link.jpg"
              @click="openDescription(shipments.description)"
              class="link_img"
              :data-testid="`TableKomplect-Cell-ExclamationImage${shipments.id}`"
              atl="Показать"
            />
          </td>
          <td
            v-else
            :data-testid="`TableKomplect-Cell-Description${shipments.id}`"
            id="description"
          >
            {{ shipments.description }}
          </td>
        </tr>
      </tbody>
    </table>
    <ModalDescription
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      :data-testid="`TableKomplect-ModalDescription`"
      @unmount-close="state.showDescriptionModal = false"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`TableKomplect-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalKomplect
      :open="state.showComplectModal"
      @close="state.showComplectModal = false"
      :shipment-id="state.selectShipments?.id"
      :data-testid="`TableKomplect-ModalKomplect${state.selectShipments?.id}`"
    />
    <ModalShipments
      v-if="state.selectShipments?.id"
      :open="state.showModalShipments"
      :id-shipments="state.selectShipments.id"
      :data-testid="`TableKomplect-ModalShipments${state.selectShipments.id}`"
      @unmount-close="unmountShipmentModalClose"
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
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import { useShipmentStore } from '@/stores/shipments';
import { ITableKomplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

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
  showComplectModal: false,

  showDescriptionModal: false,
  description: '',

  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  keyModalShipments: random(1, 999),
  showModalShipments: false,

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

const returnOffsetInx = (inx): number => {
  return inx + (props.pagination_offset * 25 + 1);
};

const keySearch = (str): void => {
  emit('unmount_search', String(str));
};

const shipmentsNullOneHandle = (sh): any => {
  return shipmentsNullOne(sh);
};

const daysToGo = (isoDateString: string): number => {
  const different = dateDifferenceHandle(
    new Date().toISOString(),
    isoDateString
  );
  return different;
};

const openShipmentsModal = (sh): void => {
  if (props.return_dbclick) return emit('unmount_dbclick', sh.id);
  state.selectShipments = sh;

  state.keyModalShipments = random(1, 999);
  state.showModalShipments = true;
};

const unmountShipmentModalClose = (): void => {
  state.showModalShipments = false;
};

const responseShipments = (sh): void => {
  emit('unmount_sh', sh);
};

const removeShipments = (sh): void => {
  emit('unmount_sh_remove', sh);
};

const setShipments = (shipments, e): void => {
  if (props.no_set) return;

  if (state.selectShipments && state.selectShipments.id == shipments.id)
    state.selectShipments = null;
  state.tr = eSelectSpan(state.tr, e);

  shipmentsStore.setOneShipment(shipments);
  state.selectShipments = shipments;
  emit('unmount', state.selectShipments);
};

const openDescription = (description: string): void => {
  state.showDescriptionModal = true;
  state.description = description;
};

const dateDifferenceHandle = (date1, date2): number => {
  return dateDifference(date1, date2);
};

const getList = (data: {
  listDetal: SPETIFICATION_FOR_OBJECT[];
  listCbed: SPETIFICATION_FOR_OBJECT[];
  quantity: number;
}): ReturnType<typeof organiseListToFormat> => {
  return organiseListToFormat(data);
};

const openComplectation = (shipments): void => {
  if (
    !organiseListToFormat({
      quantity: shipments.kol,
      listCbed: shipments.product?.listCbed,
      listDetal: shipments.product?.listDetal
    })
  )
    return;

  state.showComplectModal = true;
  state.selectShipments = shipments;
};

const openDocuments = async (shipments): Promise<void> => {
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
