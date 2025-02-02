<template>
  <div class="table-container">
    <table>
      <thead class="fixed_table">
        <tr>
          <th :colspan="props.typeWorking === StockOrderType.metall ? 14 : 15">
            {{
              props.typeWorking === StockOrderType.metall
                ? 'Металлообработка'
                : 'Сборка'
            }}
          </th>
        </tr>
        <tr>
          <th>№</th>
          <th>Изображение</th>
          <th v-if="props.typeWorking === StockOrderType.ass">
            Изделие/Сборка
          </th>
          <th>Артикул/Обозначение</th>
          <th>Наименование</th>
          <th>№ Заказа покупателя</th>
          <th>Дата по срочности</th>
          <th>Дата планируемой отгрузки</th>
          <th>Заказано</th>
          <th>Запланировано по ПЗ</th>
          <th>Доступно к планированию по ПЗ</th>
          <th>Операции</th>
          <th>Готовность</th>
          <th>Дефицит</th>
          <th>Время изготовления 1шт</th>
          <th>Свое кол-во</th>
          <th>Время изготовления СВОЕГО КОЛ-ВО</th>
          <th style="cursor: pointer" v-if="props.delitePosition">Удалить</th>
          <th style="cursor: pointer" v-else>Выбрать</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(item, inx) of state.items"
          :key="item.id"
          class="td-row"
          :draggable="props.changePrioryIdx ? true : false"
          @dragstart="e => dragstartPriory(e)"
          @dragleave="e => dragleavePriory(e, inx)"
        >
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">
            <AvaTable :document-path="item?.entity?.ava_path" />
          </td>
          <!-- Изображение -->
          <td class="center" v-if="props.typeWorking === StockOrderType.ass">
            {{ item.type_izd === IzdType.cbed ? 'Сб.' : 'Изд.' }}
          </td>
          <!-- Изделие/Сборка -->
          <td class="center" @dblclick="openInformationModal(item)">
            {{
              item.type_izd === IzdType.product
                ? item.entity?.articl
                : item.entity?.designation
            }}
          </td>
          <!-- Артикул/Обозначение -->
          <td class="center" @dblclick="openInformationModal(item)">
            {{ item.entity?.name }}
          </td>
          <!-- Наименование -->
          <td class="center">
            {{ item?.shipment?.number_order || '-' }}
          </td>
          <!-- № Заказа покупателя -->
          <td class="center">
            {{ dateToFormat(item?.shipment?.date_by_urgency) }}
          </td>
          <!-- Дата по срочности -->
          <td class="center">
            {{
              item?.shipment ? dateToFormat(item?.shipment.date_shipments) : '-'
            }}
          </td>
          <!-- Дата планируемой отгрузки -->

          <td class="center">
            {{ moreMinNull(item.kolvo_shipments - item.kolvo_create) }}
          </td>
          <!-- Заказано -->
          <td class="center">
            <span class="href">{{ item.countByProductionTask }}</span>
          </td>
          <!-- Запланировано по ПЗ -->
          <td class="center">{{ item.maxAvailable || 0 }}</td>
          <!-- Доступно к планированию по ПЗ -->
          <td class="center" id="th10">
            <p>{{ showOperationLength(item.entity) }}</p>
            <img
              src="@/assets/img/link.jpg"
              @click="openOperationPath(item)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <!-- Операции -->
          <td class="center">{{ item.precentCreated }}%</td>
          <!-- Готовность -->
          <td class="center">{{ item.entity?.deficit }}</td>
          <!-- Дефицит-->
          <td class="center">{{ item.operationExecutionTime }}</td>
          <!-- Время изготовления 1шт -->
          <td
            class="center"
            contenteditable="true"
            @keyup="e => changeMyQuntity(item, e.target)"
          >
            {{ item.myQuantity }}
          </td>
          <!-- Свое кол-во -->
          <td class="center">
            {{ item.operationExecutionTime * item.myQuantity }}
          </td>
          <!-- Время изготовления СВОЕГО КОЛ-ВО -->
          <td class="center">
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p
                :class="{
                  checkbox_block: true,
                  checkbox_block_select: findIsSelected(item.id)
                }"
                @click="e => toggleEntity(item)"
              ></p>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    <div class="footer" v-if="!props.changePrioryIdx">
      <button class="btn-small" @click="showAllItems">СМ Все</button>
      <button class="btn-small" @click="showOnlySelected">
        СМ. Только Отмеченные
      </button>
      <button class="btn-small btn-add btn" @click="emitSelectedList">
        Сформировать операции
      </button>
    </div>
  </div>
  <ModalOperationPathMetaloworking
    :metaloworking-id="state.metalloworkingId"
    v-if="state.metalloworkingId"
    :key="state.operationMetalloworkingKey"
  />
  <ModalOperationPath
    :assemble-id="state.assemblyId"
    v-if="state.operationAssemblyKey"
    :key="state.operationAssemblyKey"
  />

  <ModalCbed :id="state.selectEntityId" :key="state.randomKeyCbedModal" />
  <ModalProduct :id="state.selectEntityId" :key="state.randomKeyProductModal" />
  <ModalDetal :id="state.selectEntityId" :key="state.randomKeyDetalModal" />
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid';
import { reactive, computed } from 'vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { useUsersStore } from '@/stores/users';
import { ICommonTableProps } from './interfaces/common-table';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import {
  IzdType,
  moreMinusNum,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import {
  movingPositionsInArray,
  dateToFormat
} from '@sep-erp-server/zod-shared';
import AvaTable from '@/UI/AvaTable';

const usersStore = useUsersStore();

const props = defineProps<ICommonTableProps>();

const emits = defineEmits(['unmountSavePosition', 'unmountChangePosition']);

const state = reactive({
  items: props.items,
  selectedEntityes: [],

  metalloworkingId: null,
  operationMetalloworkingKey: null,
  assemblyId: null,
  operationAssemblyKey: null,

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

  screenY: 0
});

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
    state.operationAssemblyKey = uuidv4();
  }
};

const changeMyQuntity = (item, element): void => {
  const keyQuntity = Number(element.innerText);
  if (isNaN(keyQuntity)) {
    element.innerText = item.myQuantity;
    return showMessage('', 'Должно быть числом!', 'w');
  }
  if (keyQuntity < 1) {
    element.innerText = item.myQuantity;
    return showMessage('', 'Вы не можете ставить значение меньше единицы', 'w');
  }

  item.myQuantity = keyQuntity;
};

const toggleEntity = (item: any): void => {
  const findItem = state.selectedEntityes.find(el => el.id === item.id);
  if (findItem) {
    state.selectedEntityes = state.selectedEntityes.filter(
      el => el.id != item.id
    );

    return changePositionEvent();
  }

  if (item.myQuantity < 1) {
    return showMessage('', 'Вы не можете ставить значение меньше единицы', 'w');
  }

  state.selectedEntityes.push(item);
  changePositionEvent();
};

const findIsSelected = (_id: number) =>
  state.selectedEntityes.find(el => el.id === _id);

const changePositionEvent = (): void => {
  emits('unmountChangePosition', {
    items: state.selectedEntityes,
    typeWorking: props.typeWorking
  });

  if (props.delitePosition) state.selectedEntityes = [];
};

const emitSelectedList = () => {
  emits('unmountSavePosition', {
    items: state.selectedEntityes,
    typeWorking: props.typeWorking
  });
};

const showOnlySelected = () => (state.items = state.selectedEntityes);

const showAllItems = () => (state.items = props.items);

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
  max-height: 500px;
  overflow-y: auto;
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
