<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalComing-Modal-ModalLeft"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalComing-Modal-ModalRight">
      <div :style="hiddens" data-testid="ModalComing-Modal-Hiddens">
        <h3 data-testid="ModalComing-IncomingReceipt-Header">
          Создать приход. Накладная № {{ props.parametrs + 1 }} от
          {{ new Date().toLocaleString('ru-RU').split(',')[0] }}
        </h3>

        <SelectTypeComing
          :typeComing="state.typeComing"
          :key="state.typeComing"
          @unmount="e => (state.typeComing = e)"
          data-testid="ModalComing-IncomingReceipt-SelectTypeComing"
        />

        <div
          class="block header_block"
          data-testid="ModalComing-IncomingReceipt-HeaderBlock"
        >
          <div data-testid="ModalComing-IncomingReceipt-ProviderContainer">
            <span data-testid="ModalComing-IncomingReceipt-ProviderLabel"
              >Поставщик:</span
            >
            <p
              v-if="!state.sclad"
              data-testid="ModalComing-IncomingReceipt-ProviderInput"
            >
              <input
                type="text"
                :value="state.provider ? state.provider.name : ''"
                data-testid="ModalComing-IncomingReceipt-ProviderInputField"
              />
              <button
                class="btn-small"
                @click="addProvider"
                data-testid="ModalComing-IncomingReceipt-ChooseProviderButton"
              >
                Выбрать
              </button>
            </p>
            <p
              v-else
              style="font-weight: bold"
              data-testid="ModalComing-IncomingReceipt-TypeComingDisplay"
            >
              {{ state.typeComing }}
            </p>
          </div>
          <button
            class="btn"
            @click="state.typeComing = ''"
            data-testid="ModalComing-IncomingReceipt-ChangeSelectionButton"
          >
            Изменить выбор
          </button>
        </div>
        <div data-testid="ModalComing-PotentialItems-Container">
          <h3 data-testid="ModalComing-PotentialItems-Heading">
            Потенциальные от {{ state.typeComing }}
          </h3>

          <div
            v-if="state.typeComing === WaybilTypeComingEnums.provider"
            data-testid="ModalComing-PotentialItems-ProviderSection"
          >
            <div
              class="table-scroll"
              data-testid="ModalComing-PotentialItems-TableScroll"
            >
              <table data-testid="ModalComing-PotentialItems-Table">
                <thead data-testid="ModalComing-PotentialItems-TableHead">
                  <tr data-testid="ModalComing-PotentialItems-TableHeaderRow">
                    <th
                      style="cursor: pointer"
                      @click="allItemsAdd('provider', state.product)"
                      data-testid="ModalComing-PotentialItems-SelectAllColumn"
                    >
                      <unicon name="check" fill="royalblue" width="20" />
                    </th>
                    <th data-testid="ModalComing-PotentialItems-ArticleColumn">
                      Артикул
                    </th>
                    <th data-testid="ModalComing-PotentialItems-TypeColumn">
                      Тип
                    </th>
                    <th data-testid="ModalComing-PotentialItems-NameColumn">
                      Наименование
                    </th>
                    <th data-testid="ModalComing-PotentialItems-EIColumn">
                      ЕИ
                    </th>
                    <th data-testid="ModalComing-PotentialItems-QuantityColumn">
                      Кол-во
                    </th>
                    <th
                      data-testid="ModalComing-PotentialItems-UnitPriceColumn"
                    >
                      Стоимость за ед., руб
                    </th>
                    <th data-testid="ModalComing-PotentialItems-SumColumn">
                      Сумма, руб
                    </th>
                  </tr>
                </thead>
                <tbody data-testid="ModalComing-PotentialItems-TableBody">
                  <tr
                    v-for="(prod, inx) of state.product"
                    :key="inx"
                    class="td-row"
                    :data-testid="`ModalComing-PotentialItems-TableRow-${prod.id}`"
                  >
                    <td
                      class="center_block checkbox_parent"
                      style="border: none; border-bottom: 1px solid #e4e4e4ce"
                      :data-testid="`ModalComing-PotentialItemsRow${prod.id}-SelectColumn`"
                    >
                      <p
                        class="checkbox_block"
                        @click="
                          toggleSelect(
                            prod,
                            state.selected_products,
                            state.product
                          )
                        "
                        :data-testid="`ModalComing-PotentialItemsRow${prod.id}-Checkbox`"
                      ></p>
                    </td>
                    <td
                      :data-testid="`ModalComing-PotentialItemsRow${prod.id}-ArticleColumn`"
                    >
                      {{ prod.designation }}
                    </td>
                    <td
                      :data-testid="`ModalComing-PotentialItemsRow${prod.id}-TypeColumn`"
                    >
                      {{ returnTypePositions(prod.type) }}
                    </td>
                    <td
                      :data-testid="`ModalComing-PotentialItemsRow${prod.id}-NameColumn`"
                    >
                      {{ prod.name }}
                      <DiscontinuedIcon
                        v-if="
                          prod.detal?.discontinued ||
                          prod.cbed?.discontinued ||
                          prod.product?.discontinued
                        "
                      />
                    </td>
                    <td
                      class="center"
                      :data-testid="`ModalComing-PotentialItemsRow${prod.id}-EIColumn`"
                    >
                      <select
                        class="select-small"
                        v-model="prod.units_type"
                        v-if="prod?.units_measurement"
                        :data-testid="`ModalComing-PotentialItemsRow${prod.id}-EIDropdown`"
                      >
                        <option
                          v-for="item of prod.units_measurement"
                          :key="item"
                          :value="item.units_type"
                          :data-testid="`ModalComing-PotentialItemsRow${prod.id}-EIItem-${item.units_type}`"
                        >
                          {{ returnEzNames(item.units_type) }}
                        </option>
                      </select>
                      <span
                        v-else
                        :value="prod.units_type"
                        v-text="returnEzNames(prod.units_type)"
                        :data-testid="`ModalComing-PotentialItemsRow${prod.id}-EISpan`"
                      ></span>
                    </td>
                    <!-- ЕИ -->
                    <td
                      :data-testid="`ModalComing-PotentialItems-Row${prod.id}-QuantityColumn`"
                    >
                      <input
                        type="number"
                        @change="
                          e =>
                            editKol(
                              inx,
                              (e.target as HTMLInputElement).value,
                              state.product
                            )
                        "
                        min="1"
                        :value="prod.kol"
                        :data-testid="`ModalComing-PotentialItemsRow${prod.id}-QuantityInput`"
                      />
                    </td>
                    <td
                      class="tooltip"
                      :data-testid="`ModalComing-PotentialItemsRow${prod.id}-UnitPriceColumn`"
                    >
                      <input
                        type="number"
                        @change="
                          e =>
                            editSum(inx, (e.target as HTMLInputElement).value)
                        "
                        min="1"
                        :value="prod.sum"
                        :data-testid="`ModalComing-PotentialItemsRow${prod.id}-UnitPriceInput`"
                      />
                      <span
                        class="tooltiptext"
                        contenteditable="false"
                        :data-testid="`ModalComing-PotentialItemsRow${prod.id}-Tooltip`"
                        >{{ Number(prod.kol) * Number(prod.sum) }}</span
                      >
                    </td>
                    <!-- Стоимость за ед., руб -->
                    <td
                      class="center"
                      :data-testid="`ModalComing-PotentialItemsRow${prod.id}-SumColumn`"
                    >
                      {{ prod.kol * prod.sum }}
                    </td>
                    <!-- Сумма, руб -->
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              class="btn-control"
              v-if="state.hasAcess"
              data-testid="ModalComing-PotentialItems-NewPositionButtonContainer"
            >
              <button
                class="btn-small"
                @click="newPosition"
                data-testid="ModalComing-PotentialItems-NewPositionButton"
              >
                Создать новый
              </button>
            </div>
          </div>
        </div>
        <!-- Металл и Сборка -->
        <ModalComingTableMetaloworking
          @unmountReturnObject="toggleSelectMetalloworking"
          @unmountEditKolObject="unmountChangeKolMetallworking"
          v-if="state.typeComing === WaybilTypeComingEnums.metal"
          :parent-data="props.parentData"
          @unmountFetchItems="metalWorkingStore.fetchMetaloworkingComing"
          @unmountClearItems="
            () => {
              metalWorkingStore.clearMetallworking();
            }
          "
          :kol-need="props.kolNeed"
          :fetch-function="metalWorkingStore.fetchMetaloworkingComing"
          :type-coming="state.typeComing"
          :count="state.getMetaloworkingsCount"
          :items="state.getMetaloworkings"
          data-testid="ModalComing-SelectedItems-MetalworkModal"
        />

        <ModalComingTableAssemble
          @unmountReturnObject="toggleSelectAssembly"
          @unmountEditKolObject="unmountChangeKolAssembly"
          v-if="state.typeComing === WaybilTypeComingEnums.cbed"
          @unmountClearItems="
            () => {
              assembleStore.clearAssemble();
            }
          "
          :parent-data="props.parentData"
          :fetch-function="assembleStore.fetchAssembleComing"
          :type-coming="state.typeComing"
          :count="state.getAssemblesCount"
          :items="state.getAssembles"
          data-testid="ModalComing-SelectedItems-AssemblyModal"
        />

        <!-- Выбранные позиции -->
        <div data-testid="ModalComing-SelectedItems-Container">
          <h3 data-testid="ModalComing-SelectedItems-Heading">
            Выбранные позиции
          </h3>

          <div
            class="table-scroll"
            data-testid="ModalComing-SelectedItems-TableScroll"
          >
            <table
              v-if="state.typeComing === WaybilTypeComingEnums.provider"
              data-testid="ModalComing-SelectedItems-ProviderTable"
            >
              <thead data-testid="ModalComing-SelectedItems-ProviderTableHead">
                <tr
                  data-testid="ModalComing-SelectedItems-ProviderTableHeaderRow"
                >
                  <th
                    style="cursor: pointer"
                    @click="allItemsDel('provider', state.selected_products)"
                    data-testid="ModalComing-SelectedItems-ProviderSelectAllColumn"
                  >
                    <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ProviderArticleColumn"
                  >
                    Артикул
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ProviderTypeColumn"
                  >
                    Тип
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ProviderNameColumn"
                  >
                    Наименование
                  </th>
                  <th data-testid="ModalComing-SelectedItems-ProviderEIColumn">
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ProviderQuantityColumn"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ProviderUnitPriceColumn"
                  >
                    Стоимость за ед., руб
                  </th>
                  <th data-testid="ModalComing-SelectedItems-ProviderSumColumn">
                    Сумма, руб
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalComing-SelectedItems-ProviderTableBody">
                <tr
                  v-for="prod of state.selected_products"
                  :key="prod.id"
                  class="td-row"
                  :data-testid="`ModalComing-SelectedItems-ProviderTableRow-${prod.id}`"
                >
                  <td
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-SelectColumn`"
                  >
                    <p
                      class="checkbox_block_del"
                      @click="
                        toggleSelect(
                          prod,
                          state.product,
                          state.selected_products
                        )
                      "
                      :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-Checkbox`"
                    ></p>
                  </td>
                  <td
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-ArticleColumn`"
                  >
                    {{ prod.designation }}
                  </td>
                  <td
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-TypeColumn`"
                  >
                    {{ returnTypePositions(prod.type) }}
                  </td>
                  <td
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-NameColumn`"
                  >
                    {{ prod.name }}
                    <DiscontinuedIcon
                      v-if="
                        prod.detal?.discontinued ||
                        prod.cbed?.discontinued ||
                        prod.product?.discontinued
                      "
                    />
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-EIColumn`"
                  >
                    <span
                      :value="prod.units_type"
                      v-text="returnEzNames(prod.units_type)"
                      :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-EISpan`"
                    ></span>
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-QuantityColumn`"
                  >
                    {{ prod.kol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-UnitPriceColumn`"
                  >
                    {{ prod.sum }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComing-SelectedItems-ProviderRow${prod.id}-SumColumn`"
                  >
                    {{ prod.kol * prod.sum }}
                  </td>
                </tr>
              </tbody>
            </table>

            <table v-else data-testid="ModalComing-SelectedItems-ScladTable">
              <thead data-testid="ModalComing-SelectedItems-ScladTableHead">
                <tr data-testid="ModalComing-SelectedItems-ScladTableHeaderRow">
                  <th
                    style="cursor: pointer"
                    @click="allItemsDel('sclad', state.scladArrSelected)"
                    data-testid="ModalComing-SelectedItems-ScladSelectAllColumn"
                  >
                    <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ScladArticleColumn"
                  >
                    Артикул
                  </th>
                  <th data-testid="ModalComing-SelectedItems-ScladNameColumn">
                    Наименование
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ScladQuantityColumn"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ScladMaxAvailableColumn"
                  >
                    {{
                      state.typeComing === WaybilTypeComingEnums.cbed
                        ? 'Макс. доступное к оприходыванию'
                        : 'Макс. доступное по отметкам'
                    }}
                  </th>
                  <th
                    data-testid="ModalComing-SelectedItems-ScladPlannedDateColumn"
                  >
                    План. дата прихода
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalComing-SelectedItems-ScladTableBody">
                <tr
                  v-for="(prod, inx) of state.scladArrSelected"
                  :key="inx"
                  class="td-row"
                  :data-testid="`ModalComing-SelectedItems-ScladTableRow-${prod.id}`"
                >
                  <td
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    :data-testid="`ModalComing-SelectedItems-ScladRow${prod.id}-SelectColumn`"
                  >
                    <p
                      class="checkbox_block_del"
                      @click="deleteOneSelectItem(prod)"
                      :data-testid="`ModalComing-SelectedItems-ScladRow${prod.id}-Checkbox`"
                    ></p>
                  </td>
                  <td
                    :data-testid="`ModalComing-SelectedItems-ScladRow${prod.id}-ArticleColumn`"
                  >
                    {{ prod.designation }}
                  </td>
                  <td
                    :data-testid="`ModalComing-SelectedItems-ScladRow${prod.id}-NameColumn`"
                  >
                    {{ prod.name }}
                    <DiscontinuedIcon
                      v-if="
                        prod.detal?.discontinued ||
                        prod.cbed?.discontinued ||
                        prod.product?.discontinued
                      "
                    />
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComing-SelectedItems-ScladRow${prod.id}-QuantityColumn`"
                  >
                    {{ prod.kol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComing-SelectedItems-ScladRow${prod.id}-MaxAvailableColumn`"
                  >
                    {{ prod.maxCreateKol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComing-SelectedItems-ScladRow${prod.id}-PlannedDateColumn`"
                  >
                    {{ compareShipmentWorkingDate(prod) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 data-testid="ModalComing-SelectedItems-NoteHeading">
            Примечание
          </h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="state.description"
            data-testid="ModalComing-SelectedItems-NoteTextarea"
          ></textarea>
        </div>
        <div
          class="block"
          style="padding: 5px"
          data-testid="ModalComing-DocumentAttachment-DocsBlock"
        >
          <p
            style="margin: 5px"
            data-testid="ModalComing-DocumentAttachment-DocsParagraph"
          >
            <label
              for="docsFileSelected"
              class="btn-small btn-file"
              data-testid="ModalComing-DocumentAttachment-AttachDocumentLabel"
            >
              Прикрепить документ
            </label>
            <input
              id="docsFileSelected"
              @change="e => addDock(e)"
              type="file"
              style="display: none"
              required
              multiple
              data-testid="ModalComing-DocumentAttachment-FileInput"
            />
            <span
              class="active"
              style="margin-left: 5px"
              data-testid="ModalComing-DocumentAttachment-AttachedDocumentsSpan"
            >
              {{ state.document }}
            </span>
          </p>
        </div>

        <div
          class="container__out-btn-control"
          data-testid="ModalComing-DocumentAttachment-ButtonContainer"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalComing-DocumentAttachment-ControlButtons"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalComing-DocumentAttachment-CancelButton"
            >
              Отменить
            </button>
            <button
              class="btn-status"
              data-testid="ModalComing-DocumentAttachment-PrintButton"
            >
              Печать
            </button>
            <button
              class="btn-status btn-black"
              v-if="state.hasAcess"
              @click="pushToServer"
              data-testid="ModalComing-DocumentAttachment-CreateIncomeButton"
            >
              Создать приход
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalAddFile
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :typeGetFile="'getfile'"
      :data-testid="`ModalComing-DocumentAttachment-ModalAddFile${state.keyWhenModalGenerate}`"
      :key="state.keyWhenModalGenerate"
    />

    <ModalProvider
      :key="state.key_provider_modal"
      v-if="state.key_provider_modal"
      :allProvider="state.allProvider"
      :getProvider="true"
      @unmount="unmount_provider"
      :data-testid="`ModalComing-DocumentAttachment-ModalProvider${state.key_provider_modal}`"
    />

    <ModalNewPosition
      :key="state.key_position"
      v-if="state.show_position"
      :data-testid="`ModalComing-DocumentAttachment-ModalNewPosition${state.key_position}`"
      @unmount="unmount_position"
    />

    <ModalKitsList
      v-if="state.selectAssembly?.id && state.kitsListKey"
      :open="state.isShowKitsAssembly"
      :assemblyId="state.selectAssembly?.id"
      :max-create-quantity="state.selectAssembly.maxCreateKol"
      :data-testid="`ModalComing-DocumentAttachment-ModalKits${state.selectAssembly?.id}`"
      :key="state.kitsListKey"
      @unmount="unmount_kits_list"
      @unmount-close="unmountCloseKitsList"
    />
    <Loader
      v-if="state.loader"
      :key="state.description_loader"
      data-testid="ModalComing-DocumentAttachment-Loader"
      :description="state.description_loader"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход"
 */

import ModalKitsList from '@/components/Sclad/ComingToSclad/ModalKitsList.vue';
import { showMessage } from '@/utils/';
import ModalNewPosition from '@/components/Sclad/ComingToSclad/ModalNewPosition.vue';
import { random, toNumber } from 'lodash';
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import SelectTypeComing from '@/components/Sclad/SelectTypeComing.vue';
import ModalProvider from '@/components/BaseProvider/ModalProvider.vue';
import { useAssembleStore } from '@/stores/assemble';
import { onMounted, reactive, computed, watch } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useMaterialStore } from '@/stores/material';
import { IModalComingProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';

import ModalComingTableMetaloworking from '@/components/Sclad/ComingToSclad/ModalComingTable.vue';
import ModalComingTableAssemble from '@/components/Sclad/ComingToSclad/ModalComingTable.vue';
import {
  IProductList,
  PositionItemType,
  WaybilTypeComingEnums
} from '@/stores/dto/waybill/create-waybill.dto';
import {
  returnEzName,
  posToDeliveries,
  compareShipmentWorkingDate,
  returnTypePosition,
  ActionEntityTypes
} from '@sep-erp-server/zod-shared';
import { useWaybillsStore } from '@/stores/waybills';
import { useDeliveriesStore } from '@/stores/deliveries';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const waybillsStore = useWaybillsStore();
const deliveriesStore = useDeliveriesStore();
const metalWorkingStore = useMetalworkingStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalComingProps>(), {
  parametrs: 0,
  kolNeed: () => []
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  isChangeFolderFile: false,
  document: '',
  formData: new FormData(),

  key_position: random(1, 999),
  show_position: false,

  key_provider_modal: null,
  allProvider: [],
  provider: null,
  sclad: false,

  product: [],
  selected_products: [],

  scladArr: [],
  scladArrSelected: [],
  description: '',

  loader: false,
  description_loader: '',

  typeComing: '',
  kitsListKey: null,
  selectAssembly: null,
  isShowKitsAssembly: false,
  getAllDeliveries: computed(() => deliveriesStore.getAllDeliveries),
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getMetaloworkingsCount: computed(
    () => metalWorkingStore.getMetaloworkingsCount
  ),
  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'receiptsWarehouseForSuppliersAndProduction',
      true
    )
  )
});

watch(
  () => state.typeComing,
  async news => {
    if (news !== WaybilTypeComingEnums.provider) state.sclad = true;
    else {
      editVariable();
      state.sclad = false;
    }
  }
);

const unmountChangeKolMetallworking = (data: {
  event: Event;
  index: number;
  maxValue: number;
}): void => {
  const target = data.event.target as HTMLInputElement;
  const newVal = Number(target.value);

  if (!newVal || newVal > data.maxValue) {
    target.value = `${data.maxValue}`;
  } else {
    state.getMetaloworkings[data.index].kol = newVal;
  }
};

const unmountChangeKolAssembly = ({ event, index, maxValue }) => {
  const newVal = Number(event.target.value);

  if (!newVal || newVal > maxValue) {
    event.target.value = maxValue;
    showMessage('', `Максимальное количество к оприходыванию - ${maxValue}`);
  } else {
    state.getAssembles[index].kol = newVal;
  }
};

const unmountCloseKitsList = (): void => {
  state.isShowKitsAssembly = false;
};

const unmount_kits_list = data => {
  if (!data?.length) {
    return showMessage(
      '',
      'Нельзя отгрузить сборку не указав комплектации',
      'i'
    );
  }
  const isCurrentElementInArr = state.scladArrSelected.findIndex(
    item => state.selectAssembly.id === item.id
  );
  if (isCurrentElementInArr !== -1) {
    state.getAssembles.splice(Number(isCurrentElementInArr), 1);
    return;
  }
  let count = 0;
  state.selectAssembly.kitsSelected = data.map(el => {
    count += Number(el?.count_to_received) || 0;
    return {
      id: el.id,
      count_to_received: el.count_to_received
    };
  });

  for (const inx in state.getAssembles) {
    const isFind =
      state.getAssembles[inx].id == state.selectAssembly.id &&
      state.getAssembles[inx].designation == state.selectAssembly.designation;

    if (isFind) {
      state.selectAssembly.kol = count;
      state.scladArrSelected.push(state.selectAssembly);
      state.getAssembles.splice(Number(inx), 1);
    }
  }
  state.selectAssembly = 0;
};

const unmount = (e: HTMLFormElement): void => {
  if (!e) return;

  state.formData = e.formData;
  if (state.formData.get('document'))
    state.document = state.formData.get('document')['name'];
};

const unmount_provider = async provider => {
  if (provider && provider.product) {
    state.provider = provider;
    const { product } = provider;
    state.product = [];
    if (!product || !product.length) return false;

    for (const item of product) {
      if (item.type == 'mat') {
        const material = await materialStore.fetchGetOneMaterial({
          id: item.id,
          light: true
        });
        material.type = item.type;
        const new_item = posToDeliveries(material, state.product);
        if (new_item) state.product.push(new_item);
      }
    }
  }
};

const unmount_position = position_list => {
  if (!position_list) return false;

  for (const item of position_list) {
    const position = item.obj;
    position.type = item.type;

    const result = posToDeliveries(position, state.product);
    if (!result) continue;

    state.product.push(result);
  }
};

const deleteOneSelectItem = (item: any): void => {
  if (item.type === ActionEntityTypes.detal)
    toggleSelectReturn(item, state.getMetaloworkings, state.scladArrSelected);
  else toggleSelectReturn(item, state.getAssembles, state.scladArrSelected);
};

const returnEzNames = ez => returnEzName(ez);

const addDock = val => {
  if (!val?.target?.files) return (state.docFiles = []);

  [...val.target.files].forEach(el => (state.docFiles = [el]));
  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const addProvider = () => {
  state.key_provider_modal = random(1, 999);
};

/**
 * Сортирует список поставщиков по тем от кого ожидаем доставки.
 */
const editVariable = () => {
  let is_find = false;

  for (const dev of state.getAllDeliveries) {
    for (const prov of state.allProvider) {
      if (prov.id != dev.provider.id) continue;
      if (!prov.product?.length) continue;

      prov.product = prov.product.concat(dev.delivery_position_list);
      is_find = true;

      break;
    }

    if (is_find) continue;

    state.allProvider.push({
      ...dev.provider,
      product: dev.delivery_position_list
    });
  }
};

const returnTypePositions = (type): string => returnTypePosition(type)[0];

const generateProductList = (data): IProductList[] => {
  return data.map(currentElemet => {
    const id =
      currentElemet.entityId ||
      (currentElemet.type === PositionItemType.cbed
        ? currentElemet.cbed_id
        : currentElemet.product_id);
    return {
      art: currentElemet.designation || currentElemet.articl,
      name: currentElemet.name,
      id: id,
      kol: currentElemet.kol,
      ez: 'шт',
      worker_id: currentElemet.worker_id,
      description: currentElemet.description,
      sum: currentElemet.sum,
      type: currentElemet.type,
      kitsSelected: currentElemet.kitsSelected,
      units_type: currentElemet?.units_type || null
    };
  });
};

const pushToServer = async () => {
  if (!state.provider && !state.sclad)
    return showMessage('', 'Выберите поставщика!', 'w');
  if (!state.selected_products.length && !state.scladArrSelected.length)
    return showMessage('', 'Выберите позиции для прихода', 'w');

  state.formData.append('id', state.provider?.material_id || null);
  state.formData.append('provider_id', state.provider?.id || null);
  state.formData.append('sclad', String(state.sclad));
  state.formData.append('description', state.description);
  state.formData.append(
    'product_list',
    JSON.stringify(
      state.sclad
        ? generateProductList(state.scladArrSelected)
        : generateProductList(state.selected_products)
    )
  );
  state.formData.append('typeComing', state.typeComing);

  const productList = state.sclad
    ? generateProductList(state.scladArrSelected)
    : generateProductList(state.selected_products);

  state.loader = true;
  const res = await waybillsStore.fetchPushWaybillCreate({
    documentsIds: [],
    productList,
    sclad: state.sclad,
    typeComing: state.typeComing,
    description: state.description,
    providerId: state.provider?.id || null
  });

  if (res) {
    showMessage('', 'Приход создан', 's');
  }

  state.loader = false;

  destroyModalF();
  emits('unmount', {
    selected_works: state.scladArrSelected,
    selected_products: state.selected_products,
    type_coming: state.typeComing
  });
};

const toggleSelect = (prod, arr, select_arr) => {
  const isAssembly =
    [PositionItemType.cbed, PositionItemType.product].includes(prod?.type) &&
    prod.id;
  if (isAssembly) {
    state.isShowKitsAssembly = true;
    state.selectAssembly = prod;
    state.kitsListKey = random(1, 999);
    return;
  }
  arr.push(prod);
  const index = select_arr.findIndex(
    item => item.id === prod.id && item.designation === prod.designation
  );
  if (index !== -1) {
    select_arr.splice(index, 1);
  }
};

const toggleSelectReturn = (prod, arr, select_arr) => {
  const prodDateShipments = compareShipmentWorkingDate(prod);
  const isCurrentElementInArr = arr.findIndex(item => prod.id === item.id);

  if (isCurrentElementInArr?.id) {
    arr.splice(isCurrentElementInArr, 0);
    return;
  }
  if (prodDateShipments === '-') {
    arr.push(prod);
  } else {
    const prodDate = parseDate(prodDateShipments);
    const firstDashIndex = arr.findIndex(
      item => compareShipmentWorkingDate(item) === '-'
    );
    const insertIndex = arr.findIndex(item => {
      const itemDateShipments = compareShipmentWorkingDate(item);
      if (itemDateShipments === '-') return false;
      const itemDate = parseDate(itemDateShipments);

      return itemDate > prodDate;
    });

    if (insertIndex === -1) {
      arr.splice(firstDashIndex, 0, prod);
    } else {
      arr.splice(insertIndex, 0, prod);
    }
  }

  const index = select_arr.findIndex(
    item => item.id === prod.id && item.designation === prod.designation
  );
  if (index !== -1) {
    select_arr.splice(index, 1);
  }
};
const parseDate = dateString => {
  const [day, month, year] = dateString.split('.');
  return new Date(year, month - 1, day);
};

const toggleSelectMetalloworking = prod => {
  const isCurrentElementInArr = state.scladArrSelected.findIndex(
    item => prod.id === item.id
  );

  if (isCurrentElementInArr !== -1) {
    state.getMetaloworkings.splice(isCurrentElementInArr, 1);
    return;
  }

  state.scladArrSelected.push(prod);
  const index = state.getMetaloworkings.findIndex(
    item => item.id === prod.id && item.designation === prod.designation
  );

  if (index !== -1) {
    state.getMetaloworkings.splice(index, 1);
  }
};

const toggleSelectAssembly = prod => {
  state.selectAssembly = prod;
  state.kitsListKey = random(1, 999);
  state.isShowKitsAssembly = true;
  return;
};

const allItemsAdd = async (type, arr) => {
  if (state.typeComing === WaybilTypeComingEnums.cbed) return;
  for (const prod of arr) {
    if (type === 'provider') {
      state.selected_products.push(prod);
      continue;
    }
    state.scladArrSelected.push(prod);
  }
  type == 'provider' ? (state.product = []) : (state.scladArr = []);
};

const allItemsDel = (type, arr) => {
  const copyArr = arr.splice(0);
  copyArr.forEach(prod => {
    if (type == 'provider') {
      state.product.push(prod);
    } else {
      deleteOneSelectItem(prod);
    }
  });
};

const newPosition = () => {
  state.key_position = random(1, 999);
  state.show_position = true;
};

const editKol = (inx, val, arr) => {
  const check = toNumber(val);
  if (isNaN(check) || check < 1) {
    showMessage(
      '',
      'Значение должно быть числом и не может быть меньше 1',
      'w'
    );
    return (arr[inx].kol = 0);
  }

  arr[inx].kol = toNumber(val);
};

const editSum = (inx, val) => {
  state.product[inx].sum = val;
};

onMounted(async () => {
  state.loader = true;
  await deliveriesStore.fetchGetDeliveriesComing();
  editVariable();
  state.loader = false;
});
</script>

<style scoped>
.table-scroll {
  height: 450px;
  overflow: auto;
}
input[type='number'] {
  width: 50px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.header_block * {
  margin-left: 5px;
}
label {
  margin: 0px;
  padding: 0px;
  user-select: none;
}
.header_block input[type='checkbox'] {
  width: max-content;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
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
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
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
    width: 50vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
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
