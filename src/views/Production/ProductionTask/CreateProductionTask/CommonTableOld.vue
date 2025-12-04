<template>
  <div
    ref="rootElement"
    class="table-container"
    data-testid="CommonTable-Container"
  >
    <table data-testid="CommonTable-Table">
      <thead class="fixed_table">
        <tr data-testid="CommonTable-Header-TitleRow">
          <th
            data-testid="CommonTable-Header-Title"
            :colspan="props.typeWorking === StockOrderType.metall ? 14 : 15"
          >
            {{
              props.typeWorking === StockOrderType.metall
                ? 'Металлообработка'
                : 'Сборка'
            }}
          </th>
        </tr>
        <tr data-testid="CommonTable-Header-Columns">
          <th
            v-if="props.delitePosition"
            data-testid="CommonTable-Header-Delete"
            style="cursor: pointer"
            @click="selectAllItem"
          >
            <unicon fill="#ee0942d0" name="glass-tea" width="20" />
          </th>
          <th
            v-else
            data-testid="CommonTable-Header-Select"
            style="cursor: pointer"
            @click="selectAllItem"
          >
            <unicon fill="royalblue" name="check" />
          </th>
          <th data-testid="CommonTable-Header-Number">№</th>
          <th data-testid="CommonTable-Header-Image">Изображение</th>
          <th
            v-if="props.typeWorking === StockOrderType.ass"
            data-testid="CommonTable-Header-Product"
          >
            Изделие/Сборка
          </th>
          <th data-testid="CommonTable-Header-Article">Артикул/Обозначение</th>
          <th data-testid="CommonTable-Header-Name">Наименование</th>
          <th data-testid="CommonTable-Header-OrderNumber">
            № Заказа покупателя
          </th>
          <th data-testid="CommonTable-Header-Orders">Заказы</th>
          <th data-testid="CommonTable-Header-UrgencyDate">
            Дата по срочности
          </th>
          <th data-testid="CommonTable-Header-PlannedShipmentDate">
            Дата планируемой отгрузки
          </th>
          <th data-testid="CommonTable-Header-Ordered">Заказано</th>
          <th data-testid="CommonTable-Header-PlannedByPZ">
            Запланировано по ПЗ
          </th>
          <th data-testid="CommonTable-Header-AvailableForPZ">
            Доступно к планированию по ПЗ
          </th>
          <th data-testid="CommonTable-Header-Operations">Операции</th>
          <th data-testid="CommonTable-Header-Readiness">Готовность</th>
          <th data-testid="CommonTable-Header-Deficit">Дефицит</th>
          <th data-testid="CommonTable-Header-ProductionTime">
            Время изготовления 1шт
          </th>
          <th data-testid="CommonTable-Header-MyQuantity">Свое кол-во</th>
          <th data-testid="CommonTable-Header-MyProductionTime">
            Время изготовления СВОЕГО КОЛ-ВО
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(item, inx) of state.items"
          :key="item.id"
          class="td-row"
          :data-testid="`CommonTable-Row${item.id}`"
          :draggable="props.changePrioryIdx ? true : false"
          @dragstart="e => dragstartPriory(e)"
          @dragleave="e => dragleavePriory(e, inx)"
        >
          <td class="center" data-testid="CommonTable-Row-Select">
            <div
              class="center_block checkbox_parent"
              data-testid="CommonTable-Row-Select-Container"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p
                data-testid="CommonTable-Row-Select-Checkbox"
                :class="{
                  checkbox_block: true,
                  checkbox_block_del: props.delitePosition
                }"
                @click="e => toggleEntity(item)"
              ></p>
            </div>
          </td>
          <td class="center" data-testid="CommonTable-Row-Number">
            {{ inx + 1 }}
          </td>
          <td class="center" data-testid="CommonTable-Row-Image">
            <AvaTable :document-path="item?.entity?.ava_path" />
          </td>
          <!-- Изображение -->
          <td
            v-if="props.typeWorking === StockOrderType.ass"
            class="center"
            data-testid="CommonTable-Row-Path"
          >
            {{ item.type_izd === IzdType.cbed ? 'Сб.' : 'Изд.' }}
          </td>
          <!-- Изделие/Сборка -->
          <td
            class="center"
            @dblclick="openInformationModal(item)"
            data-testid="CommonTable-Row-Article"
          >
            {{
              item.type_izd === IzdType.product
                ? item.entity?.articl
                : item.entity?.designation
            }}
          </td>
          <!-- Артикул/Обозначение -->
          <td
            class="center"
            @dblclick="openInformationModal(item)"
            data-testid="CommonTable-Row-Name"
          >
            {{ item.entity?.name
            }}<AlertTriangle
              v-if="item.entity?.attention"
              :text="item.entity?.description"
            />
            <DiscontinuedIcon v-if="item.entity?.discontinued" />
          </td>
          <!-- Наименование -->
          <td class="center" data-testid="CommonTable-Row-UrgencyDate">
            {{ item?.shipment?.number_order || '-' }}
          </td>
          <!-- № Заказа покупателя -->
          <td class="center" data-testid="CommonTable-Row-Shipments">
            <img
              atl="Показать"
              class="link_img"
              src="@/assets/img/link.jpg"
              @click="openShipments(item)"
            />
          </td>
          <!--Заказы-->
          <td class="center">
            {{ dateToFormat(item?.shipment?.date_by_urgency) }}
          </td>
          <!-- Дата по срочности -->
          <td class="center" data-testid="CommonTable-Row-PlannedShipmentDate">
            {{
              item?.shipment ? dateToFormat(item?.shipment.date_shipments) : '-'
            }}
          </td>
          <!-- Дата планируемой отгрузки -->

          <td class="center" data-testid="CommonTable-Row-Ordered">
            {{ moreMinNull(item.kolvo_shipments - item.kolvo_create) }}
          </td>
          <!-- Заказано -->
          <td class="center" data-testid="CommonTable-Row-PlannedByPZ">
            <span class="href">{{ item.countByProductionTask }}</span>
          </td>
          <!-- Запланировано по ПЗ -->
          <td class="center" data-testid="CommonTable-Row-AvailableForPZ">
            {{ item.maxAvailable || 0 }}
          </td>
          <!-- Доступно к планированию по ПЗ -->
          <td id="th10" class="center" data-testid="CommonTable-Row-Operations">
            <p data-testid="CommonTable-Row-Operations-Count">
              {{ showOperationLength(item.entity) }}
            </p>
            <img
              atl="Показать"
              class="link_img"
              data-testid="CommonTable-Row-Operations-Link"
              src="@/assets/img/link.jpg"
              @click="openOperationPath(item)"
            />
          </td>
          <!-- Операции -->
          <td class="center" data-testid="CommonTable-Row-Readiness">
            {{ item.precentCreated }}%
          </td>
          <!-- Готовность -->
          <td class="center" data-testid="CommonTable-Row-Deficit">
            {{ item.entity?.deficit }}
          </td>
          <!-- Дефицит-->
          <td class="center" data-testid="CommonTable-Row-ProductionTime">
            {{ item.operationExecutionTime }}
          </td>
          <!-- Время изготовления 1шт -->
          <td
            class="center"
            contenteditable="true"
            @input="e => changeMyQuntity(item, e.target)"
            data-testid="CommonTable-Row-MyQuantity"
          >
            {{ item.myQuantity }}
          </td>
          <!-- Свое кол-во -->
          <td class="center" data-testid="CommonTable-Row-MyProductionTime">
            {{ item.operationExecutionTime * item.myQuantity }}
          </td>
          <!-- Время изготовления СВОЕГО КОЛ-ВО -->
        </tr>
      </tbody>
    </table>
  </div>
  <ModalOperationPathMetaloworking
    v-if="state.metalloworkingId"
    :key="state.operationMetalloworkingKey"
    :data-testid="`CommonTable-ModalOperationPathMetaloworking${state.metalloworkingId}`"
    :metaloworking-id="state.metalloworkingId"
  />
  <ModalOperationPath
    :assemble-id="state.assemblyId"
    :data-testid="`CommonTable-ModalOperationPath${state.assemblyId}`"
    :open="state.isShowAssembleOpearationModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalCbed
    v-if="state.randomKeyCbedModal"
    :id="state.selectEntityId"
    :key="state.randomKeyCbedModal"
    :data-testid="`CommonTable-ModalCbed${state.selectEntityId}`"
  />
  <ModalProduct
    v-if="state.randomKeyProductModal"
    :id="state.selectEntityId"
    :key="state.randomKeyProductModal"
    :data-testid="`CommonTable-ModalProduct${state.selectEntityId}`"
  />
  <ModalDetal
    v-if="state.randomKeyDetalModal"
    :id="state.selectEntityId"
    :key="state.randomKeyDetalModal"
    :data-testid="`CommonTable-ModalDetal${state.selectEntityId}`"
  />
  <ModalShipmentsToIzed
    v-if="state.shipmentKey"
    :id="state.idForSchipment"
    :key="state.shipmentKey"
    :data-testid="`CommonTable-ModalShipmentsToIzed${state.idForSchipment}`"
    :type="state.typeForShipment"
  />
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid';
import { reactive, computed, ref } from 'vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { useUsersStore } from '@/stores/users';
import { ICommonTableProps } from './interfaces/common-table';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { IzdType, moreMinusNum, StockOrderType } from '@pksep/zod-shared';
import { movingPositionsInArray, dateToFormat } from '@pksep/zod-shared';
import AvaTable from '@/UI/AvaTable';
import { random } from 'lodash';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import { EntityTypes } from '@pksep/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const usersStore = useUsersStore();

const props = defineProps<ICommonTableProps>();

const emits = defineEmits(['unmountAddPosition', 'unmountChangePosition']);

const state = reactive({
  items: props.items,

  metalloworkingId: null,
  operationMetalloworkingKey: null,
  assemblyId: null,
  isShowAssembleOpearationModal: null,

  watchUsersPosition: computed(() =>
    usersStore.getUsers.map(user => {
      return {
        ...user,
        positions: []
      };
    })
  ),

  selectEntityId: null,
  randomKeyDetalModal: null,
  randomKeyCbedModal: null,
  randomKeyProductModal: null,

  screenY: 0,

  shipmentKey: null,
  typeForShipment: null,
  idForSchipment: null
});

const rootElement = ref(null);

const unmountCloseModal = (): void => {
  state.isShowAssembleOpearationModal = false;
};

const showOperationLength = (entity): void =>
  entity?.techProcesses?.operations?.length || 0;

const openOperationPath = (item): void => {
  if (!item.entity?.techProcesses.operations)
    return showMessage('', 'Нет Технологического процесса!', 'w');

  if (item.detal_id) {
    state.metalloworkingId = item.id;
    state.operationMetalloworkingKey = uuidv4();
  } else {
    state.assemblyId = item.id;
    state.isShowAssembleOpearationModal = uuidv4();
  }
};

const changeMyQuntity = (item, element): void => {
  const keyQuntity = Number(element.innerText);
  if (
    Number.isInteger(keyQuntity) &&
    keyQuntity >= 1 &&
    keyQuntity <= item.maxAvailable
  ) {
    item.myQuantity = keyQuntity;
    element.innerText = keyQuntity;
  } else {
    showMessage(
      '',
      `Количество ПЗ для этой сущности не может превышать количество заказов склада.`,
      'w'
    );
    element.innerText = item.myQuantity;
  }
};

const toggleEntity = (item: any): void => {
  if (item.myQuantity < 1 && !props.delitePosition) {
    return showMessage('', 'Вы не можете ставить значение меньше единицы', 'w');
  }

  const findIndex = state.items.findIndex(el => el.id === item.id);
  if (findIndex !== -1) {
    state.items.splice(findIndex, 1);
  }

  emitSelectPosition(item);
};

const selectAllItem = (): void => {
  if (state.items.length > 100)
    return showMessage(
      '',
      'Позиций слишком много, нельзя выбрать более 100 позиций сразу',
      'w'
    );

  const safeItems = [];
  for (const item of state.items) {
    if (item.myQuantity < 1 && !props.delitePosition) {
      safeItems.push(item);
      continue;
    }

    emitSelectPosition(item);
  }
  if (safeItems.length) {
    showMessage(
      '',
      'Некоторые позиции нельзя выбрать. Они запланированы в других ПЗ',
      'w'
    );
  }
  state.items = safeItems;
};

const emitSelectPosition = (item): void => {
  emits('unmountAddPosition', {
    item: item,
    typeWorking: props.typeWorking
  });
};

const openInformationModal = (item): void => {
  const { entity } = item;
  if (!entity) return showMessage('', 'Произошла ошибка при открытии', 'w');

  state.selectEntityId = entity.id;

  if (item?.type_izd) {
    if (item.type_izd === IzdType.cbed) state.randomKeyCbedModal = uuidv4();
    if (item.type_izd === IzdType.product)
      state.randomKeyProductModal = uuidv4();
    return;
  }

  state.randomKeyDetalModal = uuidv4();
};

const dragstartPriory = event =>
  event.screenY && (state.screenY = event.screenY);

const dragleavePriory = (event, inx: number): void => {
  const movingData = {
    items: state.items,
    inx,
    positionTo: event.positionTo
  };
  if (state.screenY && event.screenY) {
    if (state.screenY > event.screenY) {
      movingData.positionTo = 'top';
      state.items = movingPositionsInArray(movingData);
    }
    if (state.screenY < event.screenY) {
      movingData.positionTo = 'bottom';
      state.items = movingPositionsInArray(movingData);
    }
  }

  state.screenY = 0;
};

const moreMinNull = (num: number): number => moreMinusNum(num);

const openShipments = (productionOperation): void => {
  state.typeForShipment = productionOperation.cbed_id
    ? IzdType.cbed
    : productionOperation.product_id
      ? EntityTypes.product
      : productionOperation.detal_id
        ? EntityTypes.detal
        : null;

  state.shipmentKey = random(1, 999);
  state.idForSchipment = productionOperation.entity.id;
};
</script>

<style scoped>
.btn-small {
  margin-left: 5px;
}
.footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.footer > div {
  display: flex;
  align-items: center;
}

.table-container {
  position: relative;
  max-height: 700px;
  overflow-y: auto;
  display: flex;
}

.table-container table {
  width: 100%;
  border-collapse: collapse;
}

.table-container .footer {
  position: sticky;
  bottom: 0;
  background: white;
  border-top: 1px solid #e4e4e4ce;
  padding: 10px;
  box-shadow: 0 -2px 5px rgba(0, 0, 0, 0.1);
}
.user-td {
  width: 400px;
}
.btn {
  padding: 0;
  margin: 0;
  margin-left: 5px;
}
</style>
