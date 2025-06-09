<template>
  <ModalRight
    v-bind="props"
    width="1434px"
    @close="closeModal"
    class="modal-sh-complit-list"
  >
    <template #title>Отгрузка</template>
    <div class="block" data-testid="ModalShComlit-HeadBlock">
      <div class="row1">
        <div>
          <span data-testid="ModalShComlit-Label-OrderNumber">№ Заказа: </span>
          <YInput
            data-testid="ModalShComlit-Input-OrderNumber"
            class="initial"
            placeholder="№ Заказа:"
            v-model="state.numberOrder"
          />
        </div>
        <div>
          <span data-testid="ModalShComlit-Label-FabricNumber"
            >Заводской №:
          </span>
          <YInput
            v-model="state.fabricNumber"
            class="initial"
            data-testid="ModalShComlit-Input-FabricNumber"
            placeholder="Заводской №:"
          />
        </div>
        <div>
          <YSelectFilter
            class="editor__information-responsible"
            :options="unwrapTitle(state.getUsers)"
            :default-option="defaultOptionResponsible"
            title="Исполняющий:"
            @change="unmountUserModal"
            :data-testid="`${props.dataTestid}-SelectFilter-Responsible`"
          />
        </div>
        <div>
          <YSelectFilter
            class="editor__information-responsible"
            :options="unwrapTitle(state.getUsers)"
            :default-option="defaultOptionResponsible"
            title="Ответственный:"
            @change="unmountUserModal"
            :data-testid="`${props.dataTestid}-SelectFilter-Responsible`"
          />
        </div>
      </div>
      <div class="row2">
        <div>
          <span data-testid="ModalShComlit-Label-ActualShipmentDate"
            >Дата плановой отгрузки:
          </span>
          <YCalendar
            is-small
            @change="val => (state.dateShipmentsFakt = val)"
            :set-date="state.dateShipments"
            data-testid="ModalShComlit-DatePicter-ActualShipmentDate"
          />
        </div>
        <div>
          <span data-testid="ModalShComlit-Label-ActualShipmentDate"
            >Дата фактической отгрузки:
          </span>
          <YCalendar
            is-small
            @change="val => (state.dateShipmentsFakt = val)"
            :set-date="state.dateShipmentsFakt"
            data-testid="ModalShComlit-DatePicter-ActualShipmentDate"
          />
        </div>
        <div>
          <span data-testid="ModalShComlit-Label-OrderDate">Дата заказа: </span>
          <YCalendar
            is-small
            @change="val => (state.dateOrder = val)"
            :set-date="state.dateOrder"
            data-testid="ModalShComlit-DatePicter-OrderDate"
          />
        </div>
      </div>
      <div class="row3">
        <div>
          <span data-testid="ModalShComlit-Label-TransportCompany"
            >Транспортная компания:
          </span>
          <YButton
            size="small"
            class="select-company-button"
            @click="state.showCompanyModal = true"
            >Выбрать</YButton
          >
        </div>
      </div>
    </div>

    <div class="block">
      <h3
        class="shCompit-title"
        data-testid="ModalShComlit-Title-Complectation"
      >
        Комплектация
      </h3>
      <p data-testid="ModalShComlit-TableBodyChild-Controller-Info">
        <span>*</span>Заказы с нулевым требованием по заказу не будут включены в
        отгрузку
      </p>
      <div class="table-scroll" data-testid="ModalShComlit-TableScroll">
        <YTable
          v-if="state.shipments"
          data-testid="ModalShComlit-Table"
          class="shipments-table"
        >
          <template #colspan>
            <col style="width: 28px" />
            <col style="width: 68px" />
            <col style="width: 241px" />
            <col style="width: 90px" />
            <col style="width: 115px" />
            <col style="width: 115px" />
            <col style="width: 110px" />
            <col style="width: 150px" />
            <col style="width: 200px" />
            <col style="width: 115px" />
            <col style="width: 110px" />
            <col style="width: 100px" />
            <col style="width: 214px" />
            <col style="width: 214px" />
          </template>

          <template #head>
            <YHeadTableRowNew data-testid="ModalShComlit-TableHeadRow">
              <YTableTh />
              <YTableTh data-testid="ModalShComlit-TableHead-number">
                №
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-ProductName">
                Наименование изделия
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-Quantity">
                Заказано всего
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-Shipped">
                Отгруженное кол-во
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-Need-By-Shipment">
                Кол-во к отгрузке
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-FreeQuantity"
                >Свободное кол-во</YTableTh
              >
              <YTableTh data-testid="ModalShComlit-TableHead-Base"
                >Основание</YTableTh
              >
              <YTableTh data-testid="ModalShComlit-TableHead-Buyer">
                Покупатель
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-NeedForShipment">
                Потребность к отгрузке
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-FabricNumber">
                Заводской №
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-ShipmentDate">
                Дата отгрузки
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-Executor">
                ФИО сборщика
              </YTableTh>
              <YTableTh data-testid="ModalShComlit-TableHead-Controller">
                ФИО контроль
              </YTableTh>
              <!-- Выбор сотрудника - контроль отгрузки  -->
              <!-- Создается промежуточная модель отгрузки  -->
            </YHeadTableRowNew>
          </template>

          <template #body>
            <YTableRowNew
              v-for="(shipmentShildren, index) of state.childrens"
              :key="shipmentShildren.id"
              :data-testid="`ModalShComlit-TableBodyChildRow${shipmentShildren.id}`"
            >
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBodyChild-ProductName"
              >
                <YPopover
                  class="order-complit-table__popover"
                  :tooltip="$t('orderComplit.table.tooltip.note')"
                />
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBodyChild-ProductName"
              >
                {{ index + 1 }}
              </YTableTd>
              <YTableTd
                class="center"
                @click="openComplectation(shipmentShildren)"
                data-testid="ModalShComlit-TableBodyChild-Complectation"
              >
                {{ shipmentShildren?.product?.name }}
                <DiscontinuedIcon
                  v-if="shipmentShildren?.product?.discontinued"
                />
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  v-if="
                    organiseListToFormat({
                      kol: shipmentShildren?.kol,
                      listCbed: shipmentShildren?.product?.listCbed,
                      listDetal: shipmentShildren?.product?.listDetal
                    }).length
                  "
                  data-testid="ModalShComlit-TableBodyChild-ComplectationImage"
                />
                <p
                  v-else
                  data-testid="ModalShComlit-TableBodyChild-NoComplectation"
                >
                  Нет комплектации
                </p>
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBody-Quantity"
              >
                {{ shipmentShildren?.kol + shipmentShildren?.shipped }}
              </YTableTd>
              <!-- Заказано всего -->
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBody-Shipped"
              >
                {{ shipmentShildren?.shipped }}
              </YTableTd>
              <!-- Отгруженное кол-во -->
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBody-NeedByShipment"
              >
                <input
                  type="number"
                  @input="event => changeShippedKol(event, index)"
                  :disabled="!shipmentShildren.countToShipp"
                  :value="shipmentShildren.countToShipp"
                  :style="{ width: '50px' }"
                  :min="1"
                  data-testid="ModalShComlit-TableBody-NeedByShipmentInput"
                />
              </YTableTd>
              <!-- Требуется по заказу -->

              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBodyChild-FreeQuantity"
              >
                {{ readyShipments(shipmentShildren) }}
              </YTableTd>
              <YTableTd
                style="width: 50px; word-break: break-all"
                class="click center active"
                @click="openDocuments(shipmentShildren)"
                data-testid="ModalShComlit-TableBodyChild-Base"
              >
                {{ shipmentShildren.base }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBodyChild-Buyer"
              >
                {{ shipmentShildren?.buyer?.name }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBodyChild-NeedForShipment"
              >
                0
              </YTableTd>
              <!-- Потребность к отгрузке -->
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBodyChild-FabricNumber"
              >
                {{ shipmentShildren?.product?.designation }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ModalShComlit-TableBodyChild-ShipmentDate"
              >
                {{ dateToFormat(shipmentShildren.date_shipments) }}
              </YTableTd>
              <YTableTd
                class="center cursor href"
                @click.stop="selectUser('executor', shipmentShildren.id)"
                data-testid="ModalShComlit-TableBodyChild-Executor"
              >
                {{
                  shipmentShildren?.builder?.initial
                    ? shipmentShildren?.builder?.initial
                    : 'Выбрать'
                }}
              </YTableTd>
              <YTableTd
                class="center cursor href"
                @click="selectUser('controller', shipmentShildren.id)"
                data-testid="ModalShComlit-TableBodyChild-Controller"
              >
                {{
                  shipmentShildren?.controller?.initial
                    ? shipmentShildren?.controller?.initial
                    : 'Выбрать'
                }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTable>
      </div>
    </div>

    <div class="flex">
      <div class="block">
        <h3 class="shCompit-title">Медиа файлы</h3>

        <AttachFileComponentHorizontal
          class="attachment"
          v-model="state.documentsData"
          editable
        />
      </div>
      <div data-testid="ModalShComlit-NoteSection" class="description-section">
        <h3 class="shCompit-title" data-testid="ModalShComlit-Title-Note">
          Описание/Примечание
        </h3>
        <YTextarea
          maxlength="250"
          v-model="state.description"
          placeholder="Введите примечание"
          data-testid="ModalShComlit-Input-Note"
          class="minor shCompit-textarea"
        />
      </div>
    </div>
    <div
      class="container__out-btn-control"
      data-testid="ModalShComlit-ButtonControlSection"
    >
      <div
        class="btn-control out-btn-control"
        v-if="state.hasAcess"
        data-testid="ModalShComlit-ButtonControl"
      >
        <button
          class="btn-status"
          @click="closeModal(false)"
          data-testid="ModalShComlit-Button-Cancel"
        >
          Отменить
        </button>

        <button
          data-testid="ModalShComlit-Button-Ship"
          class="btn-status btn-black"
          @click="save"
          v-if="state.isReadyForShipping"
        >
          Отгрузить
        </button>
        <p
          data-testid="ModalShComlit-Text-Ship"
          v-else
          style="color: red; font-weight: bold; text-align: center"
        >
          Вы не можете отгрузить заказ. <br />
          Нет свободных изделий к отгрузке
        </p>
      </div>
    </div>
  </ModalRight>
  <ModalKomplect
    :open="state.showComplectModal"
    @close="state.showComplectModal = false"
    :shipment-id="state.selectShipment?.id"
    :data-testid="`ModalShComlit-ModalKomplect${state.selectShipment?.id}`"
  />
  <ModalUsersList
    v-if="state.showModalUser"
    :get-one="true"
    @close="state.showModalUser = false"
    :users-list="state.responsibleUser?.id ? [state.responsibleUser.id] : []"
    :open-modal="state.showModalUser"
    @unmount="unmountUserModal"
    :data-testid="`ModalShComlit-ModalUsersList${state.keyModalUser}`"
  />

  <ModalListCompany v-if="state.showCompanyModal" />

  <ModalUsersListToShComplit
    v-if="state.showModalUserToShComplit"
    :key="state.keyModalUserToShComplit"
    :get_one="true"
    @unmount="unmountUserModalToShComplit"
    data-testid="ModalShComlit-ModalUsersListToShComplit"
  />
  <Loader v-if="state.loader" data-testid="ModalShComlit-Loader" />
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад Задачи на отгрузку
 * [DiscoveryConditions]:
 * Кликнул на " Отгрузить"
 */

import { random } from 'lodash';
import ModalUsersList from '@/components/Users/ModalListUser';
import ModalUsersListToShComplit from '@/components/Users/ModalListUser';
import { showMessage, unwrapTitle } from '@/utils';
import { reactive, onMounted, computed, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import {
  dateToFormat,
  dateToTimestampFormat,
  organiseListToFormat
} from '@sep-erp-server/zod-shared';
import { IModalShComlitProps } from './interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { useUsersStore } from '@/stores/users';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';
import AttachFileComponentHorizontal from '@/components/FileBase/AttachFileComponentHorizontal.vue';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect.vue';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const usersStore = useUsersStore();

const emits = defineEmits(['close']);

const defaultOptionResponsible = ref(null);

const props = withDefaults(defineProps<IModalShComlitProps>(), {});

const state = reactive({
  openModal: false,
  docFiles: [],
  selectShippedId: null,
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  isChangeFolderFile: false,
  formData: new FormData(),

  showComplectModal: false,
  showModalUser: false,
  keyModalUser: random(1, 999),

  showModalUserToShComplit: false,
  keyModalUserToShComplit: random(1, 999),

  shipments: null,

  dateOrder: new Date().toLocaleDateString('ru-RU'),
  numberOrder: '',
  dateShipments: new Date().toLocaleDateString('ru-RU'),
  fabricNumber: '',
  description: '',

  nameCheck: '',

  responsibleUser: null,
  createrUser: null,
  typeOpen: '',

  loader: false,
  dateCreate: new Date().toLocaleDateString('ru-RU'),
  transport: '',
  childrens: [],
  lastFormData: null,
  selectShipment: null,
  documentsData: [],
  tableDocumentKey: random(10, 999),
  countToShipp: 0,
  dateShipmentsFakt: new Date().toDateString(),
  showCompanyModal: false,
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),

  isReadyForShipping: computed((): boolean => {
    const shipmentsReadyToShippCount = state.childrens.reduce(
      (prev, current) => {
        if (current.countToShipp) {
          prev += 1;
        }
        return prev;
      },
      0
    );
    return Boolean(shipmentsReadyToShippCount);
  })
});

const changeShippedKol = (event, index: number): void => {
  const newValue = Number(event.target.value);
  const selectedShipment = state.childrens[index];
  const maxValueByShipment = selectedShipment.kol;

  const maxValue =
    selectedShipment.product.quantity < maxValueByShipment
      ? selectedShipment.product.quantity
      : maxValueByShipment;

  if (
    newValue < 0 ||
    !Number.isInteger(newValue) ||
    newValue > maxValue ||
    !event.target.value
  ) {
    event.target.value = state.childrens[index].countToShipp;
    showMessage(
      '',
      `Вы не можете отгрузить число меньше 1 или больше ${maxValue} для данного заказа`,
      'w'
    );
  } else {
    state.childrens[index].countToShipp = newValue;
  }
};

const closeModal = (changed = false): void => {
  emits('close', changed);
  state.loader = false;
};

const unmountUserModal = data => {
  if (!data) return false;

  const shipmentInedx = state.childrens.findIndex(
    shippedShipment => shippedShipment.id === state.selectShippedId
  );

  if (shipmentInedx !== -1) {
    state.childrens[shipmentInedx][
      state.typeOpen === 'executor' ? 'builder' : 'controller'
    ] = data;
  }

  state.selectShippedId = null;
  state.typeOpen = '';
  state.keyModalUser = null;
};

const unmountUserModalToShComplit = data => {
  if (!data) return false;

  if (state.typeOpen === 'responsible') state.responsibleUser = data;
  if (state.typeOpen === 'createUser') state.createrUser = data;
  state.selectShippedId = null;
  state.typeOpen = '';
};

const update = () => {
  state.dateOrder = state.shipments.date_order;
  state.numberOrder = state.shipments.number_order;
  state.dateShipments = dateToTimestampFormat(state.shipments.date_shipments);
  state.fabricNumber = state.shipments?.product?.designation;
};

const openComplectation = shipment => {
  state.showComplectModal = true;
  state.selectShipment = shipment;
};

const selectUser = (
  type: 'executor' | 'controller',
  shipmentId: number
): void => {
  state.typeOpen = type;
  state.selectShippedId = shipmentId;

  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
};

const save = async () => {
  const child = state.childrens
    .map(el => ({
      id: el.id,
      shipped: el.countToShipp
    }))
    .filter(shipmentChildren => shipmentChildren.shipped);

  await fetchSave(child, child[0]);
};

const fetchSave = async (child = [], shId = state.shipments.id) => {
  if (!shId) return showMessage('', 'Выберите задачу, ошибка в ID', 'w');

  state.formData.append('date_order', state.dateOrder);
  state.formData.append('number_order', state.numberOrder);
  state.formData.append(
    'date_shipments',
    dateToTimestampFormat(state.dateShipments)
  );
  state.formData.append(
    'date_shipments_fakt',
    dateToTimestampFormat(state.dateShipmentsFakt)
  );
  state.formData.append('fabric_number', state.fabricNumber);
  state.formData.append('description', state.description);
  state.formData.append('name_check', state.nameCheck);
  state.formData.append('date_create', state.dateCreate);
  state.formData.append('transport', state.transport);
  state.formData.append('shipments_id', shId);
  state.formData.append('responsible_user_id', state.responsibleUser?.id || '');
  state.formData.append('creater_user_id', state.createrUser?.id || '');
  state.formData.append('childrens', JSON.stringify(child));
  state.formData.append(
    'docs',
    JSON.stringify(state.documentsData.map(d => d.id))
  );

  state.loader = true;
  const saveResult = await shipmentsStore.fetchCreateShComplit(state.formData);
  state.loader = false;

  if (saveResult) {
    shipmentsStore.setStatusShipments(shId);
    showMessage('', 'Отгрузка произошла успешно ' + state.numberOrder, 's');
    closeModal(true);
  } else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');
  closeModal();
};

const openDocuments = async shipments => {
  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.keyWhenModalGenerateFileOpen = random(1, 999);
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const readyShipments = sh => {
  if (!sh?.product) return 0;
  return sh.product.quantity;
};

onMounted(async () => {
  try {
    await usersStore.getAllUsers({ light: true, checkedCaсhе: false });

    if (!props.shipmentsId && !props.selectedSh?.length) {
      showMessage('', 'Выберите задачу на отгрузку', 'w');
    }
    if (props.shipmentsId) {
      state.loader = true;
      const result = await shipmentsStore.fetchAllShipmentsById({
        id: props.shipmentsId,
        light: true
      });

      state.childrens.push(result);
      state.loader = false;
    }

    if (props.selectedSh?.length) {
      state.childrens = props.selectedSh;
    }

    state.childrens = state.childrens.map(children => {
      const quantityToShipp = children.kol;
      return {
        ...children,
        countToShipp:
          children.product.quantity < quantityToShipp
            ? children.product.quantity
            : quantityToShipp
      };
    });

    state.shipments = state.childrens[0];
    update();
    state.openModal = true;
  } catch (err) {
    console.error(err, 'shcomplitModal');
    closeModal();
  }
});
</script>

<style scoped>
.block {
  & > p {
    font-size: 14px;
    color: var(--black3);
    margin-block: 10px;
    & > span {
      color: var(--red6);
    }
  }
  & > div {
    display: flex;
    gap: 15px;
  }
}

.row1 {
  align-items: end;

  & span {
    color: var(--black3);
    margin-bottom: 12px;
    display: inline-block;
  }

  & :deep(.filter__header) {
    max-height: 44px;
  }

  & :deep(.filter__options) {
    width: initial;
  }
}

.row2 {
  margin-top: 15px;
  gap: 15px;

  & > div {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  :deep(.date-picker-yui-kit__wrapper .small) {
    padding: 0;
  }

  :deep(.date-picker-yui-kit__header-btn) {
    height: 44px;
  }
}

.row3 {
  margin-top: 15px;
  gap: 15px;

  & > div {
    display: flex;
    align-items: center;
    gap: 10px;
    & .select-company-button {
      min-height: 30px;
      padding: 6.5px 8px;
    }
  }
}

.shCompit-title {
  color: var(--black3);
  font-weight: 400;
  font-size: 18px;
  margin: 0;
}

.shCompit-textarea {
  margin-top: 10px;
}

table {
  width: 100%;
  font-size: 14px;
}

.flex {
  display: flex;
  gap: 15px;

  & .block {
    width: 1009px;
  }

  & .description-section {
    width: 442px;
  }
}
.out-btn-control {
  margin-top: 100px;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}

.shipments-table {
  width: 100%;

  & th {
    height: 66px;
    font-size: 14px;
    line-height: 100%;
  }
}

:deep(.shCompit-textarea.input-yui-kit .input-yui-kit__input) {
  height: 150px;
}
</style>
