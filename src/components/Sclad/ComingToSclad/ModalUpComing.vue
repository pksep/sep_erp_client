<template>
  <ModalRight
    v-bind="props"
    width="1255px"
    class="modal-up-coming"
    id="modal-up-coming"
    @unmount-close="unmountClose"
  >
    <template #title> Накладная {{ state.waybill?.name }}</template>

    <template #default>
      <div id="modal-up-coming__content" class="modal-up-coming__content">
        <div class="modal-up-coming__main">
          <p class="modal-up-coming__provider-label">
            <span class="modal-up-coming__provider-title"> Поставщик: </span>
            <span class="modal-up-coming__provider">{{
              state.typeComing
            }}</span>
          </p>

          <div class="modal-up-coming__block">
            <div class="modal-up-coming__block">
              <div class="modal-up-coming__block-title">Выбранные позиции</div>

              <UpComingTable
                :items="props.order.product"
                class="modal-up-coming__table"
              />
            </div>
          </div>
        </div>

        <div class="modal-up-coming__row">
          <div class="modal-up-coming__content-wrapper">
            <div class="modal-up-coming__block">
              <div class="modal-up-coming__block-title">Медиа файлы</div>

              <AttachFileComponent editable />
            </div>
          </div>

          <div class="modal-up-coming__block">
            <div class="modal-up-coming__block-title">Описание/Примечание</div>

            <YTextarea
              v-model="state.description"
              class="modal-up-coming__description minor"
            />
          </div>
        </div>
      </div>

      <!-- <div data-testid="ModalUpComing-HiddenContent">
        <div class="block header_block">
          <div>
            <span data-testid="ModalUpComing-ProviderLabel">Поставщик:</span>
            <p
              v-if="!state.sclad"
              data-testid="ModalUpComing-ProviderInputContainer"
            >
              <input
                type="text"
                :value="
                  state.waybill?.provider ? state.waybill.provider.name : ''
                "
                data-testid="ModalUpComing-ProviderInput"
              />
            </p>
            <p
              v-else
              style="font-weight: bold"
              data-testid="ModalUpComing-TypeComing"
            >
              {{ state.typeComing }}
            </p>
          </div>
        </div>

        <div>
          <h3 data-testid="ModalUpComing-SelectedPositionsTitle">
            Выбранные позиции
          </h3>
          <div class="table-scroll" data-testid="ModalUpComing-TableScroll">
            <table
              v-if="state.typeComing === 'Постащики'"
              data-testid="ModalUpComing-SelectedProductsTable"
            >
              <thead data-testid="ModalUpComing-SelectedProductsTableHeader">
                <tr data-testid="ModalUpComing-SelectedProductsTableHeaderRow">
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Article"
                  >
                    Артикул
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Type"
                  >
                    Тип
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-EI"
                  >
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Quantity"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-UnitPrice"
                  >
                    Стоимость за ед., руб
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-TotalPrice"
                  >
                    Сумма, руб
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalUpComing-SelectedProductsTableBody">
                <tr
                  v-for="prod of state.selected_products"
                  :key="prod"
                  class="td-row"
                  :data-testid="`ModalUpComing-SelectedProductsTableRow${prod.id}`"
                >
                  <td
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Article${prod.id}`"
                  >
                    {{ prod.art }}
                  </td>
                  <td
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Type${prod.id}`"
                  >
                    {{ returnTypePositions(prod.type) }}
                  </td>
                  <td
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Name${prod.id}`"
                  >
                    {{ prod.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-EI${prod.id}`"
                  >
                    <span
                      :value="prod.ez"
                      v-text="returnEzNames(prod.ez)"
                      :data-testid="`ModalUpComing-SelectedProductsTableRow-EISpan${prod.id}`"
                    ></span>
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Quantity${prod.id}`"
                  >
                    {{ prod.kol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-UnitPrice${prod.id}`"
                  >
                    {{ prod.sum }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-TotalPrice${prod.id}`"
                  >
                    {{ prod.kol * prod.sum }}
                  </td>
                </tr>
              </tbody>
            </table>

            <table v-else data-testid="ModalUpComing-ScladArrSelectedTable">
              <thead data-testid="ModalUpComing-ScladArrSelectedTableHeader">
                <tr data-testid="ModalUpComing-ScladArrSelectedTableHeaderRow">
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-Designation"
                  >
                    Обознчачение
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-Name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-EI"
                  >
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-Quantity"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-PlannedDate"
                  >
                    План. дата прихода
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalUpComing-SelectedProductsTableBody">
                <tr
                  v-for="(prod, inx) of state.scladArrSelected"
                  :key="inx"
                  class="td-row"
                  :data-testid="`ModalUpComing-ScladArrSelected-TableRow${prod.id}`"
                >
                  <td
                    :data-testid="`ModalUpComing-ScladArrSelected-Name${prod.id}`"
                  >
                    {{ prod.designation || prod.art }}
                  </td>
                  <td>{{ prod.name }}</td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-ScladArrSelected-Unit${prod.id}`"
                  >
                    шт
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-ScladArrSelected-Kol${prod.id}`"
                  >
                    {{ prod.kol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-ScladArrSelected-ShipmentWorkingDate${prod.id}`"
                  >
                    {{ compareShipmentWorkingDate(prod) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3 data-testid="ModalUpComing-Title">Примечание</h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="state.description"
            data-testid="ModalUpComing-TextArea"
          ></textarea>
        </div>

        <div
          class="block"
          style="padding: 5px"
          data-testid="ModalUpComing-Block"
        >
          <MediaSlider
            :width="'width: 93%;'"
            data-testid="ModalUpComing-MediaSlider"
            v-if="state.waybill?.documents && state.waybill.documents.length"
            :data="state.waybill.documents"
            :key="state.waybill.documents"
          />
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control">
            <button class="btn-status">Печать</button>
          </div>
        </div>
      </div> -->
    </template>

    <template #bottom>
      <div class="modal-up-coming__buttons">
        <div class="modal-up-coming__buttons-block"></div>

        <div class="modal-up-coming__buttons-block">
          <YButton class="modal-up-coming__button" type="outline">
            Отменить
          </YButton>

          <YButton class="modal-up-coming__button">Сохранить</YButton>
        </div>

        <div class="modal-up-coming__buttons-block">
          <YButton
            class="modal-up-coming__button modal-up-coming__button_printer"
            type="outline"
            @click="handlePrint"
          >
            <template #left-icon>
              <YIcon
                class="modal-up-coming__icon"
                name="printer"
                width="16"
                height="16"
              />
            </template>

            <template #default> Печать </template>
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>
  <!-- <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalUpComing-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalUpComing-RightContent">
      <div :style="hiddens" data-testid="ModalUpComing-HiddenContent">
        <h3 data-testid="ModalUpComing-Title">
          Накладная
          <span npo-copy data-testid="ModalUpComing-WaybillName">
            {{ state.waybill?.name }}
          </span>
        </h3>
        <div class="block header_block">
          <div>
            <span data-testid="ModalUpComing-ProviderLabel">Поставщик:</span>
            <p
              v-if="!state.sclad"
              data-testid="ModalUpComing-ProviderInputContainer"
            >
              <input
                type="text"
                :value="
                  state.waybill?.provider ? state.waybill.provider.name : ''
                "
                data-testid="ModalUpComing-ProviderInput"
              />
            </p>
            <p
              v-else
              style="font-weight: bold"
              data-testid="ModalUpComing-TypeComing"
            >
              {{ state.typeComing }}
            </p>
          </div>
        </div>

        <div>
          <h3 data-testid="ModalUpComing-SelectedPositionsTitle">
            Выбранные позиции
          </h3>
          <div class="table-scroll" data-testid="ModalUpComing-TableScroll">
            <table
              v-if="state.typeComing === 'Постащики'"
              data-testid="ModalUpComing-SelectedProductsTable"
            >
              <thead data-testid="ModalUpComing-SelectedProductsTableHeader">
                <tr data-testid="ModalUpComing-SelectedProductsTableHeaderRow">
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Article"
                  >
                    Артикул
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Type"
                  >
                    Тип
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-EI"
                  >
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Quantity"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-UnitPrice"
                  >
                    Стоимость за ед., руб
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-TotalPrice"
                  >
                    Сумма, руб
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalUpComing-SelectedProductsTableBody">
                <tr
                  v-for="prod of state.selected_products"
                  :key="prod"
                  class="td-row"
                  :data-testid="`ModalUpComing-SelectedProductsTableRow${prod.id}`"
                >
                  <td
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Article${prod.id}`"
                  >
                    {{ prod.art }}
                  </td>
                  <td
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Type${prod.id}`"
                  >
                    {{ returnTypePositions(prod.type) }}
                  </td>
                  <td
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Name${prod.id}`"
                  >
                    {{ prod.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-EI${prod.id}`"
                  >
                    <span
                      :value="prod.ez"
                      v-text="returnEzNames(prod.ez)"
                      :data-testid="`ModalUpComing-SelectedProductsTableRow-EISpan${prod.id}`"
                    ></span>
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-Quantity${prod.id}`"
                  >
                    {{ prod.kol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-UnitPrice${prod.id}`"
                  >
                    {{ prod.sum }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-SelectedProductsTableRow-TotalPrice${prod.id}`"
                  >
                    {{ prod.kol * prod.sum }}
                  </td>
                </tr>
              </tbody>
            </table>

            <table v-else data-testid="ModalUpComing-ScladArrSelectedTable">
              <thead data-testid="ModalUpComing-ScladArrSelectedTableHeader">
                <tr data-testid="ModalUpComing-ScladArrSelectedTableHeaderRow">
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-Designation"
                  >
                    Обознчачение
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-Name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-EI"
                  >
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-Quantity"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalUpComing-ScladArrSelectedTableHeader-PlannedDate"
                  >
                    План. дата прихода
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalUpComing-SelectedProductsTableBody">
                <tr
                  v-for="(prod, inx) of state.scladArrSelected"
                  :key="inx"
                  class="td-row"
                  :data-testid="`ModalUpComing-ScladArrSelected-TableRow${prod.id}`"
                >
                  <td
                    :data-testid="`ModalUpComing-ScladArrSelected-Name${prod.id}`"
                  >
                    {{ prod.designation || prod.art }}
                  </td>
                  <td>{{ prod.name }}</td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-ScladArrSelected-Unit${prod.id}`"
                  >
                    шт
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-ScladArrSelected-Kol${prod.id}`"
                  >
                    {{ prod.kol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalUpComing-ScladArrSelected-ShipmentWorkingDate${prod.id}`"
                  >
                    {{ compareShipmentWorkingDate(prod) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3 data-testid="ModalUpComing-Title">Примечание</h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="state.description"
            data-testid="ModalUpComing-TextArea"
          ></textarea>
        </div>

        <div
          class="block"
          style="padding: 5px"
          data-testid="ModalUpComing-Block"
        >
          <MediaSlider
            :width="'width: 93%;'"
            data-testid="ModalUpComing-MediaSlider"
            v-if="state.waybill?.documents && state.waybill.documents.length"
            :data="state.waybill.documents"
            :key="state.waybill.documents"
          />
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control">
            <button class="btn-status">Печать</button>
          </div>
        </div>
      </div>
    </div>
    <ModalAddFile
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :typeGetFile="'getfile'"
      :key="state.keyWhenModalGenerate"
      :data-testid="`ModalUpComing-ModalAddFile${state.keyWhenModalGenerate}`"
    />
    <ModalProvider
      :key="state.key_provider_modal"
      v-if="state.allProvider.length"
      :allProvider="state.allProvider"
      :getProvider="true"
      @unmount="unmountProvider"
      :data-testid="`ModalUpComing-ModalProvider${state.key_provider_modal}`"
    />
    <Loader v-if="state.loader" />
  </div> -->
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 *  Кликнул  на "номер накладной"
 */

import { showMessage } from '@/utils/';
import { random } from 'lodash';
import { reactive, watch } from 'vue';
import {
  IModalUpComingEmit,
  IModalUpComingProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useWaybillsStore } from '@/stores/waybills';
import ModalRight from '@/UI/ModalRight.vue';
import UpComingTable from '@/components/Sclad/ComingToSclad/UpComingTable.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import { printFromHtml } from '@/utils/print/print-from-html';
import printJS from 'print-js';

const waybillsStore = useWaybillsStore();

const props = withDefaults(defineProps<IModalUpComingProps>(), {});
const emit = defineEmits<IModalUpComingEmit>();

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  isChangeFolderFile: false,
  document: '',
  fd: null,

  waybill: null,

  key_provider_modal: random(1, 999),
  allProvider: [],
  provider: null,
  sclad: false,

  product: [],
  selected_products: [],

  scladArr: [],
  scladArrSelected: [],
  description: '',

  loader: false,
  typeComing: 'Постащики'
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const handlePrint = (): void => {
  printJS({
    printable: 'modal-up-coming__content',
    type: 'html',
    targetStyles: ['*']
  });
};

const editVariable = () => {
  state.typeComing = state.waybill.type_сoming;
  state.sclad = state.typeComing == 'Постащики' ? false : true;
  state.description = state.waybill.description;

  const pars = state.waybill.product;
  if (state.sclad) state.scladArrSelected = pars;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.loader = true;
      if (!props.order && !props.waybill_id) {
        state.loader = false;
      }

      if (props.order) state.waybill = props.order;
      else if (props.waybill_id) {
        const waybill = await waybillsStore.fetchWaybillById(props.waybill_id);
        state.loader = false;

        state.waybill = waybill;
      }
      state.loader = false;

      showMessage(
        '',
        'Обновление кол-ва при обновлении или удалении Накладной работает только с деталями.'
      );
      editVariable();
    }
  },
  { immediate: true }
);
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

/* /////////////// */

.modal-up-coming {
}
.modal-up-coming__content,
.modal-up-coming__block,
.modal-up-coming__main {
  display: flex;
  flex-direction: column;
}

.modal-up-coming__main {
  gap: 15px;
}

.modal-up-coming__content {
  gap: 20px;
}

.modal-up-coming__provider-label {
  margin: 0;
  display: flex;
  gap: 10px;

  color: var(--blue1);
  font-size: 18px;
}

.modal-up-coming__provider-title {
}

.modal-up-coming__provider {
  color: var(--black2);
}

.modal-up-coming__block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-up-coming__content-wrapper {
  padding: 15px;
  border-radius: 5px;
  background-color: var(--blue15);
  --background-attachment: var(--blue15);
}

:deep(.modal-up-coming__content-wrapper label.dnd-yui-kit__label) {
  --background: var(--white);
}

.modal-up-coming__block-title {
  font-size: 18px;
  color: var(--black);
}

.modal-up-coming__table {
  max-height: 30vh;
}
.modal-up-coming__buttons,
.modal-up-coming__buttons-block {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.modal-up-coming__buttons-block {
  flex: 1 1 0;
}

.modal-up-coming__buttons-block:last-child {
  justify-content: flex-end;
}

button.modal-up-coming__button {
  gap: 10px;
  padding: 15.5px 13px;
}

.modal-up-coming__row {
  display: flex;
  gap: 15px;
}

.modal-up-coming__row > * {
  width: 510px;
}

.modal-up-coming__slider {
}

.modal-up-coming__fileupload {
}

.modal-up-coming__description {
}
</style>
