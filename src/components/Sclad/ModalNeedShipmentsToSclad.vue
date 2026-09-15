<template>
  <ModalRight
    v-bind="props"
    class="modal-need-shipments-to-sclad"
    width="998px"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-refresh="init"
    data-tour-id="ModalNeedShipmentsToSclad-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Принадлежность</template>
    <template #default>
      <div class="modal-need-shipments-to-sclad__content">
        <div class="modal-need-shipments-to-sclad__label">
          <div class="modal-need-shipments-to-sclad__label-title">
            {{ type }}:
          </div>
          <div class="modal-need-shipments-to-sclad__label-value">
            {{ state.izd?.name || '-' }}
          </div>
          <YTooltip
            class="modal-need-shipments-to-sclad__tooltip"
            hint="Копировать"
            position="top-right"
          >
            <YIcon
              class="modal-need-shipments-to-sclad__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.izd?.name)"
            />
          </YTooltip>
        </div>
        <div
          v-if="props.type !== IzdType.product"
          class="modal-need-shipments-to-sclad__label"
        >
          <div class="modal-need-shipments-to-sclad__label-title">
            Обозначение:
          </div>
          <div class="modal-need-shipments-to-sclad__label-value">
            {{ state.izd?.designation || '-' }}
          </div>
          <YTooltip
            class="modal-need-shipments-to-sclad__tooltip"
            hint="Копировать"
            position="top-right"
          >
            <YIcon
              class="modal-need-shipments-to-sclad__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.izd?.designation)"
            />
          </YTooltip>
        </div>
        <div class="modal-need-shipments-to-sclad__block">
          <YTable class="modal-need-shipments-to-sclad__table">
            <template #head>
              <YHeadTableRow class="modal-need-shipments-to-sclad__head-row">
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_number"
                  rowspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-Element-1"
                >
                  №
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_popover"
                  rowspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-Stolbec2-2"
                />
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_type"
                  rowspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-Tip-3"
                >
                  Тип
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_designation"
                  rowspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-Oboznachenie-4"
                >
                  Обозначение
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_name"
                  rowspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-Naimenovanie-5"
                >
                  Наименование
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_count"
                  colspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-KolVo-6"
                >
                  Кол-во
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_demand"
                  rowspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-PotrebnostNa1Sht-7"
                >
                  Потребность на 1 шт
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_result"
                  rowspan="2"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-ItogoPoZakazamSklada-8"
                >
                  Итого по заказам склада
                </YTableTh>
              </YHeadTableRow>
              <YHeadTableRow class="modal-need-shipments-to-sclad__head-row">
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_zp"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-Zp-9"
                >
                  ЗП
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_zs"
                  data-tour-id="ModalNeedShipmentsToSclad-Column-Zs-10"
                >
                  ЗС
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="(item, inx) of state.parents"
                :key="inx"
                class="modal-need-shipments-to-sclad__row"
              >
                <!-- Номер -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ inx + 1 }}
                </YTableTd>
                <!-- Действия -->
                <YTableTd
                  class="modal-need-shipments-to-sclad__td"
                  @click.stop="togglePopover(item.id, $event)"
                >
                  <div class="modal-need-shipments-to-sclad__wrapper">
                    <YPopover
                      class="modal-need-shipments-to-sclad__popover"
                      hint-teleport-to=".modal-need-shipment-to-sclad__hint-storage"
                      tooltip="Заказы"
                      :is-show="statePopover.popoverOpen[item.id]"
                      :options="item.popovers"
                      @click.stop="togglePopover(item.id, $event)"
                      @close="closePopover(item.id)"
                    />
                  </div>
                </YTableTd>
                <!-- Тип -->
                <YTableTd class="modal-need-shipments-to-sclad__td">
                  <YBadges
                    class="modal-need-shipments-to-sclad__badges"
                    type="contrast-blue"
                    disabled
                    :text="item.typeLabel"
                  />
                </YTableTd>
                <!-- Обозначение -->
                <YTableTd
                  class="modal-need-shipments-to-sclad__td link"
                  @click="handleClickDesignation(item)"
                >
                  {{ item?.designation }}
                </YTableTd>
                <!-- Наименование -->
                <YTableTd class="modal-need-shipments-to-sclad__td">
                  {{ item.name }}
                </YTableTd>
                <!-- Заказ производства -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.shipmentsCount }}
                </YTableTd>
                <!-- Заказ склада -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.productionOrdered }}
                </YTableTd>
                <!-- Потредность на 1 шт -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.needsForIzd }}
                </YTableTd>
                <!-- Итого по заказам склада -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.needsForIzdSclad }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
          <div class="modal-need-shipments-to-sclad__info">
            Всего: {{ state.allNeedsCount }}
          </div>
          <div class="modal-need-shipment-to-sclad__hint-storage"></div>
        </div>
        <ModalShipmentsToIzed
          :id="state.selectedEntityId"
          :acess="props.acess"
          :data-testid="`ModalNeedShipmentsToSclad-ModalShipmentsToIzed${state.keyModal}`"
          :open="state.isShowOrders"
          :type="state.selectedEntityType"
          @unmount-close="unmountCloseModal"
        />
        <ModalDetal
          :id="state.selectedEntityId"
          data-testid="ModalNeedShipmentsToSclad-ModalDetal"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalProduct
          :id="state.selectedEntityId"
          data-testid="ModalNeedShipmentsToSclad-ModalProduct"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalCbed
          :id="state.selectedEntityId"
          data-testid="ModalNeedShipmentsToSclad-ModalCbed"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { modalNeedShipmentsToScladTour } from './modal-need-shipments-to-sclad.tour';/** * [TemplateDiscovery]: * Дефицит сборочных единиц * [DiscoveryConditions]: * Кликнул на ячейку в колонке "Потребность по заказам склада" */import { isAbortError, showMessage } from '@/utils/';import { isClientError } from '@pksep/reqi';import { computed, reactive, watch } from 'vue';import {  IBelonginItem,  IModalNeedShipmentsToScladProps} from '@/components/Sclad/interfaces/interfaces';import {  IzdType,  ModelCbed,  ModelProduct,  EntityTypes,  ModelDetal} from '@pksep/zod-shared';import ModalRight from '@/UI/ModalRight.vue';import { copyToClipboard } from '@/utils/copy-to-clipboard';import { IYModalEmit } from '@/UI/interfaces/interfaces';import usePopover from '@/extensions/popover/use-popover';import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';import { useProductStore } from '@/stores/product';import useSclad from '@/api/sclad';import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';import ModalCbed from '@/components/CbEd/ModalCbed.vue';const productStore = useProductStore();const { closePopover, togglePopover, state: statePopover } = usePopover();const { fetchNeedsByParents } = useSclad();const props = withDefaults(defineProps<IModalNeedShipmentsToScladProps>(), {});const emit = defineEmits<IYModalEmit>();const type = computed(() => {  switch (props.type) {    case IzdType.detal:      return 'Деталь';    case IzdType.product:      return 'Изделие';    case IzdType.material:      return 'Материал';    default:      return 'Сборка';  }});const state = reactive<{  loader: boolean;  isFetchError: boolean;  parents: IBelonginItem[];  izd: ModelCbed | ModelProduct | null;  allNeedsCount: number;  isShowOrders: boolean;  isShowDetalModal: boolean;  isShowCbedModal: boolean;  isShowProductModal: boolean;  keyModal: number;  selectedEntityId: number | null;  selectedEntityType: EntityTypes;}>({  loader: false,  isFetchError: false,  parents: [],  izd: null,  allNeedsCount: 0,  isShowOrders: false,  isShowCbedModal: false,  isShowDetalModal: false,  isShowProductModal: false,  keyModal: 0,  selectedEntityId: null,  selectedEntityType: EntityTypes.detal});const unmountClose = (): void => {  emit('unmount-close');};const unmountCloseModal = (): void => {  state.isShowOrders = false;  state.isShowCbedModal = false;  state.isShowDetalModal = false;  state.isShowProductModal = false;  state.selectedEntityId = null;  state.selectedEntityType = EntityTypes.detal;};const handleClickDesignation = (item: IBelonginItem): void => {  state.selectedEntityId = item.id;  switch (item.type) {    case IzdType.cbed:      state.isShowCbedModal = true;      break;    case IzdType.detal:      state.isShowDetalModal = true;      break;    case IzdType.product:      state.isShowProductModal = true;      break;    default:      break;  }};const init = async (): Promise<void> => {  if (!props.id || !props.type) return unmountClose();  // Сохраняем текущие данные для восстановления после ошибки обновления.  const previousIzd = state.izd;  const previousParents = state.parents;  const previousNeedsCount = state.allNeedsCount;  // Сбрасываем ошибку перед повторной загрузкой.  state.isFetchError = false;  state.loader = true;  try {    // Выполняем основной запрос модального окна.    const data = await fetchNeedsByParents({      type: props.type,      id: props.id    });    if (!data) {      state.isFetchError = true;      return;    }    if (IzdType.product === props.type) {      state.izd = await productStore.getAllProductByIdLight(props.id);    } else {      state.izd = data.izd;    }    // Пересобираем список только после успешной загрузки.    state.parents = [];    state.allNeedsCount = 0;    for (const item of data.products) {      if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;      const belonginItem = getItem(item, IzdType.product);      state.parents.push(belonginItem);      state.allNeedsCount += belonginItem.needsForIzdSclad;    }    for (const item of data.cbeds) {      if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;      const belonginItem = getItem(item, IzdType.cbed);      state.parents.push(belonginItem);      state.allNeedsCount += belonginItem.needsForIzdSclad;    }    for (const item of data.detals) {      if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;      const belonginItem = getItem(item, IzdType.detal);      state.parents.push(belonginItem);      state.allNeedsCount += belonginItem.needsForIzdSclad;    }  } catch (error) {    // Восстанавливаем последние успешно загруженные данные.    state.izd = previousIzd;    state.parents = previousParents;    state.allNeedsCount = previousNeedsCount;    // Отменённый запрос не отображаем как ошибку.    if (isAbortError(error)) return;    state.isFetchError = true;    // Сообщение показываем только для клиентской ошибки.    if (isClientError(error)) {      showMessage('', error.message, 'e');      return;    }    throw error;  } finally {    // Всегда завершаем состояние загрузки.    state.loader = false;  }};const getItem = (  item: ModelProduct | ModelCbed | ModelDetal,  type: IzdType): IBelonginItem => {  let typeLabel = 'Д';  switch (type) {    case IzdType.cbed:      typeLabel = 'СБ';      break;    case IzdType.product:      typeLabel = 'ИЗД';      break;    default:      typeLabel = 'Д';      break;  }  const popovers = [    {      value: 'Заказы',      function: () => {        state.selectedEntityId = item.id;        state.selectedEntityType = EntityTypes[type];        state.isShowOrders = true;      }    }  ];  return {    needsForIzd: item.childrenNeeds,    needsForIzdSclad: item.childrenNeeds * item.productionOrdered,    type,    designation: item.designation,    id: item.id,    name: item.name,    productionOrdered: item.productionOrdered,    shipmentsCount: item.shipmentsKolvo,    typeLabel,    popovers  };};watch(  () => props.open,  async () => {    if (props.open) {      await init();    } else {      state.parents = [];      state.allNeedsCount = 0;      state.isFetchError = false;    }  });const { startThisTour } = useTour(  'modal-need-shipments-to-sclad-tour',  modalNeedShipmentsToScladTour);
</script>
<style scoped>
.modal-need-shipments-to-sclad {
  color: var(--text-primary);
}
.modal-need-shipments-to-sclad__content,
.modal-need-shipments-to-sclad__block {
  display: flex;
  flex-direction: column;
}
.modal-need-shipments-to-sclad__content {
  gap: 15px;
}
.modal-need-shipments-to-sclad__label {
  display: flex;
  gap: 10px;
}
.modal-need-shipments-to-sclad__label-title {
  color: var(--text-brand);
}
.modal-need-shipments-to-sclad__copy {
  cursor: pointer;
}
.modal-need-shipments-to-sclad__block {
  gap: 10px;
}
.modal-need-shipments-to-sclad__head-row:first-child
  th.modal-need-shipments-to-sclad__th[rowspan='2'] {
  border-bottom: 0.5px solid var(--border-table);
}
.modal-need-shipments-to-sclad__head-row:first-child {
  background-color: var(--border-table);
  border: 0.5px solid var(--border-table);
}
.modal-need-shipments-to-sclad__table {
  --border-radius: 11px;
}
.modal-need-shipments-to-sclad__row:last-child
  .modal-need-shipments-to-sclad__td:first-child {
  border-bottom-left-radius: var(--border-radius);
}
.modal-need-shipments-to-sclad__row:last-child
  .modal-need-shipments-to-sclad__td:last-child {
  border-bottom-right-radius: var(--border-radius);
}
.modal-need-shipments-to-sclad__head-row:nth-child(2) {
  color: var(--text-brand);
}
.modal-need-shipments-to-sclad__head-row:nth-child(2)
  th.modal-need-shipments-to-sclad__th {
  height: 50px;
}
th.modal-need-shipments-to-sclad__th {
  height: 30px;
}
.modal-need-shipments-to-sclad__th_number {
  width: 50px;
}
.modal-need-shipments-to-sclad__th_type {
  width: 60px;
}
.modal-need-shipments-to-sclad__th_popover {
  width: 28px;
}
.modal-need-shipments-to-sclad__th_designation {
  width: 150px;
}
.modal-need-shipments-to-sclad__th_name {
  width: 300px;
}
.modal-need-shipments-to-sclad__th_demand {
  width: 100px;
}
.modal-need-shipments-to-sclad__th_result {
  width: 100px;
}
.modal-need-shipments-to-sclad__th_zp,
.modal-need-shipments-to-sclad__th_zs {
  width: 70px;
}
.modal-need-shipments-to-sclad th.modal-need-shipments-to-sclad__th_zp {
  border-left: 0.5px solid var(--border-table);
}
.modal-need-shipments-to-sclad__td {
  --td-vertical-padding: 9px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.modal-need-shipments-to-sclad__wrapper {
  display: flex;
  justify-content: center;
}
.modal-need-shipments-to-sclad__info {
  color: var(--text-brand);
  font-weight: 700;
}
.modal-need-shipments-to-sclad .modal-need-shipments-to-sclad__tooltip {
  display: flex;
}
</style>
<template>
  <ModalRight
    v-bind="props"
    class="modal-need-shipments-to-sclad"
    width="998px"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-refresh="init"
  >
    <template #title>Принадлежность</template>
    <template #default>
      <div class="modal-need-shipments-to-sclad__content">
        <div class="modal-need-shipments-to-sclad__label">
          <div class="modal-need-shipments-to-sclad__label-title">
            {{ type }}:
          </div>
          <div class="modal-need-shipments-to-sclad__label-value">
            {{ state.izd?.name || '-' }}
          </div>
          <YTooltip
            class="modal-need-shipments-to-sclad__tooltip"
            hint="Копировать"
            position="top-right"
          >
            <YIcon
              class="modal-need-shipments-to-sclad__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.izd?.name)"
            />
          </YTooltip>
        </div>
        <div
          v-if="props.type !== IzdType.product"
          class="modal-need-shipments-to-sclad__label"
        >
          <div class="modal-need-shipments-to-sclad__label-title">
            Обозначение:
          </div>
          <div class="modal-need-shipments-to-sclad__label-value">
            {{ state.izd?.designation || '-' }}
          </div>
          <YTooltip
            class="modal-need-shipments-to-sclad__tooltip"
            hint="Копировать"
            position="top-right"
          >
            <YIcon
              class="modal-need-shipments-to-sclad__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.izd?.designation)"
            />
          </YTooltip>
        </div>
        <div class="modal-need-shipments-to-sclad__block">
          <YTable class="modal-need-shipments-to-sclad__table">
            <template #head>
              <YHeadTableRow class="modal-need-shipments-to-sclad__head-row">
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_number"
                  rowspan="2"
                >
                  №
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_popover"
                  rowspan="2"
                />
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_type"
                  rowspan="2"
                >
                  Тип
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_designation"
                  rowspan="2"
                >
                  Обозначение
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_name"
                  rowspan="2"
                >
                  Наименование
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_count"
                  colspan="2"
                >
                  Кол-во
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_demand"
                  rowspan="2"
                >
                  Потребность на 1 шт
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_result"
                  rowspan="2"
                >
                  Итого по заказам склада
                </YTableTh>
              </YHeadTableRow>
              <YHeadTableRow class="modal-need-shipments-to-sclad__head-row">
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_zp"
                >
                  ЗП
                </YTableTh>
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_zs"
                >
                  ЗС
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="(item, inx) of state.parents"
                :key="inx"
                class="modal-need-shipments-to-sclad__row"
              >
                <!-- Номер -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ inx + 1 }}
                </YTableTd>
                <!-- Действия -->
                <YTableTd
                  class="modal-need-shipments-to-sclad__td"
                  @click.stop="togglePopover(item.id, $event)"
                >
                  <div class="modal-need-shipments-to-sclad__wrapper">
                    <ActionPopover
                      class="modal-need-shipments-to-sclad__popover"
                      hint-teleport-to=".modal-need-shipment-to-sclad__hint-storage"
                      tooltip="Заказы"
                      :is-show="statePopover.popoverOpen[item.id]"
                      :options="item.popovers"
                      @click.stop="togglePopover(item.id, $event)"
                      @close="closePopover(item.id)"
                    />
                  </div>
                </YTableTd>
                <!-- Тип -->
                <YTableTd class="modal-need-shipments-to-sclad__td">
                  <YBadges
                    class="modal-need-shipments-to-sclad__badges"
                    type="contrast-blue"
                    disabled
                    :text="item.typeLabel"
                  />
                </YTableTd>
                <!-- Обозначение -->
                <YTableTd
                  class="modal-need-shipments-to-sclad__td link"
                  @click="handleClickDesignation(item)"
                >
                  {{ item?.designation }}
                </YTableTd>
                <!-- Наименование -->
                <YTableTd class="modal-need-shipments-to-sclad__td">
                  {{ item.name }}
                </YTableTd>
                <!-- Заказ производства -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.shipmentsCount }}
                </YTableTd>
                <!-- Заказ склада -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.productionOrdered }}
                </YTableTd>
                <!-- Потредность на 1 шт -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.needsForIzd }}
                </YTableTd>
                <!-- Итого по заказам склада -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.needsForIzdSclad }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
          <div class="modal-need-shipments-to-sclad__info">
            Всего: {{ state.allNeedsCount }}
          </div>
          <div class="modal-need-shipment-to-sclad__hint-storage"></div>
        </div>
        <ModalShipmentsToIzed
          :id="state.selectedEntityId"
          :acess="props.acess"
          :data-testid="`ModalNeedShipmentsToSclad-ModalShipmentsToIzed${state.keyModal}`"
          :open="state.isShowOrders"
          :type="state.selectedEntityType"
          @unmount-close="unmountCloseModal"
        />
        <ModalDetal
          :id="state.selectedEntityId"
          data-testid="ModalNeedShipmentsToSclad-ModalDetal"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalProduct
          :id="state.selectedEntityId"
          data-testid="ModalNeedShipmentsToSclad-ModalProduct"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalCbed
          :id="state.selectedEntityId"
          data-testid="ModalNeedShipmentsToSclad-ModalCbed"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';/** * [TemplateDiscovery]: * Дефицит сборочных единиц * [DiscoveryConditions]: * Кликнул на ячейку в колонке "Потребность по заказам склада" */import { isAbortError, showMessage } from '@/utils/';import { isClientError } from '@pksep/reqi';import { computed, reactive, watch } from 'vue';import {  IBelonginItem,  IModalNeedShipmentsToScladProps} from '@/components/Sclad/interfaces/interfaces';import {  IzdType,  ModelCbed,  ModelProduct,  EntityTypes,  ModelDetal} from '@pksep/zod-shared';import ModalRight from '@/UI/ModalRight.vue';import { copyToClipboard } from '@/utils/copy-to-clipboard';import { IYModalEmit } from '@/UI/interfaces/interfaces';import usePopover from '@/extensions/popover/use-popover';import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';import { useProductStore } from '@/stores/product';import useSclad from '@/api/sclad';import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';import ModalCbed from '@/components/CbEd/ModalCbed.vue';const productStore = useProductStore();const { closePopover, togglePopover, state: statePopover } = usePopover();const { fetchNeedsByParents } = useSclad();const props = withDefaults(defineProps<IModalNeedShipmentsToScladProps>(), {});const emit = defineEmits<IYModalEmit>();const type = computed(() => {  switch (props.type) {    case IzdType.detal:      return 'Деталь';    case IzdType.product:      return 'Изделие';    case IzdType.material:      return 'Материал';    default:      return 'Сборка';  }});const state = reactive<{  loader: boolean;  isFetchError: boolean;  parents: IBelonginItem[];  izd: ModelCbed | ModelProduct | null;  allNeedsCount: number;  isShowOrders: boolean;  isShowDetalModal: boolean;  isShowCbedModal: boolean;  isShowProductModal: boolean;  keyModal: number;  selectedEntityId: number | null;  selectedEntityType: EntityTypes;}>({  loader: false,  isFetchError: false,  parents: [],  izd: null,  allNeedsCount: 0,  isShowOrders: false,  isShowCbedModal: false,  isShowDetalModal: false,  isShowProductModal: false,  keyModal: 0,  selectedEntityId: null,  selectedEntityType: EntityTypes.detal});const unmountClose = (): void => {  emit('unmount-close');};const unmountCloseModal = (): void => {  state.isShowOrders = false;  state.isShowCbedModal = false;  state.isShowDetalModal = false;  state.isShowProductModal = false;  state.selectedEntityId = null;  state.selectedEntityType = EntityTypes.detal;};const handleClickDesignation = (item: IBelonginItem): void => {  state.selectedEntityId = item.id;  switch (item.type) {    case IzdType.cbed:      state.isShowCbedModal = true;      break;    case IzdType.detal:      state.isShowDetalModal = true;      break;    case IzdType.product:      state.isShowProductModal = true;      break;    default:      break;  }};const init = async (): Promise<void> => {  if (!props.id || !props.type) return unmountClose();  // Сохраняем текущие данные для восстановления после ошибки обновления.  const previousIzd = state.izd;  const previousParents = state.parents;  const previousNeedsCount = state.allNeedsCount;  // Сбрасываем ошибку перед повторной загрузкой.  state.isFetchError = false;  state.loader = true;  try {    // Выполняем основной запрос модального окна.    const data = await fetchNeedsByParents({      type: props.type,      id: props.id    });    if (!data) {      state.isFetchError = true;      return;    }    if (IzdType.product === props.type) {      state.izd = await productStore.getAllProductByIdLight(props.id);    } else {      state.izd = data.izd;    }    // Пересобираем список только после успешной загрузки.    state.parents = [];    state.allNeedsCount = 0;    for (const item of data.products) {      if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;      const belonginItem = getItem(item, IzdType.product);      state.parents.push(belonginItem);      state.allNeedsCount += belonginItem.needsForIzdSclad;    }    for (const item of data.cbeds) {      if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;      const belonginItem = getItem(item, IzdType.cbed);      state.parents.push(belonginItem);      state.allNeedsCount += belonginItem.needsForIzdSclad;    }    for (const item of data.detals) {      if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;      const belonginItem = getItem(item, IzdType.detal);      state.parents.push(belonginItem);      state.allNeedsCount += belonginItem.needsForIzdSclad;    }  } catch (error) {    // Восстанавливаем последние успешно загруженные данные.    state.izd = previousIzd;    state.parents = previousParents;    state.allNeedsCount = previousNeedsCount;    // Отменённый запрос не отображаем как ошибку.    if (isAbortError(error)) return;    state.isFetchError = true;    // Сообщение показываем только для клиентской ошибки.    if (isClientError(error)) {      showMessage('', error.message, 'e');      return;    }    throw error;  } finally {    // Всегда завершаем состояние загрузки.    state.loader = false;  }};const getItem = (  item: ModelProduct | ModelCbed | ModelDetal,  type: IzdType): IBelonginItem => {  let typeLabel = 'Д';  switch (type) {    case IzdType.cbed:      typeLabel = 'СБ';      break;    case IzdType.product:      typeLabel = 'ИЗД';      break;    default:      typeLabel = 'Д';      break;  }  const popovers = [    {      value: 'Заказы',      permission: ORDERS_LIST_VIEW_POLICY,      function: () => {        state.selectedEntityId = item.id;        state.selectedEntityType = EntityTypes[type];        state.isShowOrders = true;      }    }  ];  return {    needsForIzd: item.childrenNeeds,    needsForIzdSclad: item.childrenNeeds * item.productionOrdered,    type,    designation: item.designation,    id: item.id,    name: item.name,    productionOrdered: item.productionOrdered,    shipmentsCount: item.shipmentsKolvo,    typeLabel,    popovers  };};watch(  () => props.open,  async () => {    if (props.open) {      await init();    } else {      state.parents = [];      state.allNeedsCount = 0;      state.isFetchError = false;    }  });
</script>
<style scoped>
.modal-need-shipments-to-sclad {
  color: var(--text-primary);
}
.modal-need-shipments-to-sclad__content,
.modal-need-shipments-to-sclad__block {
  display: flex;
  flex-direction: column;
}
.modal-need-shipments-to-sclad__content {
  gap: 15px;
}
.modal-need-shipments-to-sclad__label {
  display: flex;
  gap: 10px;
}
.modal-need-shipments-to-sclad__label-title {
  color: var(--text-brand);
}
.modal-need-shipments-to-sclad__copy {
  cursor: pointer;
}
.modal-need-shipments-to-sclad__block {
  gap: 10px;
}
.modal-need-shipments-to-sclad__head-row:first-child
  th.modal-need-shipments-to-sclad__th[rowspan='2'] {
  border-bottom: 0.5px solid var(--border-table);
}
.modal-need-shipments-to-sclad__head-row:first-child {
  background-color: var(--border-table);
  border: 0.5px solid var(--border-table);
}
.modal-need-shipments-to-sclad__table {
  --border-radius: 11px;
}
.modal-need-shipments-to-sclad__row:last-child
  .modal-need-shipments-to-sclad__td:first-child {
  border-bottom-left-radius: var(--border-radius);
}
.modal-need-shipments-to-sclad__row:last-child
  .modal-need-shipments-to-sclad__td:last-child {
  border-bottom-right-radius: var(--border-radius);
}
.modal-need-shipments-to-sclad__head-row:nth-child(2) {
  color: var(--text-brand);
}
.modal-need-shipments-to-sclad__head-row:nth-child(2)
  th.modal-need-shipments-to-sclad__th {
  height: 50px;
}
th.modal-need-shipments-to-sclad__th {
  height: 30px;
}
.modal-need-shipments-to-sclad__th_number {
  width: 50px;
}
.modal-need-shipments-to-sclad__th_type {
  width: 60px;
}
.modal-need-shipments-to-sclad__th_popover {
  width: 28px;
}
.modal-need-shipments-to-sclad__th_designation {
  width: 150px;
}
.modal-need-shipments-to-sclad__th_name {
  width: 300px;
}
.modal-need-shipments-to-sclad__th_demand {
  width: 100px;
}
.modal-need-shipments-to-sclad__th_result {
  width: 100px;
}
.modal-need-shipments-to-sclad__th_zp,
.modal-need-shipments-to-sclad__th_zs {
  width: 70px;
}
.modal-need-shipments-to-sclad th.modal-need-shipments-to-sclad__th_zp {
  border-left: 0.5px solid var(--border-table);
}
.modal-need-shipments-to-sclad__td {
  --td-vertical-padding: 9px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.modal-need-shipments-to-sclad__wrapper {
  display: flex;
  justify-content: center;
}
.modal-need-shipments-to-sclad__info {
  color: var(--text-brand);
  font-weight: 700;
}
.modal-need-shipments-to-sclad .modal-need-shipments-to-sclad__tooltip {
  display: flex;
}
</style>
