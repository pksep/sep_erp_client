<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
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

        <!-- Выбранные позиции -->
        <div>
          <h3 data-testid="ModalUpComing-SelectedPositionsTitle">
            Выбранные позиции
          </h3>
          <div class="table-scroll" data-testid="ModalUpComing-TableScroll">
            <table
              v-if="state.typeComing === 'Постащики'"
              :data-testid="`${props.dataTestid}-SelectedProductsTable`"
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

            <table
              v-else
              :data-testid="`${props.dataTestid}-ScladArrSelectedTable`"
            >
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
  </div>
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
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useProvidersStore } from '@/stores/providers';
import { IModalUpComingProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import {
  returnEzName,
  compareShipmentWorkingDate,
  returnTypePosition
} from '@sep-erp-server/zod-shared';

const providerStore = useProvidersStore();
const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalUpComingProps>(), {});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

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

const unmount = e => {
  if (!e) return 0;
  state.fd = e.formData;
  if (state.fd.get('document')) state.document = state.fd.get('document').name;
};

const unmountProvider = provider => {
  if (provider && provider.product) {
    state.provider = provider;
    state.product = provider.product;
  }
};

const returnEzNames = ez => {
  return returnEzName(ez);
};

const editVariable = () => {
  state.typeComing = state.waybill.type_сoming;
  state.sclad = state.typeComing == 'Постащики' ? false : true;
  state.description = state.waybill.description;
  try {
    const pars = state.waybill.product;
    if (state.sclad) state.scladArrSelected = pars;
  } catch (err) {
    return destroyModalF();
  }
};

const returnTypePositions = type => returnTypePosition(type)[0];

onMounted(async () => {
  state.loader = true;
  if (!props.order && !props.waybill_id) {
    state.loader = false;
    return destroyModalF();
  }

  if (props.order) state.waybill = props.order;
  else if (props.waybill_id) {
    const waybill = await providerStore.fetchWaybillById(props.waybill_id);
    state.loader = false;

    if (!waybill) destroyModalF();
    state.waybill = waybill;
  }
  state.loader = false;

  showMessage(
    '',
    'Обновление кол-ва при обновлении или удалении Накладной работает только с деталями.'
  );
  editVariable();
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
