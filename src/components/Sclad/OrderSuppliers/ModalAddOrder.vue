<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddOrder-SupplierOrderCreationModal-CloseOverlay"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddOrder-SupplierOrderCreationModal-Content"
    >
      <div
        :style="hiddens"
        data-testid="ModalAddOrder-SupplierOrderCreationModal-Hiddens"
      >
        <h3 data-testid="ModalAddOrder-SupplierOrderCreationModal-Heading">
          Создание заказа поставщика
        </h3>

        <SelectTypeObject
          :typeComing="state.typeComing"
          :key="state.typeComing"
          @unmount="e => (state.typeComing = e)"
          data-testid="ModalAddOrder-SupplierOrderCreationModal-SelectTypeObject"
        />
        <div
          class="block header_block"
          data-testid="ModalAddOrder-SupplierOrderDetails"
        >
          <div data-testid="ModalAddOrder-SupplierOrderDetails-Root">
            <span data-testid="ModalAddOrder-SupplierOrderDetails-SupplierLabel"
              >Поставщик:
            </span>
            <p
              v-if="state.typeComing === 'Поставщики'"
              data-testid="ModalAddOrder-SupplierOrderDetails-ProviderInput"
            >
              <input
                type="text"
                :value="state.provider ? state.provider.name : ''"
                data-testid="ModalAddOrder-SupplierOrderDetails-ProviderInputField"
              />
              <button
                class="btn-small"
                @click="addProvider"
                data-testid="ModalAddOrder-SupplierOrderDetails-ChooseProviderButton"
              >
                Выбрать
              </button>
            </p>
            <p
              v-else
              style="font-weight: bold"
              data-testid="ModalAddOrder-SupplierOrderDetails-TypeComingDisplay"
            >
              {{ state.typeComing }}
            </p>
          </div>
          <button
            class="btn"
            @click="state.typeComing = ''"
            data-testid="ModalAddOrder-SupplierOrderDetails-ChangeSelectionButton"
          >
            Изменить выбор
          </button>
        </div>

        <!-- Приход от поставщиков -->
        <div
          v-if="state.typeComing === 'Поставщики'"
          data-testid="ModalAddOrder-SupplierOrderDetails-SupplierIncoming"
        >
          <div
            class="block two_header"
            data-testid="ModalAddOrder-SupplierOrderDetails-TwoHeaderBlock"
          >
            <p
              data-testid="ModalAddOrder-SupplierOrderDetails-CheckNumberAndAmount"
            >
              <span
                data-testid="ModalAddOrder-SupplierOrderDetails-CheckNumberLabel"
                >№ Счета:
              </span>
              <input
                type="text"
                v-model="state.numberCheck"
                data-testid="ModalAddOrder-SupplierOrderDetails-CheckNumberInput"
              />
              <span
                data-testid="ModalAddOrder-SupplierOrderDetails-CheckAmountLabel"
                >Сумма счета, руб:</span
              >
              <input
                type="text"
                v-model="state.count"
                data-testid="ModalAddOrder-SupplierOrderDetails-CheckAmountInput"
              />
            </p>
            <p
              data-testid="ModalAddOrder-SupplierOrderDetails-ExpectedArrivalAndVAT"
            >
              <span
                data-testid="ModalAddOrder-SupplierOrderDetails-ExpectedArrivalLabel"
                >Планируемая дата прихода:</span
              >
              <DatePicterCustom
                :key="state.date_shipments"
                @unmount="unmount_date_picters"
                :dateStart="state.date_shipments"
                data-testid="ModalAddOrder-SupplierOrderDetails-ExpectedArrivalDatePicter"
              />
              <span data-testid="ModalAddOrder-SupplierOrderDetails-VATLabel"
                >НДС %:
              </span>
              <input
                type="text"
                v-model="state.nds"
                data-testid="ModalAddOrder-SupplierOrderDetails-VATInput"
              />
            </p>
          </div>
          <div
            class="block"
            style="padding: 5px"
            v-if="!props.only_view"
            data-testid="ModalAddOrder-SupplierOrderDetails-UploadInvoice"
          >
            <p
              style="margin: 5px"
              data-testid="ModalAddOrder-SupplierOrderDetails-UploadInvoiceLabel"
            >
              <label
                for="docsFileSelected"
                class="btn-small btn_file"
                data-testid="ModalAddOrder-SupplierOrderDetails-UploadInvoiceLabelBtn"
                >Загрузить счет</label
              >
              <input
                id="docsFileSelected"
                @change="e => addDock(e)"
                type="file"
                style="display: none"
                required
                multiple
                data-testid="ModalAddOrder-SupplierOrderDetails-UploadInvoiceFileInput"
              />
              <span
                class="active"
                @click="openFiles()"
                data-testid="ModalAddOrder-SupplierOrderDetails-UploadedFileName"
                >{{ state.nameCheck }}</span
              >
            </p>
          </div>
          <div data-testid="ModalAddOrder-SupplierOrderDetails-DeficitMaterial">
            <h3
              data-testid="ModalAddOrder-SupplierOrderDetails-DeficitMaterialHeading"
            >
              Дефицитный материал
            </h3>
            <TableObjects
              @unmount="unmount_table"
              data-testid="ModalAddOrder-SupplierOrderDetails-DeficitMaterialTableObjects"
            />
          </div>
          <div
            class="btn-control"
            v-if="state.hasAcess && !props.only_view"
            data-testid="ModalAddOrder-SupplierOrderDetails-AddToSupplierButtonContainer"
          >
            <button
              class="btn-small btn-add"
              @click="pushMaterial"
              data-testid="ModalAddOrder-SupplierOrderDetails-AddToSupplierButton"
            >
              Добавить к поставщику
            </button>
          </div>

          <div
            class="table_material_provider scroll-table"
            data-testid="ModalAddOrder-SupplierOrderDetails-ProvidedMaterialList"
          >
            <h3
              data-testid="ModalAddOrder-SupplierOrderDetails-ProvidedMaterialHeading"
            >
              Список поставляемого поставщиком
            </h3>
            <TableMaterialFilter
              :id_product="state.idProduct"
              :key="state.tableKey"
              :is_empty="state.isEmpty"
              @unmount_material="selectDeficitMaterial"
              data-testid="ModalAddOrder-SupplierOrderDetails-ProvidedMaterialTableFilter"
            />
          </div>

          <div
            class="btn-control"
            v-if="state.hasAcess && !props.only_view"
            data-testid="ModalAddOrder-SupplierOrderDetails-AddToSupplierButtonContainer2"
          >
            <button
              class="btn-small btn-add"
              @click="pushMaterial"
              data-testid="ModalAddOrder-SupplierOrderDetails-AddToSupplierButton2"
            >
              Добавить к поставщику
            </button>
          </div>

          <div
            data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositions"
          >
            <h3
              class="link_h3"
              @click="newPosition"
              data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsHeading"
            >
              Выбранные позиции
            </h3>
            <div
              class="table-scroll"
              data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableScroll"
            >
              <table
                data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTable"
              >
                <thead
                  data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeader"
                >
                  <tr>
                    <th
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeaderDesignation"
                    >
                      Обозначение
                    </th>
                    <th
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeaderName"
                    >
                      Наименование
                    </th>
                    <th
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeaderUnit"
                    >
                      ЕИ
                    </th>
                    <th
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeaderQuantity"
                    >
                      Кол-во
                    </th>
                    <th
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeaderSum"
                    >
                      Сумма, руб (за шт.)
                    </th>
                    <th
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeaderNote"
                    >
                      Примечание
                    </th>
                    <th
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableHeaderType"
                    >
                      Тип
                    </th>
                  </tr>
                </thead>
                <tbody
                  data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableBody"
                >
                  <tr
                    v-for="(pos, inx) of state.positionLists"
                    :key="pos.id"
                    class="td-row"
                    @click="setSelected(pos)"
                    :data-testid="`ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRow${pos.id}`"
                  >
                    <td
                      @keyup="
                        e =>
                          editDesignation(
                            inx,
                            (e.target as HTMLElement).innerText
                          )
                      "
                      contenteditable="true"
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRowDesignation"
                    >
                      {{ pos.designation }}
                    </td>
                    <td>{{ pos.name }}</td>
                    <td class="center">
                      <select
                        class="select-small"
                        v-model="pos.units_type"
                        v-if="pos?.units_measurement"
                        data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRowUnit"
                      >
                        <option
                          v-for="item of pos.units_measurement"
                          :key="item.id"
                          :value="item.units_type"
                          :data-testid="`ModalAddOrder-SupplierOrderDetails${pos.id}-SelectedPositionsTableRowUnitOption${item.id}`"
                        >
                          {{ returnEzNames(item.units_type) }}
                        </option>
                      </select>
                      <span
                        v-else
                        :value="pos.units_type"
                        v-text="returnEzNames(pos.units_type)"
                        data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRowUnitSpan"
                      ></span>
                    </td>
                    <td
                      @keyup="
                        e => editKol(inx, (e.target as HTMLElement).innerText)
                      "
                      @click="editKol(inx, null)"
                      contenteditable="true"
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRowQuantity"
                    >
                      {{ pos.kol }}
                    </td>
                    <td
                      class="tooltip"
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRowSum"
                    >
                      <input
                        type="number"
                        @change="
                          e =>
                            editSum(inx, (e.target as HTMLInputElement).value)
                        "
                        @click="editSum(inx, null)"
                        min="0"
                        :value="pos.sum"
                        data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRowSumInput"
                      />
                      <span class="tooltiptext" contenteditable="false">{{
                        Number(pos.kol) * Number(pos.sum)
                      }}</span>
                    </td>
                    <td
                      @keyup="
                        e =>
                          editDescription(
                            inx,
                            (e.target as HTMLElement).innerText
                          )
                      "
                      contenteditable="true"
                      data-testid="ModalAddOrder-SupplierOrderDetails-SelectedPositionsTableRowNote"
                    >
                      {{ pos.description }}
                    </td>
                    <td>{{ returnTypePositions(pos.type) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div
              class="btn-control"
              v-if="state.hasAcess && !props.only_view"
              data-testid="ModalAddOrder-SupplierOrderDetails-ClearButtonsContainer"
            >
              <button
                class="btn-small"
                @click="clear"
                data-testid="ModalAddOrder-SupplierOrderDetails-ClearButton"
              >
                Очистить
              </button>
              <button
                class="btn-small"
                @click="clearToSelect"
                data-testid="ModalAddOrder-SupplierOrderDetails-RemoveSelectedButton"
              >
                Удалить выбранное
              </button>
            </div>
            <h3 data-testid="ModalAddOrder-SupplierOrderDetails-NoteHeading">
              Примечание
            </h3>
            <textarea
              maxlength="250"
              class="textarea"
              v-model="state.description"
              data-testid="ModalAddOrder-SupplierOrderDetails-NoteTextarea"
            ></textarea>
          </div>
        </div>

        <!-- Изделия, Сборки и Детали -->
        <div
          v-if="state.typeComing !== 'Поставщики'"
          data-testid="ModalAddOrder-ProductionTable-Container"
        >
          <p data-testid="ModalAddOrder-ProductionTable-SelectedCount">
            <strong>Выбрано: </strong>
            {{ state.selectScladObject.length }}
          </p>
          <div
            class="table-scroll"
            @scroll="callPagination"
            data-testid="ModalAddOrder-ProductionTable-ScrollContainer"
          >
            <table
              id="production_table"
              data-testid="ModalAddOrder-ProductionTable-Table"
            >
              <thead
                class="fixed_table"
                data-testid="ModalAddOrder-ProductionTable-TableHeader"
              >
                <tr data-testid="ModalAddOrder-ProductionTable-HeaderRow">
                  <th
                    style="cursor: pointer"
                    data-testid="ModalAddOrder-ProductionTable-SelectColumn"
                  >
                    <unicon name="check" fill="royalblue" width="20" />
                  </th>
                  <th data-testid="ModalAddOrder-ProductionTable-NumberColumn">
                    №
                  </th>
                  <th
                    data-testid="ModalAddOrder-ProductionTable-DesignationColumn"
                  >
                    Обозначение
                  </th>
                  <th data-testid="ModalAddOrder-ProductionTable-NameColumn">
                    Наименование
                  </th>
                  <th data-testid="ModalAddOrder-ProductionTable-OnScladColumn">
                    На складе
                  </th>
                  <th
                    data-testid="ModalAddOrder-ProductionTable-OrderedByCustomerColumn"
                  >
                    Заказано у покупателя
                  </th>
                  <th
                    data-testid="ModalAddOrder-ProductionTable-MinimumBalanceColumn"
                  >
                    Минимальный остаток
                  </th>
                  <th
                    data-testid="ModalAddOrder-ProductionTable-OrderedOnProductionColumn"
                  >
                    Заказано на производстве
                  </th>
                  <th
                    data-testid="ModalAddOrder-ProductionTable-YourQuantityColumn"
                  >
                    Свое кол-во
                  </th>
                  <th data-testid="ModalAddOrder-ProductionTable-OrdersColumn">
                    Заказы
                  </th>
                </tr>
                <tr
                  id="search"
                  data-testid="ModalAddOrder-ProductionTable-SearchRow"
                >
                  <th colspan="10">
                    <Search
                      :placeholder="'Поиск по Обозначению и Наименованию'"
                      @unmount="keySearch"
                      data-testid="ModalAddOrder-ProductionTable-SearchInput"
                    />
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalAddOrder-ProductionTable-TableBody">
                <tr
                  v-for="(entity, inx) of state.getRemains"
                  :key="entity.id"
                  :class="`td-row ${entity.ban ? 'delete_operation' : ''}`"
                  :data-testid="`ModalAddOrder-ProductionTable-TableRow${entity.id}`"
                >
                  <td
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowSelectCell${entity.id}`"
                  >
                    <p
                      class="checkbox_block"
                      @click="el => addObjectToScad(entity, el.target)"
                      :data-testid="`ModalAddOrder-ProductionTable-TableRowCheckbox${entity.id}`"
                    ></p>
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowNumberCell${entity.id}`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    class="min_width-100"
                    @click="showProd(entity)"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowDesignationCell${entity.id}`"
                  >
                    {{ entity.designation }}
                  </td>
                  <td
                    class="td-row min_width-100"
                    @click="showProd(entity)"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowNameCell${entity.id}`"
                  >
                    {{ entity.name }}
                    <AlertTriangle
                      v-if="entity?.attention"
                      :text="entity?.description"
                    />
                    <DiscontinuedIcon v-if="entity.discontinued" />
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowOnScladCell${entity.id}`"
                  >
                    {{ entity.quantity }}
                  </td>
                  <!-- На складе -->
                  <td
                    class="center"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowOrderedByCustomerCell${entity.id}`"
                  >
                    {{ entity.shipments_kolvo }}
                  </td>
                  <!-- Заказано у покупателя -->
                  <td
                    class="center"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowMinimumBalanceCell${entity.id}`"
                  >
                    {{ entity.min_remaining }}
                  </td>
                  <!-- Минимальный остаток -->
                  <td
                    class="center"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowOrderedOnProductionCell${entity.id}`"
                  >
                    {{ entity.production_ordered }}
                  </td>
                  <!-- Заказано на производстве -->
                  <td
                    class="center min_width-50"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowYourQuantityCell${entity.id}`"
                  >
                    <input
                      class="min_width-50"
                      type="number"
                      @change="
                        el =>
                          changeCountForObject(
                            (el.target as HTMLInputElement).value,
                            entity
                          )
                      "
                      data-testid="ModalAddOrder-ProductionTable-TableRowYourQuantityInput"
                    />
                  </td>
                  <!-- Свое кол-во -->
                  <td
                    class="center"
                    :data-testid="`ModalAddOrder-ProductionTable-TableRowOrdersCell${entity.id}`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="showShipments(entity)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddOrder-ProductionTable-TableRowOrdersImage${entity.id}`"
                    />
                  </td>
                  <!-- Заказы -->
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          style="width: 35%"
          data-testid="ModalAddOrder-ProductionTable-ButtonControlContainer"
        >
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess && !props.only_view"
            data-testid="ModalAddOrder-ProductionTable-ButtonContainer"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalAddOrder-ProductionTable-CancelButton"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="save"
              data-testid="ModalAddOrder-ProductionTable-OrderButton"
            >
              Заказать
            </button>
          </div>
        </div>
      </div>
      <MiniLoader v-if="state.loader" />
    </div>
    <ModalAddFile
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :typeGetFile="'getfile'"
      :key="state.keyWhenModalGenerate"
      :data-testid="`ModalAddOrder-Modals-ModalAddFile${state.keyWhenModalGenerate}`"
    />

    <ModalProvider
      :key="state.keyProviderModal"
      v-if="state.allProvider.length"
      :allProvider="state.allProvider"
      :getProvider="true"
      @unmount="unmount_provider"
      :data-testid="`ModalAddOrder-Modals-ModalProvider${state.keyProviderModal}`"
    />

    <ModalNewPosition
      :key="state.keyPosition"
      v-if="state.showPosition"
      @unmount="unmount_position"
      :data-testid="`ModalAddOrder-Modals-ModalNewPosition${state.keyPosition}`"
    />

    <ModalOpenFile
      :parametrs="state.docFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ModalAddOrder-Modals-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />

    <ModalProduct
      v-if="state.parametrsObject && state.productModalKey"
      :id="state.parametrsObject"
      :key="state.productModalKey"
      :data-testid="`ModalAddOrder-Modals-ModalProduct${state.productModalKey}`"
    />

    <ModalCbed
      v-if="state.parametrsObject && state.cbedModalKey"
      :id="state.parametrsObject"
      :key="state.cbedModalKey"
      :data-testid="`ModalAddOrder-Modals-ModalCbed${state.cbedModalKey}`"
    />

    <ModalDetal
      v-if="state.parametrsObject && state.detalModalKey"
      :id="state.parametrsObject"
      :key="state.detalModalKey"
      :data-testid="`ModalAddOrder-Modals-ModalDetal${state.detalModalKey}`"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentsKey"
      :key="state.shipmentsKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :acess="state.hasAcess"
      :data-testid="`ModalAddOrder-Modals-ModalShipmentsToIzed${state.idForSchipment}`"
    />

    <ModalStartProduction
      :acess="state.hasAcess"
      :parametrs="state.paremetrsForStartProduction"
      :open="state.isShowStartModal"
      :data-testid="`ModalAddOrder-Modals-ModalStartProduction${state.isShowStartModal}`"
      @unmount-save="unmountStartProduction"
      @unmount-close="unmountCloseStartModal"
    />
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { useModal } from '@/extensions/use-modal';
import { random, toNumber } from 'lodash';
import SelectTypeObject from '@/components/Sclad/OrderSuppliers/SelectTypeObject.vue';
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import DatePicterCustom from '@/UI/DatePicter.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import TableObjects from '@/components/Sclad/MatEqInstrTechTable.vue';
import ModalProvider from '@/components/BaseProvider/ModalProvider.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import ModalNewPosition from '@/components/Sclad/ComingToSclad/ModalNewPosition.vue';
import TableMaterialFilter from '@/components/BaseProvider/TableMaterialFilter.vue';
import { reactive, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useScladStore } from '@/stores/sclad';
import { useDeficitStore } from '@/stores/deficit';
import { useCompanyStore } from '@/stores/company';
import { IModalAddOrderProps } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import {
  returnEzName,
  posToDeliveries,
  returnTypePosition,
  dateToTimestampFormat,
  IzdType,
  EnumCompanyType
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { useDeliveriesStore } from '@/stores/deliveries';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const companiesStore = useCompanyStore();
const deliveriesStore = useDeliveriesStore();
const deficitStore = useDeficitStore();
const materialStore = useMaterialStore();
const scladStore = useScladStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalAddOrderProps>(), {});
const emits = defineEmits(['unmount', 'unmountSave']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  searchString: '',
  page: 0,
  items: [],
  entityType: null,

  date_shipments: new Date().toLocaleString('ru-RU').split(',')[0],
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  isChangeFolderFile: false,
  nameCheck: '',
  formData: new FormData(),

  keyProviderModal: random(1, 999),
  allProvider: [],
  provider: null,
  numberCheck: '',
  nds: 20,
  count: 0,
  positionLists: [],
  description: '',

  selectedMaterial: null,

  selectMaterial: null,
  keyPosition: random(1, 999),
  showPosition: false,
  idProduct: null,
  tableKey: random(1, 999),
  isEmpty: false,

  detalModalKey: null,
  cbedModalKey: null,
  productModalKey: null,
  parametrsObject: null,

  typeComing: '',
  idForSchipment: null,
  typeForShipment: null,
  shipmentsKey: null,
  selectScladObject: [],

  paremetrsForStartProduction: null,
  isShowStartModal: false,

  loader: false,
  getAllMaterials: computed(() => materialStore.getAllMaterials),

  getRemains: computed(() => scladStore.getRemains),
  getRemainsCount: computed(() => scladStore.getRemainsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'orderingSuppliers',
      true
    )
  )
});

const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

const unmount_table = entity => {
  state.selectedMaterial = entity.entity;
};

const unmount_position = mat_l => {
  materialStore.clearCascheMaterial();
  deficitStore.fetchGetAllDeficitPPM();
  materialStore.getAllTypeMaterial();
  materialStore.getAllSubtypeMaterial();

  if (mat_l && mat_l.length) {
    for (const mat of mat_l) {
      state.selectedMaterial = mat.entity;
      state.selectedMaterial.type = mat.type;
      pushMaterial();
    }
  }
};

const unmount = (e: HTMLFormElement): void => {
  if (!e) return;

  state.formData = e.formData;
  if (state.formData.get('document'))
    state.nameCheck = state.formData.get('document')['name'];
};

const unmount_provider = provider => {
  if (provider) state.provider = provider;

  state.idProduct = provider.id;
  state.tableKey = random(1, 999);
};

const unmount_date_picters = val => {
  state.date_shipments = val;
};

watch(
  () => state.typeComing,
  async () => {
    state.loader = true;
    scladStore.clearRemains();
    clearPaginationData();
    state.entityType = getRypeObject();
    await updateData();
    state.loader = false;
  }
);

const returnEzNames = ez => {
  return returnEzName(ez);
};

const addObjectToScad = (entity, el) => {
  if (el.classList.contains('checkbox_block_select')) {
    state.selectScladObject = state.selectScladObject.filter(
      el => el.id !== entity.id
    );
  } else {
    state.selectScladObject.push({
      ...entity,
      my_kolvo: entity?.my_kolvo || 0
    });
  }

  el.classList.toggle('checkbox_block_select');
};

const unmountStartProduction = (): void => {
  const allSelectElements = document.querySelectorAll(
    '#production_table .checkbox_block_select'
  );
  allSelectElements.forEach(el => el.classList.remove('checkbox_block_select'));

  const type = getRypeObject();
  state.selectScladObject.forEach(el => {
    if (type === IzdType.detal)
      el.production_ordered += Number(el?.my_kolvo) || 0;
    else el.production_ordered += Number(el?.my_kolvo) || 0;
  });

  state.selectScladObject = [];
};

const changeCountForObject = (val, el) => {
  el.my_kolvo = Number(val);
  state.selectScladObject = state.selectScladObject.map(element => {
    return element.id === el.id
      ? {
          ...element,
          my_kolvo: Number(val)
        }
      : { ...element };
  });
};

// Просматриваем файл-счет
const openFiles = (): void => {
  state.keyWhenModalGenerateFileOpen = random(1, 999);
  state.showModalFiles = true;
};

const returnTypePositions = type => returnTypePosition(type)[0];

const addDock = val => {
  if (!val?.target?.files) return null;
  [...val.target.files].forEach(f => {
    state.docFiles.push(f);
  });

  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const addProvider = async () => {
  const res = await companiesStore.fetchAllCompaniesPagination({
    filterByTypes: [EnumCompanyType.provider]
  });
  state.allProvider = res;
  state.keyProviderModal = random(1, 999);
};

const selectDeficitMaterial = mat => {
  state.selectedMaterial = mat;
};

const pushMaterial = () => {
  const new_position = posToDeliveries(
    state.selectedMaterial,
    state.positionLists
  );
  state.selectedMaterial = null;

  if (!new_position) return false;

  state.positionLists.push(new_position);
};

const editDesignation = (inx, val) => {
  state.positionLists[inx].designation = val;
};

const editKol = (inx, val) => {
  const check = toNumber(val);
  if (!check || val < 1) return (state.positionLists[inx].kol = 1);

  state.positionLists[inx].kol = toNumber(val);
};

const editSum = (inx, val) => {
  state.positionLists[inx].sum = val;
  changeMainSum();
};

const editDescription = (inx, val) => {
  state.positionLists[inx].description = val;
};

const changeMainSum = () => {
  state.count = 0;
  if (state.positionLists.length) {
    state.positionLists.forEach(
      s => (state.count = Number(state.count) + Number(s.sum) * Number(s.kol))
    );
  }
};

const newPosition = () => {
  state.keyPosition = random(1, 999);
  state.showPosition = true;
};

const clear = () => {
  state.positionLists = [];
  state.count = 0;
};

const clearToSelect = () => {
  if (!state.selectMaterial) return 0;
  state.positionLists = state.positionLists.filter(
    e => e.id != state.selectMaterial.id
  );
};

const setSelected = material => (state.selectMaterial = material);

const checkMaterialList = () => {
  if (!state.positionLists.length) return false;
  for (const mat of state.positionLists) {
    if (!Number(mat.units_type) || !mat.units_type) mat.units_type = 1;
  }
};

const getRypeObject = () => {
  let type;
  if (state.typeComing === 'Изделии') type = IzdType.product;
  if (state.typeComing === 'Сборки') type = IzdType.cbed;
  if (state.typeComing === 'Детали') type = IzdType.detal;
  return type;
};

const showShipments = izd => {
  const type = getRypeObject();
  state.typeForShipment = type;
  state.idForSchipment = izd.id;
  state.shipmentsKey = random(1, 999);
};

const save = async () => {
  if (state.typeComing !== 'Поставщики') {
    if (!state.selectScladObject.length)
      return showMessage(
        '',
        'Сначала выберите объекты для запуска в производство',
        'i'
      );

    state.paremetrsForStartProduction = {
      izd: state.selectScladObject,
      type: getRypeObject()
    };

    state.isShowStartModal = true;
    return 0;
  }

  if (!state.provider) return showMessage('', 'Выберите поставщика', 'w');
  if (!state.positionLists.length)
    return showMessage('', 'Выберите позиции для прихода', 'w');
  if (!state.numberCheck) return showMessage('', 'Введите номер счета', 'w');
  checkMaterialList();

  state.formData.append('provider_id', state.provider.id);
  state.formData.append('number_check', state.numberCheck);
  state.formData.append('nds', `${state.nds}`);
  state.formData.append('count', `${state.count}`);
  state.formData.append(
    'delivery_position_list',
    JSON.stringify(state.positionLists)
  );

  state.formData.append(
    'date_shipments',
    dateToTimestampFormat(state.date_shipments)
  );
  state.formData.append('description', state.description);

  let res = null;
  if (props.orderParametr) {
    state.formData.append('id', props.orderParametr.id);
    res = await deliveriesStore.updateDeliveries(state.formData);
    if (!res)
      return showMessage('', 'Произошла ошибка при обновлении поставки', 'e');
  } else {
    res = await deliveriesStore.fetchNewDeliveries(state.formData);
    if (!res)
      return showMessage('', 'Произошла ошибка при создании поставки', 'e');
  }

  emits('unmount', res);

  showMessage('', 'Успешно!', 's', state);
  destroyModalF();
};

const editVariables = order => {
  state.provider = order.provider;
  state.numberCheck = order.number_check;
  state.nds = order.nds;
  state.count = order.count;
  state.description = order.description;

  if (order.product) {
    try {
      state.positionLists = JSON.parse(order.product);
    } catch (e) {
      console.error(e);
    }
  }

  if (order.documents && order.documents.length) {
    state.nameCheck = order.documents[0].name;
    state.docFiles = order.documents;
  }

  state.date_shipments = order.date_shipments;
};

const keySearch = async (str: string) => {
  state.loader = true;
  clearPaginationData();
  scladStore.clearRemains();
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const showProd = izd => {
  if (state.typeComing === 'Изделии') {
    state.productModalKey = random(1, 999);
  } else if (state.typeComing === 'Сборки') {
    state.cbedModalKey = random(1, 999);
  } else if (state.typeComing === 'Детали') {
    state.detalModalKey = random(1, 999);
  }
  state.parametrsObject = izd.id;
};

const updateData = async () => {
  state.loader = true;
  if (state.entityType)
    await scladStore.fetchRemainsPagination({
      page: state.page,
      entityType: state.entityType,
      searchString: state.searchString
    });
  state.loader = false;
};

const paginationFetch = async () => {
  if (state.getRemains.length) {
    state.loader = true;
    state.page += 1;
    await updateData();
    state.loader = false;
  }
};

const clearPaginationData = () => {
  state.page = 0;
  state.searchString = '';
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getRemainsCount,
    itemsLength: state.getRemains.length,
    state: state,
    scrollElement: '.table-scroll'
  });
};

onMounted(async () => {
  scladStore.clearRemains();
  await updateData();
  if (props.orderParametr) editVariables(props.orderParametr);
});
</script>

<style scoped>
.table-scroll {
  height: 450px;
  overflow-y: scroll;
}
.header_block * {
  margin-left: 5px;
}
.header_block input[type='checkbox'] {
  width: max-content;
}
.header_block > div > p > input {
  width: 80%;
}
.header_block > div > p {
  width: 74%;
}
.header_block > div {
  display: flex;
  width: 74%;
  align-items: center;
  margin: 0px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
.table_material {
  height: 100%;
  width: auto;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 50vw;
}
.table_material {
  display: flex;
  height: 650px !important;
}
.table_material_provider {
  height: 650px !important;
}
.left-block-modal {
  width: 50vw;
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
    width: 50vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50vw;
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
    width: 70vw;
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
