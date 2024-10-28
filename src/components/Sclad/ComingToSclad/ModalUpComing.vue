<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>
          Накладная
          <span npo-copy>
            {{ state.waybill?.name }}
          </span>
        </h3>
        <div class="block header_block">
          <div>
            <span>Поставщик:</span>
            <p v-if="!state.sclad">
              <input
                type="text"
                :value="
                  state.waybill?.provider ? state.waybill.provider.name : ''
                "
              />
            </p>
            <p v-else style="font-weight: bold">{{ state.typeComing }}</p>
          </div>
        </div>

        <!-- Выбранные позиции -->
        <div>
          <h3>Выбранные позиции</h3>
          <div class="table-scroll">
            <table v-if="state.typeComing === 'Постащики'">
              <thead>
                <tr>
                  <th>Артикул</th>
                  <th>Тип</th>
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Кол-во</th>
                  <th>Стоимость за ед., руб</th>
                  <th>Сумма, руб</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="prod of state.selected_products"
                  :key="prod"
                  class="td-row"
                >
                  <td>{{ prod.art }}</td>
                  <td>{{ returnTypePositions(prod.type) }}</td>
                  <td>{{ prod.name }}</td>
                  <td class="center">
                    <span
                      :value="prod.ez"
                      v-text="returnEzNames(prod.ez)"
                    ></span>
                  </td>
                  <td class="center">{{ prod.kol }}</td>
                  <td class="center">{{ prod.sum }}</td>
                  <td class="center">{{ prod.kol * prod.sum }}</td>
                </tr>
              </tbody>
            </table>

            <table v-else>
              <thead>
                <tr>
                  <th>Обознчачение</th>
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Кол-во</th>
                  <th>План. дата прихода</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(prod, inx) of state.scladArrSelected"
                  :key="prod"
                  class="td-row"
                >
                  <td>{{ prod.designation || prod.art }}</td>
                  <td>{{ prod.name }}</td>
                  <td class="center">шт</td>
                  <td class="center">
                    <input
                      type="number"
                      @change="
                        e =>
                          editKol(
                            inx,
                            (e.target as HTMLInputElement).value,
                            state.scladArrSelected
                          )
                      "
                      min="1"
                      :value="prod.kol"
                    />
                  </td>
                  <td class="center">{{ compareShipmentWorkingDate(prod) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3>Примечание</h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="state.description"
          ></textarea>
        </div>

        <div class="block" style="padding: 5px">
          <MediaSlider
            :width="'width: 93%;'"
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
    />
    <ModalProvider
      :key="state.key_provider_modal"
      v-if="state.allProvider.length"
      :allProvider="state.allProvider"
      :getProvider="true"
      @unmount="unmount_provider"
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
import { random, toNumber } from 'lodash';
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

const unmount_provider = provider => {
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
    const pars = JSON.parse(state.waybill.product);
    if (state.sclad) state.scladArrSelected = pars;
  } catch (err) {
    return destroyModalF();
  }
};

const returnTypePositions = type => {
  return returnTypePosition(type)[0];
};

const editKol = (inx, val, arr) => {
  const check = toNumber(val);
  if (!check) return (arr[inx].kol = 1);

  arr[inx].kol = toNumber(val);
};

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
