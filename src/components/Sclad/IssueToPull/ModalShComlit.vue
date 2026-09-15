<template>
  <ModalRight
    v-bind="props"
    class="modal-sh-complit"
    width="1420px"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @close="closeModal"
    @unmount-refresh="loadShipment"
    data-tour-id="ModalShComlit-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Отгрузка</template>
    <div id="modal-shComplit" class="modal-content">
      <div class="block" data-testid="ModalShComlit-HeadBlock">
        <div class="row1">
          <div>
            <span
              class="info-title"
              data-testid="ModalShComlit-Label-OrderNumber"
            >
              № заказа:
            </span>
            <span>{{ toShortText(state.numberOrder || '-', 40) }}</span>
          </div>
          <div>
            <span class="info-title" data-testid="ModalShComlit-Label-articl"
              >Артикул:
            </span>
            <span>{{ toShortText(state.articl || '-', 40) }}</span>
          </div>
          <div>
            <span class="info-title" data-testid="ModalShComlit-Label-OrderDate"
              >Дата заказа:
            </span>
            <span>{{ getLocalDate(state.dateOrder, '-') }}</span>
          </div>
          <div>
            <span
              class="info-title"
              data-testid="ModalShComlit-Label-ActualShipmentDate"
              >Дата плановой отгрузки:
            </span>
            <span>{{ getLocalDate(state.dateShipments, '-') }}</span>
          </div>
        </div>
        <div class="row2">
          <div>
            <YBaseFilter
              v-model="defaultOptionResponsible"
              class="editor__information-responsible"
              default-option="Не выбран"
              title="Исполняющий:"
              is-search
              :data-testid="`${props.dataTestid}-SelectFilter-creater`"
              :options="unwrapTitle(state.getUsers)"
              @change="val => filterUsers(val, 'createrUser')"
              data-tour-id="ModalShComlit-Filter-Ispolnyayuschii-1"
            />
          </div>
          <div>
            <YBaseFilter
              v-model="defaultOptionResponsible"
              class="editor__information-responsible"
              default-option="Не выбран"
              title="Ответственный:"
              is-search
              :data-testid="`${props.dataTestid}-SelectFilter-Responsible`"
              :options="unwrapTitle(state.getUsers)"
              @change="val => filterUsers(val, 'responsibleUser')"
              data-tour-id="ModalShComlit-Filter-Otvetstvennyi-2"
            />
          </div>
          <div>
            <span data-testid="ModalShComlit-Label-ActualShipmentDate"
              >Дата фактической отгрузки:
            </span>
            <YCalendar
              data-testid="ModalShComlit-DatePicter-ActualShipmentDate"
              is-small
              :set-date="state.dateShipmentsFakt"
              @change="val => (state.dateShipmentsFakt = val)"
            />
          </div>
        </div>
        <div class="row3">
          <div>
            <span data-testid="ModalShComlit-Label-TransportCompany"
              >Транспортная компания:
            </span>
            <span
              v-if="state.selectedCompany"
              class="link"
              data-testid="ModalShComlit-Label-TransportCompanyName"
              @click="state.openModalCompany = true"
              >{{ toShortText(state.selectedCompany?.name, 50) }}</span
            >
            <YButton
              class="select-company-button"
              data-testid="ModalShComlit-Label-SelectCompanyButton"
              size="small"
              @click="state.showCompanyModal = true"
              data-tour-id="ModalShComlit-Button-Vybrat-1"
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
          <span>*</span>Заказы с нулевым требованием по заказу не будут включены
          в отгрузку
        </p>
        <div class="table-scroll" data-testid="ModalShComlit-TableScroll">
          <YTable
            v-if="state.shipments"
            class="shipments-table"
            data-testid="ModalShComlit-Table"
          >
            <template #colspan>
              <!-- № -->
              <col style="width: 40px" />
              <!-- Наименование изделия -->
              <col style="width: 180px" />
              <!-- Потребность по заказам покупателя -->
              <col style="width: 80px" />
              <!-- Отгруженное кол-во -->
              <col style="width: 80px" />
              <!-- Кол-во к отгрузке -->
              <col style="width: 80px" />
              <!-- Свободное кол-во -->
              <col style="width: 80px" />
              <!-- Основание -->
              <col style="width: 120px" />
              <!-- Покупатель -->
              <col style="width: 140px" />
              <!-- Потребность к отгрузке -->
              <col style="width: 80px" />
              <!-- Артикул -->
              <col style="width: 100px" />
              <!-- Дата плановой отгрузки -->
              <col style="width: 80px" />
              <!-- ФИО сборщика -->
              <col style="width: 120px" />
              <!-- ФИО контроль -->
              <col style="width: 120px" />
            </template>
            <template #head>
              <YHeadTableRow data-testid="ModalShComlit-TableHeadRow">
                <YTableTh
                  data-testid="ModalShComlit-TableHead-number"
                  data-tour-id="ModalShComlit-Column-Element-1"
                >
                  №
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-ProductName"
                  data-tour-id="ModalShComlit-Column-NaimenovanieIzdeliya-2"
                >
                  Наименование изделия
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Quantity"
                  data-tour-id="ModalShComlit-Column-PotrebnostPoZakazamPokupatelya-3"
                >
                  <YTooltip
                    class="modal-sh-comlit__tooltip"
                    data-testid="ModalShComlit-TableHead-Quantity-Tooltip"
                    hint="Потребность по заказам покупателя"
                    position="top-right"
                  >
                    Потребность по заказам покупателя
                  </YTooltip>
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Shipped"
                  data-tour-id="ModalShComlit-Column-OtgruzhennoeKolVo-4"
                >
                  Отгруженное кол-во
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Need-By-Shipment"
                  data-tour-id="ModalShComlit-Column-KolVoKOtgruzke-5"
                >
                  Кол-во к отгрузке
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-FreeQuantity"
                  data-tour-id="ModalShComlit-Column-SvobodnoeKolVo-6"
                >
                  Свободное кол-во
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Base"
                  data-tour-id="ModalShComlit-Column-Osnovanie-7"
                >
                  Основание
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Buyer"
                  data-tour-id="ModalShComlit-Column-Pokupatel-8"
                >
                  Покупатель
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-NeedForShipment"
                  data-tour-id="ModalShComlit-Column-PotrebnostKOtgruzke-9"
                >
                  Потребность к отгрузке
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-FabricNumber"
                  data-tour-id="ModalShComlit-Column-Artikul-10"
                >
                  Артикул
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-ShipmentDate"
                  data-tour-id="ModalShComlit-Column-DataPlanovoiOtgruzki-11"
                >
                  Дата плановой отгрузки
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Executor"
                  data-tour-id="ModalShComlit-Column-FioSborschika-12"
                >
                  ФИО сборщика
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Controller"
                  data-tour-id="ModalShComlit-Column-FioKontrol-13"
                >
                  ФИО контроль
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="(shipmentShildren, index) of state.childrens"
                :key="shipmentShildren.id"
                :data-testid="`ModalShComlit-TableBodyChildRow${shipmentShildren.id}`"
                @dblclick="openComplectation(shipmentShildren)"
              >
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-ProductName"
                >
                  {{ index + 1 }}
                </YTableTd>
                <!-- Наименование изделия -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-Complectation"
                  @click="handleClickOnProduct(shipmentShildren?.product?.id)"
                >
                  <TableNameCell
                    :attention="shipmentShildren?.product?.attention"
                    :description="shipmentShildren?.product?.description"
                    :discontinued="shipmentShildren?.product?.discontinued"
                    :is-link="Boolean(shipmentShildren?.product?.name)"
                  >
                    {{ shipmentShildren?.product?.name || 'Нет комплектации' }}
                  </TableNameCell>
                </YTableTd>
                <!-- Заказано всего -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-Quantity"
                >
                  {{ shipmentShildren?.kol + shipmentShildren?.shipped }}
                </YTableTd>
                <!-- Отгруженное кол-во -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-Shipped"
                >
                  {{ shipmentShildren?.shipped }}
                </YTableTd>
                <!-- Кол-во к отгрузке -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-NeedByShipment"
                  @dblclick.stop
                >
                  <YInputNumber
                    v-model="shipmentShildren.countToShipp"
                    class="minor modal-sh-comlit__input"
                    data-testid="ModalShComlit-TableBody-NeedByShipmentInput"
                    size="small"
                    is-integer
                    :disabled="!shipmentShildren.countToShipp"
                    :max="
                      Math.min(
                        shipmentShildren.product?.quantity || 0,
                        shipmentShildren.kol
                      )
                    "
                    :min="!shipmentShildren.countToShipp ? 0 : 1"
                  />
                </YTableTd>
                <!-- Свободное кол-во -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-FreeQuantity"
                >
                  {{ readyShipments(shipmentShildren) }}
                </YTableTd>
                <!-- Основание -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-Base"
                  style="width: 50px; word-break: break-all"
                  @click="openDocuments(shipmentShildren)"
                >
                  <span
                    :class="{
                      link: !!shipmentShildren.base,
                      'break-all': true
                    }"
                    >{{ toShortText(shipmentShildren.base || '-', 50) }}</span
                  >
                </YTableTd>
                <!-- Покупатель -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-Buyer"
                  @click="
                    state.selectedCopmanyId = shipmentShildren?.company?.id
                  "
                >
                  <span
                    :class="{
                      link: !!shipmentShildren?.company?.name,
                      'break-all': true
                    }"
                    >{{
                      toShortText(shipmentShildren?.company?.name || '-')
                    }}</span
                  >
                </YTableTd>
                <!-- Потребность к отгрузке -->
                <YTableTd>
                  <div
                    class="td-flex"
                    :data-testid="`ModalShComlit-TableBodyChild-NeedForShipment`"
                  >
                    <TableProgressCell
                      :percent="shipmentShildren?.lvl_complectation || 0"
                    />
                  </div>
                </YTableTd>
                <!-- Артикул -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-FabricNumber"
                >
                  {{ shipmentShildren?.product?.articl || '-' }}
                </YTableTd>
                <!-- Дата плиновой отгрузки -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-ShipmentDate"
                >
                  {{ getLocalDate(shipmentShildren.date_shipments, '-') }}
                </YTableTd>
                <!-- ФИО сборщик -->
                <YTableTd data-testid="ModalShComlit-TableBodyChild-Executor">
                  <div class="center_block">
                    <span
                      v-if="!!shipmentShildren?.builder?.login"
                      class="link left"
                      @click="handleOpenProfile(shipmentShildren?.builder?.id)"
                    >
                      {{ shipmentShildren?.builder?.login }}
                    </span>
                    <YButton
                      v-else
                      class="select-button"
                      size="small"
                      type="secondary"
                      @click.stop="selectUser('executor', shipmentShildren.id)"
                      data-tour-id="ModalShComlit-Button-Vybrat-2"
                    >
                      Выбрать
                    </YButton>
                    <YButton
                      v-if="!!shipmentShildren?.builder?.login"
                      class="reset-button"
                      size="small"
                      type="secondary"
                      @click.stop="shipmentShildren['builder'] = null"
                      data-tour-id="ModalShComlit-Button-Deistvie3-3"
                    >
                      <YIcon height="18" name="reset" width="18" />
                    </YButton>
                  </div>
                </YTableTd>
                <!-- ФИО Контроль -->
                <YTableTd data-testid="ModalShComlit-TableBodyChild-Executor">
                  <div class="center_block">
                    <span
                      v-if="!!shipmentShildren?.controller?.login"
                      class="link left"
                      @click="
                        handleOpenProfile(shipmentShildren?.controller?.id)
                      "
                    >
                      {{ shipmentShildren?.controller?.login }}
                    </span>
                    <YButton
                      v-else
                      class="select-button"
                      size="small"
                      type="secondary"
                      @click.stop="
                        selectUser('controller', shipmentShildren.id)
                      "
                      data-tour-id="ModalShComlit-Button-Vybrat-4"
                    >
                      Выбрать
                    </YButton>
                    <YButton
                      v-if="!!shipmentShildren?.controller?.login"
                      class="reset-button"
                      size="small"
                      type="secondary"
                      @click.stop="shipmentShildren['controller'] = null"
                      data-tour-id="ModalShComlit-Button-Deistvie5-5"
                    >
                      <YIcon height="18" name="reset" width="18" />
                    </YButton>
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </div>
      <div class="flex">
        <div class="block">
          <h3 class="shCompit-title">Медиа файлы</h3>
          <AttachFileComponent
            v-model="state.documentsData"
            class="attachment"
            editable
            horizontal
          />
        </div>
        <div
          class="description-section"
          data-testid="ModalShComlit-NoteSection"
        >
          <h3 class="shCompit-title" data-testid="ModalShComlit-Title-Note">
            Описание/Примечание
          </h3>
          <YTextarea
            v-model="state.description"
            class="minor shCompit-textarea"
            data-testid="ModalShComlit-Input-Note"
            maxlength="250"
            placeholder="Введите примечание"
            data-tour-id="ModalShComlit-Field-VveditePrimechanie-1"
          />
        </div>
      </div>
    </div>
    <div class="action-btns" data-testid="ModalShComlit-ButtonControl">
      <YButton
        data-testid="ModalShComlit-Button-Cancel"
        type="outline"
        @click="closeModal(false)"
        data-tour-id="ModalShComlit-Button-Otmenit-6"
      >
        Отменить
      </YButton>
      <YButton
        v-if="state.isReadyForShipping && state.hasAcess"
        data-testid="ModalShComlit-Button-Ship"
        @click="save"
        data-tour-id="ModalShComlit-Button-Otgruzit-7"
      >
        Отгрузить
      </YButton>
      <YTooltip
        v-else-if="state.hasAcess"
        hint="Вы не можете отгрузить заказ. Нет свободных изделий к отгрузке"
        position="top-left"
        size="small"
      >
        <YButton
          data-testid="ModalShComlit-Button-Ship"
          disabled
          data-tour-id="ModalShComlit-Button-Otgruzit-8"
        >
          Отгрузить
        </YButton>
      </YTooltip>
      <YButton
        class="print-button"
        type="outline"
        :data-testid="`${props.dataTestid}-Button-Print`"
        @click="printModal"
        data-tour-id="ModalShComlit-Button-Pechat-9"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="printer" width="16" />
        </template>
        Печать
      </YButton>
    </div>
    <ModalComplect
      :data-testid="`ModalShComlit-ModalKomplect${state.selectShipment?.id}`"
      :open="state.showComplectModal"
      :shipment-id="state.selectShipment?.id"
      @close="unmountCloseModal"
    />
    <ModalListUser
      v-if="state.showModalUser"
      :data-testid="`ModalShComlit-ModalListUser`"
      :get-one="true"
      :open-modal="state.showModalUser"
      :users-list="state.responsibleUser?.id ? [state.responsibleUser.id] : []"
      @close="unmountCloseModal"
      @unmount="unmountUserModal"
    />
    <ModalListBuyer
      v-if="state.showCompanyModal"
      :data-testid="`${props.dataTestid}-ModalListCompany`"
      :default-buyer="state.selectedCompany"
      @change="selectCompany"
      @unmount="unmountCloseModal"
    />
    <ModalCompany
      :id="state.selectedCompany?.id"
      view-only
      :data-testid="`${props.dataTestid}-ModalCompany`"
      :open="state.openModalCompany"
      @close="unmountCloseModal"
    />
    <ModalCompany
      :id="state.selectedCopmanyId"
      view-only
      :data-testid="`${props.dataTestid}-ModalCompany`"
      :open="!!state.selectedCopmanyId"
      @close="unmountCloseModal"
    />
    <ModalProduct
      :id="state.selectedProductId"
      :data-testid="`${props.dataTestid}-ModalProduct`"
      :open="state.isShowProductModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalOpenFile
      :open="state.isShowFileModal"
      :parametrs="{ id: state.selectedDocumentId }"
      @unmount-close="unmountCloseModal"
    />
    <Loader v-if="state.loader" data-testid="ModalShComlit-Loader" />
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { modalShComlitTour } from './modal-sh-comlit.tour';/** * [TemplateDiscovery]: * Склад Задачи на отгрузку * [DiscoveryConditions]: * Кликнул на " Отгрузить" */import ModalListUser from '@/components/Users/ModalListUser';import { isAbortError, showMessage, toShortText, unwrapTitle } from '@/utils';import { isClientError } from '@pksep/reqi';import { computed, reactive, ref, watch } from 'vue';import { useAuthStore } from '@/stores/auth';import { useShipmentStore } from '@/stores/shipments';import {  dateToTimestampFormat,  ModelCompany,  openInNewTab} from '@pksep/zod-shared';import { IModalShComlitProps } from './interfaces/interfaces';import ModalRight from '@/UI/ModalRight.vue';import { useUsersStore } from '@/stores/users';import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';import ModalCompany from '@/components/Company/ModalCompany.vue';import print from 'print-js';import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';import { useRouter } from 'vue-router';import ModalComplect from '@/components/IssueShipment/ModalComplect.vue';import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';import TableNameCell from '@/UI/Table/TableNameCell.vue';import { getLocalDate } from '@/utils/date/date-to-locale';import TableProgressCell from '@/UI/Table/TableProgressCell.vue';const shipmentsStore = useShipmentStore();const authStore = useAuthStore();const usersStore = useUsersStore();const router = useRouter();const emits = defineEmits(['close']);const defaultOptionResponsible = ref(null);const props = withDefaults(defineProps<IModalShComlitProps>(), {});const state = reactive({  openModal: false,  docFiles: [],  selectShippedId: null,  showModalFiles: false,  isChangeFolderFile: false,  showComplectModal: false,  showModalUser: false,  shipments: null,  isFetchError: false,  dateOrder: new Date().toLocaleDateString('ru-RU'),  articl: '',  numberOrder: '',  dateShipments: new Date().toLocaleDateString('ru-RU'),  fabricNumber: '',  description: '',  nameCheck: '',  responsibleUser: null,  createrUser: null,  typeOpen: '',  loader: false,  dateCreate: new Date().toLocaleDateString('ru-RU'),  childrens: [],  lastFormData: null,  selectShipment: null,  documentsData: [],  dateShipmentsFakt: new Date(),  showCompanyModal: false,  isShowFileModal: false,  selectedProductId: null,  selectedDocumentId: null,  selectedCopmanyId: null,  selectedCompany: null,  isShowProductModal: false,  openModalCompany: false,  getUsers: computed(() => usersStore.getUsers),  hasAcess: computed(() =>    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)  ),  isReadyForShipping: computed((): boolean =>    state.childrens.some(element => Boolean(element.countToShipp))  )});const unmountCloseModal = (): void => {  state.isShowProductModal = false;  state.isShowFileModal = false;  state.showComplectModal = false;  state.showCompanyModal = false;  state.showModalFiles = false;  state.showModalUser = false;  state.openModalCompany = false;  state.selectedCopmanyId = null;  state.selectedProductId = null;};const closeModal = (changed = false): void => {  emits('close', changed);  state.dateShipmentsFakt = new Date();  state.loader = false;};const unmountUserModal = data => {  if (!data) return false;  const shipmentInedx = state.childrens.findIndex(    shippedShipment => shippedShipment.id === state.selectShippedId  );  if (shipmentInedx !== -1) {    state.childrens[shipmentInedx][      state.typeOpen === 'executor' ? 'builder' : 'controller'    ] = data;  }  state.selectShippedId = null;  state.typeOpen = '';};const handleOpenProfile = (id: number): void => {  const route = router.resolve({    name: 'profile',    params: {      id    }  });  openInNewTab(route.fullPath);};const handleClickOnProduct = (id?: number): void => {  if (!id) return;  state.selectedProductId = id;  state.isShowProductModal = true;};const filterUsers = (  val: string,  type: 'createrUser' | 'responsibleUser'): void => {  state[type] = state.getUsers.find(item => item.login === val);};const update = () => {  state.dateOrder = state.shipments.date_order;  state.numberOrder = state.shipments.number_order;  state.articl = state.shipments?.product?.articl;  state.dateShipments = new Date(state.shipments.date_shipments);  state.fabricNumber = state.shipments?.product?.designation;  state.selectedCompany = null;};const openComplectation = shipment => {  state.showComplectModal = true;  state.selectShipment = shipment;};const selectUser = (  type: 'executor' | 'controller',  shipmentId: number): void => {  state.typeOpen = type;  state.selectShippedId = shipmentId;  state.showModalUser = true;};const save = async () => {  const child = state.childrens    .map(el => ({      id: el.id,      shipped: el.countToShipp,      builderId: el.builder?.id || null,      controllerId: el.controller?.id || null    }))    .filter(shipmentChildren => shipmentChildren.shipped);  await fetchSave(child, child[0]);};const fetchSave = async (child = [], shId = state.shipments.id) => {  if (!shId) return showMessage('', 'Выберите задачу, ошибка в ID', 'w');  const formData = new FormData();  formData.append('dateOrder', state.dateOrder);  formData.append('numberOrder', state.numberOrder);  formData.append('dateShipments', dateToTimestampFormat(state.dateShipments));  formData.append(    'dateShipmentsFakt',    dateToTimestampFormat(state.dateShipmentsFakt)  );  formData.append('fabricNumber', state.fabricNumber);  formData.append('description', state.description);  formData.append('nameCheck', state.nameCheck);  formData.append('dateCreate', state.dateCreate);  formData.append('companyId', state.selectedCompany?.id || '');  // formData.append('shipments_id', shId);  formData.append('responsibleUserId', state.responsibleUser?.id || '');  formData.append('createrUserId', state.createrUser?.id || '');  formData.append('childrens', JSON.stringify(child));  formData.append('docs', JSON.stringify(state.documentsData.map(d => d.id)));  state.loader = true;  const saveResult = await shipmentsStore.fetchCreateShComplit(formData);  state.loader = false;  if (saveResult) {    shipmentsStore.setStatusShipments(shId);    showMessage('', 'Отгрузка произошла успешно ' + state.numberOrder, 's');    closeModal(true);  } else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');  closeModal();};const openDocuments = async shipments => {  if (!shipments.id || !shipments.base) return;  if (shipments.documents && shipments.documents.length) {    for (const doc of shipments.documents) {      if (doc.name == shipments.base) {        state.selectedDocumentId = doc.id;        state.isShowFileModal = true;        return;      }    }  }};const readyShipments = sh => {  if (!sh?.product) return 0;  return sh.product.quantity;};const selectCompany = (company: ModelCompany) => {  state.selectedCompany = company;};/** Загружает основную отгрузку модального окна. */const loadShipment = async (): Promise<boolean> => {  // Не выполняем запрос без идентификатора отгрузки.  if (!props.shipmentsId) return false;  // Сохраняем текущие данные для восстановления после ошибки обновления.  const previousChildren = state.childrens;  // Сбрасываем ошибку перед повторным запросом.  state.isFetchError = false;  state.loader = true;  try {    // Выполняем основной запрос модального окна.    const shipment = await shipmentsStore.fetchAllShipmentsById(      props.shipmentsId    );    if (!shipment) {      state.isFetchError = true;      return false;    }    state.childrens = [shipment];    return true;  } catch (error) {    // Восстанавливаем последние успешно загруженные данные.    state.childrens = previousChildren;    // Отменённый запрос не отображаем как ошибку.    if (isAbortError(error)) return false;    state.isFetchError = true;    // Сообщение показываем только для клиентской ошибки.    if (isClientError(error)) {      showMessage('', error.message, 'e');      return false;    }    throw error;  } finally {    // Всегда завершаем состояние загрузки.    state.loader = false;  }};watch(  () => props.open,  async () => {    if (props.open) {      if (!props.shipmentsId) {        return closeModal();      }      state.childrens = [];      try {        // Список пользователей является вспомогательными данными формы.        await usersStore.getAllUsers({ light: true, checkedCache: false });        // При отсутствии переданных строк загружаем основную отгрузку.        if (!props.selectedShipments?.length && !(await loadShipment())) return;        if (props.selectedShipments?.length) {          state.childrens = props.selectedShipments;        }        state.childrens = state.childrens.map(children => {          const quantityToShipp = children.kol;          return {            ...children,            countToShipp:              children.product.quantity < quantityToShipp                ? children.product.quantity                : quantityToShipp          };        });        state.shipments = state.childrens[0];        update();        state.openModal = true;      } catch (error) {        // Отменённый вспомогательный запрос не отображаем как ошибку.        if (isAbortError(error)) return;        // Сообщение показываем только для клиентской ошибки.        if (isClientError(error)) {          showMessage('', error.message, 'e');          return;        }        throw error;      }    } else {      // При закрытии сбрасываем ошибку основной загрузки.      state.isFetchError = false;    }  },  { immediate: true });const printModal = (): void => {  print({    printable: 'modal-shComplit',    type: 'html',    targetStyles: ['*'],    documentTitle: 'Отгрузка',    font_size: '10pt',    style: `      @media print {        * {          overflow: visible !important;          height: auto !important;        }        body {          zoom: 0.8;        }      }    `  });};const { startThisTour } = useTour('modal-sh-comlit-tour', modalShComlitTour);
</script>
<style scoped>
.block {
  margin-bottom: 20px;
  & > p {
    font-size: 14px;
    color: var(--text-primary);
    margin-block: 10px;
    & > span {
      color: var(--status-errorDark);
    }
  }
  & > div {
    display: flex;
    gap: 15px;
  }
}
.row1 {
  align-items: end;
  border-bottom: 1px solid var(--border-table);
  & span {
    color: var(--text-primary);
    margin-bottom: 15px;
    display: inline-block;
    &.info-title {
      color: var(--text-secondary);
      margin-right: 10px;
    }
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
  color: var(--text-primary);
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
  }
  & .select-button,
  & .reset-button {
    width: 75px;
    justify-content: center;
    margin: 0 10px;
    min-height: 30px;
    padding: 0;
  }
  & .reset-button {
    width: 32px;
    min-width: 32px;
  }
}
.action-btns {
  display: flex;
  justify-content: center;
  gap: 20px;
  height: 80px;
  padding: 15px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 10px;
  position: sticky;
  z-index: 9;
  width: 100%;
  bottom: 30px;
  background-color: var(--surface-overlay);
  .print-button {
    position: absolute;
    top: 15px;
    right: 15px;
    bottom: 15px;
  }
}
.modal-sh-complit .modal-sh-comlit__input {
  width: 100%;
}
* {
  overflow-wrap: anywhere;
}
.modal-content {
  min-height: calc(100vh - 194px);
}
.modal-sh-comlit__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}
:deep(.shCompit-textarea.input-yui-kit .input-yui-kit__input) {
  height: 150px;
}
:deep(.tooltip-yui-kit__hint) {
  --hint-width: 273px;
}
.attachment :deep(.drag-and-drop) {
  --background: var(--surface-overlay) !important;
}
</style>
<template>
  <ModalRight
    v-bind="props"
    class="modal-sh-complit"
    width="1420px"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @close="closeModal"
    @unmount-refresh="loadShipment"
  >
    <template #title>Отгрузка</template>
    <div id="modal-shComplit" class="modal-content">
      <div class="block" data-testid="ModalShComlit-HeadBlock">
        <div class="row1">
          <div>
            <span
              class="info-title"
              data-testid="ModalShComlit-Label-OrderNumber"
            >
              № заказа:
            </span>
            <span>{{ toShortText(state.numberOrder || '-', 40) }}</span>
          </div>
          <div>
            <span class="info-title" data-testid="ModalShComlit-Label-articl"
              >Артикул:
            </span>
            <span>{{ toShortText(state.articl || '-', 40) }}</span>
          </div>
          <div>
            <span class="info-title" data-testid="ModalShComlit-Label-OrderDate"
              >Дата заказа:
            </span>
            <span>{{ getLocalDate(state.dateOrder, '-') }}</span>
          </div>
          <div>
            <span
              class="info-title"
              data-testid="ModalShComlit-Label-ActualShipmentDate"
              >Дата плановой отгрузки:
            </span>
            <span>{{ getLocalDate(state.dateShipments, '-') }}</span>
          </div>
        </div>
        <div class="row2">
          <div>
            <YBaseFilter
              v-model="defaultOptionResponsible"
              class="editor__information-responsible"
              default-option="Не выбран"
              title="Исполняющий:"
              is-search
              :data-testid="`${props.dataTestid}-SelectFilter-creater`"
              :options="unwrapTitle(state.getUsers)"
              @change="val => filterUsers(val, 'createrUser')"
            />
          </div>
          <div>
            <YBaseFilter
              v-model="defaultOptionResponsible"
              class="editor__information-responsible"
              default-option="Не выбран"
              title="Ответственный:"
              is-search
              :data-testid="`${props.dataTestid}-SelectFilter-Responsible`"
              :options="unwrapTitle(state.getUsers)"
              @change="val => filterUsers(val, 'responsibleUser')"
            />
          </div>
          <div>
            <span data-testid="ModalShComlit-Label-ActualShipmentDate"
              >Дата фактической отгрузки:
            </span>
            <YCalendar
              data-testid="ModalShComlit-DatePicter-ActualShipmentDate"
              is-small
              :set-date="state.dateShipmentsFakt"
              @change="val => (state.dateShipmentsFakt = val)"
            />
          </div>
        </div>
        <div class="row3">
          <div>
            <span data-testid="ModalShComlit-Label-TransportCompany"
              >Транспортная компания:
            </span>
            <span
              v-if="state.selectedCompany"
              class="link"
              data-testid="ModalShComlit-Label-TransportCompanyName"
              @click="state.openModalCompany = true"
              >{{ toShortText(state.selectedCompany?.name, 50) }}</span
            >
            <YButton
              class="select-company-button"
              data-testid="ModalShComlit-Label-SelectCompanyButton"
              size="small"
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
          <span>*</span>Заказы с нулевым требованием по заказу не будут включены
          в отгрузку
        </p>
        <div class="table-scroll" data-testid="ModalShComlit-TableScroll">
          <YTable
            v-if="state.shipments"
            class="shipments-table"
            data-testid="ModalShComlit-Table"
          >
            <template #colspan>
              <!-- № -->
              <col style="width: 40px" />
              <!-- Наименование изделия -->
              <col style="width: 180px" />
              <!-- Потребность по заказам покупателя -->
              <col style="width: 80px" />
              <!-- Отгруженное кол-во -->
              <col style="width: 80px" />
              <!-- Кол-во к отгрузке -->
              <col style="width: 80px" />
              <!-- Свободное кол-во -->
              <col style="width: 80px" />
              <!-- Основание -->
              <col style="width: 120px" />
              <!-- Покупатель -->
              <col style="width: 140px" />
              <!-- Потребность к отгрузке -->
              <col style="width: 80px" />
              <!-- Артикул -->
              <col style="width: 100px" />
              <!-- Дата плановой отгрузки -->
              <col style="width: 80px" />
              <!-- ФИО сборщика -->
              <col style="width: 120px" />
              <!-- ФИО контроль -->
              <col style="width: 120px" />
            </template>
            <template #head>
              <YHeadTableRow data-testid="ModalShComlit-TableHeadRow">
                <YTableTh data-testid="ModalShComlit-TableHead-number">
                  №
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-ProductName">
                  Наименование изделия
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-Quantity">
                  <YTooltip
                    class="modal-sh-comlit__tooltip"
                    data-testid="ModalShComlit-TableHead-Quantity-Tooltip"
                    hint="Потребность по заказам покупателя"
                    position="top-right"
                  >
                    Потребность по заказам покупателя
                  </YTooltip>
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-Shipped">
                  Отгруженное кол-во
                </YTableTh>
                <YTableTh
                  data-testid="ModalShComlit-TableHead-Need-By-Shipment"
                >
                  Кол-во к отгрузке
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-FreeQuantity">
                  Свободное кол-во
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-Base">
                  Основание
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-Buyer">
                  Покупатель
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-NeedForShipment">
                  Потребность к отгрузке
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-FabricNumber">
                  Артикул
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-ShipmentDate">
                  Дата плановой отгрузки
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-Executor">
                  ФИО сборщика
                </YTableTh>
                <YTableTh data-testid="ModalShComlit-TableHead-Controller">
                  ФИО контроль
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="(shipmentShildren, index) of state.childrens"
                :key="shipmentShildren.id"
                v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
                :data-testid="`ModalShComlit-TableBodyChildRow${shipmentShildren.id}`"
                @dblclick="openComplectation(shipmentShildren)"
              >
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-ProductName"
                >
                  {{ index + 1 }}
                </YTableTd>
                <!-- Наименование изделия -->
                <YTableTd
                  v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
                  data-testid="ModalShComlit-TableBodyChild-Complectation"
                  @click="handleClickOnProduct(shipmentShildren?.product?.id)"
                >
                  <TableNameCell
                    :attention="shipmentShildren?.product?.attention"
                    :description="shipmentShildren?.product?.description"
                    :discontinued="shipmentShildren?.product?.discontinued"
                    :is-link="Boolean(shipmentShildren?.product?.name)"
                  >
                    {{ shipmentShildren?.product?.name || 'Нет комплектации' }}
                  </TableNameCell>
                </YTableTd>
                <!-- Заказано всего -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-Quantity"
                >
                  {{ shipmentShildren?.kol + shipmentShildren?.shipped }}
                </YTableTd>
                <!-- Отгруженное кол-во -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-Shipped"
                >
                  {{ shipmentShildren?.shipped }}
                </YTableTd>
                <!-- Кол-во к отгрузке -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-NeedByShipment"
                  @dblclick.stop
                >
                  <YInputNumber
                    v-model="shipmentShildren.countToShipp"
                    class="minor modal-sh-comlit__input"
                    data-testid="ModalShComlit-TableBody-NeedByShipmentInput"
                    size="small"
                    is-integer
                    :disabled="!shipmentShildren.countToShipp"
                    :max="
                      Math.min(
                        shipmentShildren.product?.quantity || 0,
                        shipmentShildren.kol
                      )
                    "
                    :min="!shipmentShildren.countToShipp ? 0 : 1"
                  />
                </YTableTd>
                <!-- Свободное кол-во -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-FreeQuantity"
                >
                  {{ readyShipments(shipmentShildren) }}
                </YTableTd>
                <!-- Основание -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-Base"
                  style="width: 50px; word-break: break-all"
                  @click="openDocuments(shipmentShildren)"
                >
                  <span
                    :class="{
                      link: !!shipmentShildren.base,
                      'break-all': true
                    }"
                    >{{ toShortText(shipmentShildren.base || '-', 50) }}</span
                  >
                </YTableTd>
                <!-- Покупатель -->
                <YTableTd
                  v-permission-disabled="COMPANIES_VIEW_PERMISSION"
                  data-testid="ModalShComlit-TableBodyChild-Buyer"
                  @click="openCompany(shipmentShildren?.company?.id)"
                >
                  <span
                    :class="{
                      link: !!shipmentShildren?.company?.name,
                      'break-all': true
                    }"
                    >{{
                      toShortText(shipmentShildren?.company?.name || '-')
                    }}</span
                  >
                </YTableTd>
                <!-- Потребность к отгрузке -->
                <YTableTd>
                  <div
                    class="td-flex"
                    :data-testid="`ModalShComlit-TableBodyChild-NeedForShipment`"
                  >
                    <TableProgressCell
                      :percent="shipmentShildren?.lvl_complectation || 0"
                    />
                  </div>
                </YTableTd>
                <!-- Артикул -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-FabricNumber"
                >
                  {{ shipmentShildren?.product?.articl || '-' }}
                </YTableTd>
                <!-- Дата плиновой отгрузки -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-ShipmentDate"
                >
                  {{ getLocalDate(shipmentShildren.date_shipments, '-') }}
                </YTableTd>
                <!-- ФИО сборщик -->
                <YTableTd data-testid="ModalShComlit-TableBodyChild-Executor">
                  <div class="center_block">
                    <span
                      v-if="!!shipmentShildren?.builder?.login"
                      v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                      class="link left"
                      @click="handleOpenProfile(shipmentShildren?.builder?.id)"
                    >
                      {{ shipmentShildren?.builder?.login }}
                    </span>
                    <YButton
                      v-else
                      class="select-button"
                      size="small"
                      type="secondary"
                      @click.stop="selectUser('executor', shipmentShildren.id)"
                    >
                      Выбрать
                    </YButton>
                    <YButton
                      v-if="!!shipmentShildren?.builder?.login"
                      class="reset-button"
                      size="small"
                      type="secondary"
                      @click.stop="shipmentShildren['builder'] = null"
                    >
                      <YIcon height="18" name="reset" width="18" />
                    </YButton>
                  </div>
                </YTableTd>
                <!-- ФИО Контроль -->
                <YTableTd data-testid="ModalShComlit-TableBodyChild-Executor">
                  <div class="center_block">
                    <span
                      v-if="!!shipmentShildren?.controller?.login"
                      v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                      class="link left"
                      @click="
                        handleOpenProfile(shipmentShildren?.controller?.id)
                      "
                    >
                      {{ shipmentShildren?.controller?.login }}
                    </span>
                    <YButton
                      v-else
                      class="select-button"
                      size="small"
                      type="secondary"
                      @click.stop="
                        selectUser('controller', shipmentShildren.id)
                      "
                    >
                      Выбрать
                    </YButton>
                    <YButton
                      v-if="!!shipmentShildren?.controller?.login"
                      class="reset-button"
                      size="small"
                      type="secondary"
                      @click.stop="shipmentShildren['controller'] = null"
                    >
                      <YIcon height="18" name="reset" width="18" />
                    </YButton>
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </div>
      <div class="flex">
        <div class="block">
          <h3 class="shCompit-title">Медиа файлы</h3>
          <AttachFileComponent
            v-model="state.documentsData"
            class="attachment"
            editable
            horizontal
          />
        </div>
        <div
          class="description-section"
          data-testid="ModalShComlit-NoteSection"
        >
          <h3 class="shCompit-title" data-testid="ModalShComlit-Title-Note">
            Описание/Примечание
          </h3>
          <YTextarea
            v-model="state.description"
            class="minor shCompit-textarea"
            data-testid="ModalShComlit-Input-Note"
            maxlength="250"
            placeholder="Введите примечание"
          />
        </div>
      </div>
    </div>
    <div class="action-btns" data-testid="ModalShComlit-ButtonControl">
      <YButton
        data-testid="ModalShComlit-Button-Cancel"
        type="outline"
        @click="closeModal(false)"
      >
        Отменить
      </YButton>
      <YTooltip
        hint="Вы не можете отгрузить заказ. Нет свободных изделий к отгрузке"
        position="top-left"
        size="small"
        :is-can-show="state.hasAccess && !state.isReadyForShipping"
      >
        <YButton
          v-permission-disabled="WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create"
          data-testid="ModalShComlit-Button-Ship"
          :disabled="!state.isReadyForShipping"
          @click="save"
        >
          Отгрузить
        </YButton>
      </YTooltip>
      <YButton
        class="print-button"
        type="outline"
        :data-testid="`${props.dataTestid}-Button-Print`"
        @click="printModal"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="printer" width="16" />
        </template>
        Печать
      </YButton>
    </div>
    <ModalComplect
      :data-testid="`ModalShComlit-ModalKomplect${state.selectShipment?.id}`"
      :open="state.showComplectModal"
      :shipment-id="state.selectShipment?.id"
      @close="unmountCloseModal"
    />
    <ModalListUser
      v-if="state.showModalUser"
      :data-testid="`ModalShComlit-ModalListUser`"
      :get-one="true"
      :open-modal="state.showModalUser"
      :users-list="state.responsibleUser?.id ? [state.responsibleUser.id] : []"
      @close="unmountCloseModal"
      @unmount="unmountUserModal"
    />
    <ModalListBuyer
      v-if="state.showCompanyModal"
      :data-testid="`${props.dataTestid}-ModalListCompany`"
      :default-buyer="state.selectedCompany"
      @change="selectCompany"
      @unmount="unmountCloseModal"
    />
    <ModalCompany
      :id="state.selectedCompany?.id"
      view-only
      :data-testid="`${props.dataTestid}-ModalCompany`"
      :open="state.openModalCompany"
      @close="unmountCloseModal"
    />
    <ModalCompany
      :id="state.selectedCopmanyId"
      view-only
      :data-testid="`${props.dataTestid}-ModalCompany`"
      :open="!!state.selectedCopmanyId"
      @close="unmountCloseModal"
    />
    <ModalProduct
      :id="state.selectedProductId"
      :data-testid="`${props.dataTestid}-ModalProduct`"
      :open="state.isShowProductModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalOpenFile
      :open="state.isShowFileModal"
      :parametrs="{ id: state.selectedDocumentId }"
      @unmount-close="unmountCloseModal"
    />
    <Loader v-if="state.loader" data-testid="ModalShComlit-Loader" />
  </ModalRight>
</template>
<script setup lang="ts">
/** * [TemplateDiscovery]: * Склад Задачи на отгрузку * [DiscoveryConditions]: * Кликнул на " Отгрузить" */import ModalListUser from '@/components/Users/ModalListUser';import { isAbortError, showMessage, toShortText, unwrapTitle } from '@/utils';import { isClientError } from '@pksep/reqi';import { computed, reactive, ref, watch } from 'vue';import { usePermissionsStore } from '@/stores/permissions';import { useShipmentStore } from '@/stores/shipments';import {  dateToTimestampFormat,  ModelCompany,  openInNewTab} from '@pksep/zod-shared';import {  COMPANIES_VIEW_PERMISSION,  EMPLOYEES_VIEW_PERMISSION,  PRODUCTS_VIEW_PERMISSION} from '@/utils/permissions/permission-policies';import { IModalShComlitProps } from './interfaces/interfaces';import ModalRight from '@/UI/ModalRight.vue';import { useUsersStore } from '@/stores/users';import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';import ModalCompany from '@/components/Company/ModalCompany.vue';import print from 'print-js';import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';import { useRouter } from 'vue-router';import ModalComplect from '@/components/IssueShipment/ModalComplect.vue';import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';import TableNameCell from '@/UI/Table/TableNameCell.vue';import { getLocalDate } from '@/utils/date/date-to-locale';import TableProgressCell from '@/UI/Table/TableProgressCell.vue';import { WAREHOUSE_SHIPPING_TASKS_PERMISSIONS } from '@/utils/permissions/permission-policies';const shipmentsStore = useShipmentStore();const permissionsStore = usePermissionsStore();const usersStore = useUsersStore();const router = useRouter();const emits = defineEmits(['close']);const defaultOptionResponsible = ref(null);const props = withDefaults(defineProps<IModalShComlitProps>(), {});const state = reactive({  openModal: false,  docFiles: [],  selectShippedId: null,  showModalFiles: false,  isChangeFolderFile: false,  showComplectModal: false,  showModalUser: false,  shipments: null,  isFetchError: false,  dateOrder: new Date().toLocaleDateString('ru-RU'),  articl: '',  numberOrder: '',  dateShipments: new Date().toLocaleDateString('ru-RU'),  fabricNumber: '',  description: '',  nameCheck: '',  responsibleUser: null,  createrUser: null,  typeOpen: '',  loader: false,  dateCreate: new Date().toLocaleDateString('ru-RU'),  childrens: [],  lastFormData: null,  selectShipment: null,  documentsData: [],  dateShipmentsFakt: new Date(),  showCompanyModal: false,  isShowFileModal: false,  selectedProductId: null,  selectedDocumentId: null,  selectedCopmanyId: null,  selectedCompany: null,  isShowProductModal: false,  openModalCompany: false,  getUsers: computed(() => usersStore.getUsers),  hasAccess: computed(() =>    permissionsStore.can(      WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create.resource,      WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create.action    )  ),  isReadyForShipping: computed((): boolean =>    state.childrens.some(element => Boolean(element.countToShipp))  )});const unmountCloseModal = (): void => {  state.isShowProductModal = false;  state.isShowFileModal = false;  state.showComplectModal = false;  state.showCompanyModal = false;  state.showModalFiles = false;  state.showModalUser = false;  state.openModalCompany = false;  state.selectedCopmanyId = null;  state.selectedProductId = null;};const closeModal = (changed = false): void => {  emits('close', changed);  state.dateShipmentsFakt = new Date();  state.loader = false;};const unmountUserModal = data => {  if (!data) return false;  const shipmentInedx = state.childrens.findIndex(    shippedShipment => shippedShipment.id === state.selectShippedId  );  if (shipmentInedx !== -1) {    state.childrens[shipmentInedx][      state.typeOpen === 'executor' ? 'builder' : 'controller'    ] = data;  }  state.selectShippedId = null;  state.typeOpen = '';};const handleOpenProfile = (id: number): void => {  // Не открываем профиль без права просмотра сотрудников.  if (!permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)) return;  const route = router.resolve({    name: 'profile',    params: {      id    }  });  openInNewTab(route.fullPath);};const handleClickOnProduct = (id?: number): void => {  if (!id) return;  // Не открываем карточку изделия без права просмотра базы изделий.  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;  state.selectedProductId = id;  state.isShowProductModal = true;};/** Открывает карточку компании при наличии права просмотра компаний. */const openCompany = (companyId?: number): void => {  // Не меняем состояние модалки для запрещённой роли или пустой компании.  if (!companyId || !permissionsStore.canRequirement(COMPANIES_VIEW_PERMISSION))    return;  state.selectedCopmanyId = companyId;};const filterUsers = (  val: string,  type: 'createrUser' | 'responsibleUser'): void => {  state[type] = state.getUsers.find(item => item.login === val);};const update = () => {  state.dateOrder = state.shipments.date_order;  state.numberOrder = state.shipments.number_order;  state.articl = state.shipments?.product?.articl;  state.dateShipments = new Date(state.shipments.date_shipments);  state.fabricNumber = state.shipments?.product?.designation;  state.selectedCompany = null;};const openComplectation = shipment => {  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;  state.showComplectModal = true;  state.selectShipment = shipment;};const selectUser = (  type: 'executor' | 'controller',  shipmentId: number): void => {  state.typeOpen = type;  state.selectShippedId = shipmentId;  state.showModalUser = true;};const save = async () => {  const child = state.childrens    .map(el => ({      id: el.id,      shipped: el.countToShipp,      builderId: el.builder?.id || null,      controllerId: el.controller?.id || null    }))    .filter(shipmentChildren => shipmentChildren.shipped);  await fetchSave(child, child[0]);};const fetchSave = async (child = [], shId = state.shipments.id) => {  if (!shId) return showMessage('', 'Выберите задачу, ошибка в ID', 'w');  const formData = new FormData();  formData.append('dateOrder', state.dateOrder);  formData.append('numberOrder', state.numberOrder);  formData.append('dateShipments', dateToTimestampFormat(state.dateShipments));  formData.append(    'dateShipmentsFakt',    dateToTimestampFormat(state.dateShipmentsFakt)  );  formData.append('fabricNumber', state.fabricNumber);  formData.append('description', state.description);  formData.append('nameCheck', state.nameCheck);  formData.append('dateCreate', state.dateCreate);  formData.append('companyId', state.selectedCompany?.id || '');  // formData.append('shipments_id', shId);  formData.append('responsibleUserId', state.responsibleUser?.id || '');  formData.append('createrUserId', state.createrUser?.id || '');  formData.append('childrens', JSON.stringify(child));  formData.append('docs', JSON.stringify(state.documentsData.map(d => d.id)));  state.loader = true;  const saveResult = await shipmentsStore.fetchCreateShComplit(formData);  state.loader = false;  if (saveResult) {    shipmentsStore.setStatusShipments(shId);    showMessage('', 'Отгрузка произошла успешно ' + state.numberOrder, 's');    closeModal(true);  } else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');  closeModal();};const openDocuments = async shipments => {  if (!shipments.id || !shipments.base) return;  if (shipments.documents && shipments.documents.length) {    for (const doc of shipments.documents) {      if (doc.name == shipments.base) {        state.selectedDocumentId = doc.id;        state.isShowFileModal = true;        return;      }    }  }};const readyShipments = sh => {  if (!sh?.product) return 0;  return sh.product.quantity;};const selectCompany = (company: ModelCompany) => {  state.selectedCompany = company;};/** Загружает основную отгрузку модального окна. */const loadShipment = async (): Promise<boolean> => {  // Не выполняем запрос без идентификатора отгрузки.  if (!props.shipmentsId) return false;  // Сохраняем текущие данные для восстановления после ошибки обновления.  const previousChildren = state.childrens;  // Сбрасываем ошибку перед повторным запросом.  state.isFetchError = false;  state.loader = true;  try {    // Выполняем основной запрос модального окна.    const shipment = await shipmentsStore.fetchAllShipmentsById(      props.shipmentsId    );    if (!shipment) {      state.isFetchError = true;      return false;    }    state.childrens = [shipment];    return true;  } catch (error) {    // Восстанавливаем последние успешно загруженные данные.    state.childrens = previousChildren;    // Отменённый запрос не отображаем как ошибку.    if (isAbortError(error)) return false;    state.isFetchError = true;    // Сообщение показываем только для клиентской ошибки.    if (isClientError(error)) {      showMessage('', error.message, 'e');      return false;    }    throw error;  } finally {    // Всегда завершаем состояние загрузки.    state.loader = false;  }};watch(  () => props.open,  async () => {    if (props.open) {      if (!props.shipmentsId) {        return closeModal();      }      state.childrens = [];      try {        // Список пользователей является вспомогательными данными формы.        await usersStore.getAllUsers({ light: true, checkedCache: false });        // При отсутствии переданных строк загружаем основную отгрузку.        if (!props.selectedShipments?.length && !(await loadShipment())) return;        if (props.selectedShipments?.length) {          state.childrens = props.selectedShipments;        }        state.childrens = state.childrens.map(children => {          const quantityToShipp = children.kol;          return {            ...children,            countToShipp:              children.product.quantity < quantityToShipp                ? children.product.quantity                : quantityToShipp          };        });        state.shipments = state.childrens[0];        update();        state.openModal = true;      } catch (error) {        // Отменённый вспомогательный запрос не отображаем как ошибку.        if (isAbortError(error)) return;        // Сообщение показываем только для клиентской ошибки.        if (isClientError(error)) {          showMessage('', error.message, 'e');          return;        }        throw error;      }    } else {      // При закрытии сбрасываем ошибку основной загрузки.      state.isFetchError = false;    }  },  { immediate: true });const printModal = (): void => {  print({    printable: 'modal-shComplit',    type: 'html',    targetStyles: ['*'],    documentTitle: 'Отгрузка',    font_size: '10pt',    style: `      @media print {        * {          overflow: visible !important;          height: auto !important;        }        body {          zoom: 0.8;        }      }    `  });};
</script>
<style scoped>
.block {
  margin-bottom: 20px;
  & > p {
    font-size: 14px;
    color: var(--text-primary);
    margin-block: 10px;
    & > span {
      color: var(--status-errorDark);
    }
  }
  & > div {
    display: flex;
    gap: 15px;
  }
}
.row1 {
  align-items: end;
  border-bottom: 1px solid var(--border-table);
  & span {
    color: var(--text-primary);
    margin-bottom: 15px;
    display: inline-block;
    &.info-title {
      color: var(--text-secondary);
      margin-right: 10px;
    }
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
  color: var(--text-primary);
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
  }
  & .select-button,
  & .reset-button {
    width: 75px;
    justify-content: center;
    margin: 0 10px;
    min-height: 30px;
    padding: 0;
  }
  & .reset-button {
    width: 32px;
    min-width: 32px;
  }
}
.action-btns {
  display: flex;
  justify-content: center;
  gap: 20px;
  height: 80px;
  padding: 15px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 10px;
  position: sticky;
  z-index: 9;
  width: 100%;
  bottom: 30px;
  background-color: var(--surface-overlay);
  .print-button {
    position: absolute;
    top: 15px;
    right: 15px;
    bottom: 15px;
  }
}
.modal-sh-complit .modal-sh-comlit__input {
  width: 100%;
}
* {
  overflow-wrap: anywhere;
}
.modal-content {
  min-height: calc(100vh - 194px);
}
.modal-sh-comlit__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}
:deep(.shCompit-textarea.input-yui-kit .input-yui-kit__input) {
  height: 150px;
}
:deep(.tooltip-yui-kit__hint) {
  --hint-width: 273px;
}
.attachment :deep(.drag-and-drop) {
  --background: var(--surface-overlay) !important;
}
</style>
