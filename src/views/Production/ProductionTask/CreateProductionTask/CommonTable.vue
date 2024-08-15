<template>
  <div class="table-container">
    <table>
      <thead class="fixed_table">
        <tr>
          <th :colspan="props.typeWorking === WorkingType.metall ? 14 : 15">
            {{
              props.typeWorking === WorkingType.metall
                ? 'Металлообработка'
                : 'Сборка'
            }}
          </th>
        </tr>
        <tr>
          <th>№</th>
          <th>№ Заказа покупателя</th>
          <th v-if="props.typeWorking === WorkingType.ass">Изделие/Сборка</th>
          <th>Артикул/Обозначение</th>
          <th>Наименование</th>
          <th>Дата планируемой отгрузки</th>
          <th>Заказано</th>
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
          <td class="center">{{ returnNumberOrder(item.entity) }}</td>
          <td class="center" v-if="props.typeWorking === WorkingType.ass">
            {{ item.type_izd === CommonTableEnum.cbed ? 'Сб.' : 'Изд.' }}
          </td>
          <td class="center" @dblclick="openInformationModal(item)">
            {{
              item.type_izd === CommonTableEnum.cbed
                ? item.entity?.designation
                : item.entity?.articl
            }}
          </td>
          <td class="center" @dblclick="openInformationModal(item)">
            {{ item.entity?.name }}
          </td>
          <td class="center">{{ returnFirstDate(item.entity) }}</td>
          <td class="center">{{ item.kolvo_shipments }}</td>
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
                class="checkbox_block"
                @click="e => toggleEntity(item, e.target)"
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
    :metaloworkingId="state.metalloworkingId"
    v-if="state.metalloworkingId"
    :key="state.operationMetalloworkingKey"
  />
  <ModalOperationPath
    :assembleId="state.assemblyId"
    v-if="state.operationAssemblyKey"
    :key="state.operationAssemblyKey"
  />

  <ModalCbed :id="state.selectEntityId" :key="state.randomKeyCbedModal" />
  <ModalProduct :id="state.selectEntityId" :key="state.randomKeyProductModal" />
  <ModalDetal :id="state.selectEntityId" :key="state.randomKeyDetalModal" />
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid';
import { reactive, defineProps, computed } from 'vue';
import { dateToFormat, showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { useUsersStore } from '@/stores/users';
import { WorkingType } from '@/stores/enums/production-task';
import { ICommonTableProps } from './interfaces/common-table';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { movingPositionsInArray } from '@/utils/moving';
import { CommonTableEnum } from '@/utils/enum';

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

const returnFirstDate = entity => {
  if (!entity) return '-';
  const { shipments } = entity;

  return shipments?.length ? dateToFormat(shipments[0].date_shipments) : '-';
};

const returnNumberOrder = entity => {
  if (!entity) return '-';
  const { shipments } = entity;

  return shipments?.length ? shipments[0].number_order : '-';
};

const showOperationLength = entity =>
  entity?.techProcesses?.operations?.length || 0;

const openOperationPath = item => {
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

const changeMyQuntity = (item, element) => {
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

const toggleEntity = (item, e) => {
  e.classList.toggle('checkbox_block_select');

  console.log('item: ', item);
  const findItem = state.selectedEntityes.find(el => el.id === item.id);
  if (findItem) {
    state.selectedEntityes = state.selectedEntityes.filter(
      el => el.id != item.id
    );

    return changePositionEvent();
  }

  state.selectedEntityes.push(item);
  changePositionEvent();
};

const changePositionEvent = () => {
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

const openInformationModal = item => {
  const { entity } = item;
  if (!entity) return showMessage('', 'Произошла ошибка при открытии', 'w');

  state.selectEntityId = entity.id;

  if (item?.type_izd) {
    if (item.type_izd === CommonTableEnum.cbed)
      state.randomKeyCbedModal = uuidv4();
    if (item.type_izd === CommonTableEnum.product)
      state.randomKeyProductModal = uuidv4();
    return;
  }

  state.randomKeyDetalModal = uuidv4();
};

const dragstartPriory = event => {
  if (event.screenY) state.screenY = event.screenY;
};

const dragleavePriory = (event, inx: number) => {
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
