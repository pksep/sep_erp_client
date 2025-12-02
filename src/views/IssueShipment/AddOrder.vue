<template>
  <div class="add-order-component" :data-testid="props.dataTestid">
    <h3
      v-if="!Number(route.params.parent)"
      :data-testid="`${props.dataTestid}-EditTitle`"
    >
      {{
        route.params?.edit === 'true'
          ? 'Редактирование заказа '
          : 'Создать заказ'
      }}
      {{ state.numberOrder }}
    </h3>
    <h3 v-else :data-testid="`${props.dataTestid}-AddTitle`">
      Добавить позицию к заказу {{ state.parentShipment?.number_order }}
    </h3>
    <div :data-testid="`${props.dataTestid}-AddOrderComponenets`">
      <div
        class="add-order-component__info"
        :data-testid="`${props.dataTestid}-AddOrderComponenets-Info`"
      >
        <div
          class="add-order-component__info__left"
          :data-testid="`${props.dataTestid}-AddOrderComponenets-Left`"
        >
          <div
            class="add-order-component__info__left__header"
            :data-testid="`${props.dataTestid}-AddOrderComponenets-Header`"
          >
            <div
              :data-testid="`${props.dataTestid}-AddOrderComponenets-Quantity`"
            >
              <label :data-testid="`${props.dataTestid}-Quantity-Label`"
                >Количество:</label
              >
              <YInputNumber
                class="add-order-component__input initial"
                :min="1"
                v-model="state.kol"
                :data-testid="`${props.dataTestid}-Quantity-InputNumber`"
              />

              <label
                for="bron"
                :data-testid="`${props.dataTestid}-Quantity-Highlight`"
                >Выделить в поиске</label
              >
              <YCheckbox
                id="bron"
                v-model="state.bron"
                :data-testid="`${props.dataTestid}-Quantity-Checkbox`"
              />
            </div>

            <div :data-testid="`${props.dataTestid}-DateOrder`">
              <label :data-testid="`${props.dataTestid}-DateOrder-Label`"
                >Дата заказа:</label
              >
              <YCalendar
                @change="changeDatePicter"
                :set-date="state.date_order"
                :data-testid="`${props.dataTestid}-DateOrder-Calendar`"
              />
              <label :data-testid="`${props.dataTestid}-DateShippingPlan`"
                >Дата план. отгрузки:</label
              >
              <YCalendar
                @change="changeDateShipments"
                :set-date="state.date_shipments"
                :data-testid="`${props.dataTestid}-DateShippingPlan-Calendar`"
              />
              <label :data-testid="`${props.dataTestid}-DateByUrgency-Label`"
                >Дата по срочности:</label
              >
              <YCalendar
                @change="changeDateByUrgency"
                :set-date="state.date_by_urgency"
                :data-testid="`${props.dataTestid}-DateByUrgency-Calendar`"
              />
            </div>
          </div>

          <div
            class="add-order-component__info__left__content"
            :data-testid="`${props.dataTestid}-LeftContent`"
          >
            <div
              class="complectaion_block"
              :data-testid="`${props.dataTestid}-LeftContent-ComplectaionBlock`"
            >
              <ShipmentComplect
                :select-product="state.selectedProduct"
                :kol="state.kol"
                in-editor
                :data-testid="`${props.dataTestid}-ShipmentComplect`"
              />
            </div>
            <div
              class="file_content"
              :data-testid="`${props.dataTestid}-FileContent`"
            >
              <h3 :data-testid="`${props.dataTestid}-MediaFile`">
                Медиа файлы
              </h3>
              <AttachFileComponent
                :data-testid="`${props.dataTestid}-MediaFile`"
                v-model="state.documentsData"
                editable
              />
            </div>
          </div>
        </div>

        <div
          class="add-order-component__info__right"
          :data-testid="`${props.dataTestid}-RightContent`"
        >
          <div
            class="attachments-section"
            :data-testid="`${props.dataTestid}-RightContent-AttachmentsSection`"
          >
            <div
              :class="{
                'attachments-item': true,
                'attachments-empty': !state.selectedProduct
              }"
              :data-testid="`${props.dataTestid}-RightContent-AttachmentsSection`"
            >
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Product-Title`"
                >Изделие:</span
              >
              <YTooltip
                position="top-center"
                hint="Кастомное изделие"
                v-if="state.selectedProduct?.is_custom"
                :data-testid="`${props.dataTestid}-Product-Tooltip`"
              >
                <div
                  class="custom-icon"
                  :data-testid="`${props.dataTestid}-Product-Ki`"
                >
                  КИ
                </div>
              </YTooltip>
              <div
                class="attachments-value"
                :data-testid="`${props.dataTestid}-AttachmentsValue`"
              >
                <span
                  v-if="!!state.selectedProduct"
                  class="link break-all"
                  @click="openChangeProductModal"
                  :data-testid="`${props.dataTestid}-AttachmentsValue-Link`"
                  >{{ state.selectedProduct?.name }}
                  <AlertTriangle
                    v-if="state.selectedProduct?.attention"
                    :text="state.selectedProduct?.description" />
                  <DiscontinuedIcon v-if="state.selectedProduct?.discontinued"
                /></span>
                <div
                  class="attachments-buttons"
                  :data-testid="`${props.dataTestid}-AttachmentsButtons-Wrapper`"
                >
                  <YButton
                    @click="openChangeProductModal"
                    :data-testid="`${props.dataTestid}-AttachmentsButtons-Select`"
                    >Выбрать</YButton
                  >
                  <YButton
                    class="attachments-buttons__button"
                    @click="copyProduct"
                    :disabled="!state.selectedProduct"
                    :data-testid="`${props.dataTestid}-AttachmentsButtons-CopyProduct`"
                  >
                    <template #left-icon>
                      <YIcon width="16" height="16" name="plus16" />
                    </template>
                    Создать копированием</YButton
                  >
                </div>
              </div>
            </div>
            <div
              :class="{
                'attachments-item': true,
                'attachments-empty': !state.selectedCompany
              }"
              :data-testid="`${props.dataTestid}-Buyer`"
            >
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Buyer-Title`"
                >Покупатель:</span
              >
              <div
                class="attachments-value"
                :data-testid="`${props.dataTestid}-Buyer-AttachmentValue`"
              >
                <span
                  v-if="!!state.selectedCompany"
                  class="link break-all"
                  :data-testid="`${props.dataTestid}-Buyer-SelectedCompany`"
                  @click="state.openModalBuyer = true"
                  >{{ state.selectedCompany?.name }}</span
                >
                <div
                  class="attachments-buttons"
                  :data-testid="`${props.dataTestid}-Buyer-AttachmentsButtons`"
                >
                  <YButton
                    @click="openBuyersModal"
                    :data-testid="`${props.dataTestid}-OpenBuyersButton`"
                    >Выбрать</YButton
                  >
                </div>
              </div>
            </div>
            <div
              :class="{
                'attachments-item': true,
                'attachments-empty': !state.base
              }"
              :data-testid="`${props.dataTestid}-Base`"
            >
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Base-Title`"
                >Основание:</span
              >
              <span
                class="title"
                v-if="!state.base"
                :data-testid="`${props.dataTestid}-Base-Empty`"
                >-</span
              >
              <span
                v-else
                class="link break-all"
                @click="handleOpenModalDocument"
                :data-testid="`${props.dataTestid}-Base-HandleOpenModalDocument`"
                >{{ toShortText(state.base) }}</span
              >
            </div>
            <div
              :class="{
                'attachments-item': true,
                'attachments-empty': !state.base
              }"
              :data-testid="`${props.dataTestid}-Base`"
            >
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Base-Title`"
                >Менеджер:</span
              >
              <YBaseFilter
                v-model="state.selectUser"
                title="Менеджер:"
                class="addorder__select-filter"
                default-option="Не выбран"
                is-search
                :data-testid="`${props.dataTestid}-Base-SelectFilter`"
                :options="state.userOptions"
                @change="handleManagerSelect"
              />
            </div>
          </div>
          <div
            class="description-section"
            :data-testid="`${props.dataTestid}-Description`"
          >
            <h3 :data-testid="`${props.dataTestid}-Description-Title`">
              Примечание
            </h3>
            <YTextarea
              maxlength="250"
              v-model="state.description"
              :data-testid="`${props.dataTestid}-Description-Textarea`"
              class="initial description-section__textarea"
              placeholder="Введите Примечание"
            />
          </div>
          <YButton
            :disabled="route.params.edit !== 'true'"
            class="history-btn"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryChanges`"
            @click="state.historyModal = true"
            >История изменений</YButton
          >
        </div>
      </div>

      <div
        v-if="
          state.childrens && state.childrens.length && state.getOneShipments?.id
        "
        class="table-section"
        :data-testid="`${props.dataTestid}-TableSection`"
      >
        <div
          :data-testid="`${props.dataTestid}-TableSection-PositionInAccount`"
        >
          <h4 :data-testid="`${props.dataTestid}-PositionInAccount-Title`">
            Все позиции по заказу
          </h4>
          <div class="add-order__table-wrapper">
            <ShipmentsTable
              @setProps="setShipments"
              :shipments="state.childrensToShow"
              :shipment-status="[statusShipment.all]"
              :parent-id="state.shipIdForChildren"
              in-modal
              :data-testid="`${props.dataTestid}-PositionInAccount-ShipmentsTable`"
            />
          </div>
        </div>
      </div>

      <ButtonSaveAndCancel
        @save="saveOrder"
        exit-path="issueshipment"
        route-name="issueshipment-edit"
        :type="ActionEntityTypes.shipment"
        :action="
          route.params.edit === 'true' ? ActionsEnum.update : ActionsEnum.create
        "
        :name="state.numberOrder"
        @print="printPage"
        :data-testid="`${props.dataTestid}-ButtonSaveAndCancel`"
        :parent-id="state.shipIdForChildren"
      />

      <ModalProduct
        :open="state.openModalProduct"
        :id="state.selectedProduct?.id"
        :data-testid="`${props.dataTestid}-ModalProduct`"
        @unmount="state.openModalProduct = false"
      />

      <ModalListProduct
        v-if="state.showProduct"
        @change="unmountProduct"
        @unmount="state.showProduct = false"
        :data-testid="`${props.dataTestid}-ModalListProduct`"
        :default-product="state.selectedProduct"
      />

      <ModalListBuyer
        v-if="state.showBuyersModal"
        @change="unmountBuyer"
        @unmount="state.showBuyersModal = false"
        :default-buyer="state.selectedCompany"
        :data-testid="`${props.dataTestid}-ModalListBuyer`"
      />

      <ModalCompany
        :open="state.openModalBuyer"
        :id="state.selectedCompany?.id"
        @close="state.openModalBuyer = false"
        :data-testid="`${props.dataTestid}-ModalCompany`"
        view-only
      />

      <ModalOpenFile
        :open="state.openModalBase"
        :parametrs="state.baseFile"
        :data-testid="`${props.dataTestid}-ModalOpenFile`"
        @unmount-close="unmountCloseModal"
      />

      <ModalHistoryAction
        :open="state.historyModal"
        :type="ActionEntityTypes.shipment"
        :entity-id="state.getOneShipments?.id"
        :name="state.historyActionName"
        :data-testid="`${props.dataTestid}-ModalHistoryAction`"
        @unmount-close="state.historyModal = false"
      />

      <PrintComplect
        v-if="state.tablebody"
        :shipments="state.getOneShipments"
        @unmount_print="unmount_print"
        :data-testid="`${props.dataTestid}-ModalPrintComplect`"
      />
    </div>
    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0
 * [DiscoveryConditions]:
 *
 */

import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage, toShortText } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import {
  ActionEntityTypes,
  EnumCompanyType,
  IzdType,
  openInNewTab,
  statusShipment
} from '@pksep/zod-shared';
import { useCompanyStore } from '@/stores/company';
import { useUsersStore } from '@/stores/users';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable.vue';
import ShipmentComplect from '@/components/IssueShipment/ShipmentComplect.vue';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import ModalListProduct from '@/components/BaseProduct/ModalListProduct.vue';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import PrintComplect from '@/components/IssueShipment/PrintComplect.vue';
import Loader from '@/UI/Loader.vue';
import type { IDataTestidProp } from '@/utils/types/types';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const companyStore = useCompanyStore();
const authStore = useAuthStore();
const userStore = useUsersStore();
const route = useRoute();
const router = useRouter();

const props = withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'AddOrder'
});

const state = reactive({
  showProduct: false,
  openModalProduct: false,
  isSwitchedProduct: false,
  showBuyersModal: false,
  openModalBuyer: false,
  openModalBase: false,
  baseFile: null,
  historyModal: false,
  idWithThisDesignation: Number(route.params.id),
  loader: false,
  formData: new FormData(),
  showBuyer: false,
  documentsData: [],
  date_order: new Date(),
  date_shipments: new Date(),
  date_by_urgency: null,
  kol: 1,
  bron: false,
  base: '',
  buyer: 0,
  selectedProduct: null,
  selectedCompany: null,
  description: '',
  nameCustomProduct: '',
  isCustomProduct: false,
  numberOrder: null,
  childrens: [],
  childrensToShow: [],
  tablebody: false,
  historyActionName: computed(() => [
    {
      key: 'Номер заказа:',
      value: state.numberOrder
    }
  ]),
  userOptions: [],
  changeKol: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  parentShipment: null,
  selectUser: '',
  shipIdForChildren: null
});

const printPage = () => {
  state.tablebody = true;
};

const unmount_print = () => {
  state.tablebody = false;
};

watch(
  () => state.kol,
  (newVal, OldValue) => {
    if (newVal !== OldValue) {
      state.changeKol = true;
    }
  }
);

watch(
  () => state.isCustomProduct,
  async val => {
    if (val) {
      await changeKolForCustom();
    } else {
      if (state.isSwitchedProduct) {
        state.list_cbed_detal = [];
        state.list_hidden_cbed_detal = [];
      }
    }
    await nextTick();

    state.changeKol = false;
  }
);

watch(
  () => state.getOneShipments,
  val => {
    if (!val) return false;
  }
);

watch(
  () => state.documentsData,
  () => {
    state.base = state.documentsData.find(doc => doc.ava)?.name || '';
  }
);

const setShipments = data => {
  state.childrensToShow = data ? data.slice() : [];
};

const organiseListCbedDetal = (entity: any, type: IzdType) => {
  return {
    type: type,
    entity: {
      id: entity.id,
      name: entity.name,
      designation: entity.designation
    },
    kol: entity.quantity
  };
};

const openChangeProductModal = (): void => {
  if (
    route.params.edit === 'true' &&
    state?.getOneShipments?.id &&
    state.getOneShipments?.sh_complits?.length
  )
    return showMessage(
      '',
      'Вы не можете сменить изделие для заказа с активными отгрузками.',
      'w'
    );
  state.showProduct = true;
};

const unmountCloseModal = (): void => {
  state.openModalBase = false;
};

const unmountBuyer = async buyer => {
  state.selectedCompany = buyer;
};

const unmountProduct = async product => {
  if (!product) return;
  state.isCustomProduct = false;
  state.list_cbed_detal = [];
  state.loader = true;
  if (route.params.edit === 'true' && state.isCustomProduct) {
    state.isSwitchedProduct = true;
  }

  state.isCustomProduct = product.is_custom;

  state.listCbed = product.listCbed;
  state.listDetal = product.listDetal;
  state.listPokDet = product.listPokDet;
  state.materialList = product.materialList;

  state.kol = 1;
  state.selectedProduct = product;
  state.changeKol = false;
  state.loader = false;
};

const changeKolForCustom = async () => {
  state.loader = true;
  state.list_cbed_detal = [];
  state.list_hidden_cbed_detal = [];

  for (const listCbedItem of state.selectedProduct?.listCbed) {
    state.list_cbed_detal.push(
      organiseListCbedDetal(listCbedItem, IzdType.cbed)
    );
  }

  for (const listDetalItem of state.selectedProduct?.listDetal) {
    state.list_cbed_detal.push(
      organiseListCbedDetal(listDetalItem, IzdType.detal)
    );
  }
  state.loader = false;
};

const editVariable = async () => {
  state.date_order = new Date(state.getOneShipments?.date_order);
  state.date_shipments = new Date(state.getOneShipments?.date_shipments);
  state.date_by_urgency =
    state.getOneShipments?.date_by_urgency === null
      ? null
      : new Date(state.getOneShipments?.date_by_urgency);
  state.kol = state.getOneShipments?.kol;
  state.bron = state.getOneShipments?.bron;
  state.base = state.getOneShipments?.base;
  state.buyer = state.getOneShipments?.buyer?.id;
  state.numberOrder = state.getOneShipments?.number_order;
  state.isCustomProduct = state.getOneShipments?.is_custom_product;

  if (state.getOneShipments?.product?.id) {
    const res = await productStore.getAllProductByIdLight(
      state.getOneShipments?.product?.id
    );
    if (res?.id) state.selectedProduct = res;

    if (state.isCustomProduct && state.selectedProduct) {
      const { name } = state.selectedProduct;
      const chank = name?.split('№')[0];
      state.nameCustomProduct = chank?.split('КИ')[1]?.trim();
    }
  }

  if (state.getOneShipments?.company_id) {
    state.selectedCompany = state.getOneShipments.company;
  }

  if (state.getOneShipments?.manager_id) {
    state.selectUser = state.getOneShipments.managers?.login;
  }

  if (state.getOneShipments?.documents)
    state.documentsData = state.getOneShipments.documents;
  try {
    if (state.getOneShipments?.list_cbed_detal)
      state.list_cbed_detal = JSON.parse(state.getOneShipments.list_cbed_detal);
    if (state.getOneShipments?.list_hidden_cbed_detal)
      state.list_hidden_cbed_detal = JSON.parse(
        state.getOneShipments.list_hidden_cbed_detal
      );
  } catch (e) {
    console.error(e);
  }
  state.description = state.getOneShipments.description;

  await nextTick();
  state.changeKol = false;
};

const updateData = async (id = Number(route.params.id)) => {
  const shipments = await shipmentsStore.fetchAllShipmentsById({
    id: +id,
    light: true
  });
  if (!shipments) {
    state.loader = false;
    return router.push({ name: 'not-found' });
  }
  shipmentsStore.setOneShipment(shipments);
  await editVariable();

  state.selectProductId = shipments.productId;

  state.shipIdForChildren = shipments.parent_id || shipments.id;

  const childrens = await shipmentsStore.fetchIncludesFolderSh({
    id: state.shipIdForChildren,
    includes: ['childrens']
  });
  if (childrens) {
    state.childrens = [childrens, ...childrens.childrens];
  } else {
    state.childrens = [shipments];
  }

  state.childrensToShow = state.childrens.slice();
};

const changeDatePicter = (date: Date): void => {
  state.date_order = date;
};

const changeDateShipments = (date: Date): void => {
  state.date_shipments = date;
};

const changeDateByUrgency = (date: Date): void => {
  state.date_by_urgency = date;
};

const copyProduct = () => {
  const { href } = router.resolve({
    name: 'product-edit',
    params: {
      id: state.selectedProduct.id,
      copy: 'true'
    }
  });
  openInNewTab(href);
};

const openBuyersModal = () => {
  state.showBuyersModal = true;
};

const handleOpenModalDocument = () => {
  state.baseFile = state.documentsData.find(
    sh => sh.name === state.getOneShipments.base
  );
  if (state.baseFile) {
    state.openModalBase = true;
  }
};

const handleManagerSelect = (user: string): void => {
  state.selectUser = state.userOptions.find(item => item.value === user)?.key;
  state.userOptions = state.userOptions.map(item => ({
    key: item.key,
    value: item.value,
    used: item.key === state.selectUser,
    id: item.id
  }));
};

const saveOrder = async () => {
  if (
    state.idWithThisDesignation !== Number(route.params.id) &&
    state.idWithThisDesignation &&
    state.isCustomProduct
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
  if (!state.isCustomProduct && !state.selectedProduct)
    return showMessage('', 'Выберите Изделие', 'w');

  if (!state.selectedCompany)
    return showMessage('', 'Выберите Покупателя или склад', 'w');

  if (!state.date_order) return showMessage('', 'Выберите Дата заказа', 'w');

  if (!state.date_shipments)
    return showMessage('', 'Выберите Дата план. отгрузки', 'w');

  const data = {
    date_order: state.date_order,
    date_shipments: state.date_shipments,
    date_by_urgency: state.date_by_urgency,
    kol: state.kol,
    bron: state.bron,
    base: state.base,
    buyer: state.selectedCompany.id,
    is_custom_product: state.isCustomProduct,
    description: state.description,
    name_custom_product: state.nameCustomProduct,
    manager_id: state.userOptions.find(item => item.used)?.id
  };

  data['documentsData'] = JSON.stringify(state.documentsData.map(d => d.id));

  if (state.selectedProduct) {
    data['product'] = {
      id: state.selectedProduct.id,
      name: state.selectedProduct.name
    };
  }

  try {
    state.formData = new FormData();
    if (route.params.edit === 'true') {
      data['id'] = state.getOneShipments?.id;
      state.formData.append('data', JSON.stringify(data));

      state.loader = true;
      const res = await shipmentsStore.fetchUpdateShipments(state.formData);
      state.loader = false;

      if (res) {
        showMessage('', 'Заказ успешно обновлен!', 's');
      } else {
        showMessage('', 'Произошла ошибка при создании заказа', 'e');
      }
      setTimeout(() => window.location.reload(), 1000);
      return;
    }

    if (Number(route.params.parent))
      data['parent_id'] = state.shipIdForChildren;

    state.formData.append('data', JSON.stringify(data));

    state.loader = true;
    const res = await shipmentsStore.fetchCreateShipments(state.formData);

    state.loader = false;

    if (res) {
      state.loader = true;
      showMessage('', 'Заказ успешно создан!', 's');

      const route = router.resolve({
        name: 'issueshipment-edit-order',
        params: {
          edit: 'true',
          parent: 'false',
          id: res.id
        }
      });
      setTimeout(() => {
        router.push(route.fullPath).then(() => {
          window.location.reload();
        });
      }, 1500);
      state.loader = false;
    } else {
      if (Number(route.params.parent))
        data['parent_id'] = state.shipIdForChildren;

      state.formData.append('data', JSON.stringify(data));

      state.loader = true;
      const res = await shipmentsStore.fetchCreateShipments(state.formData);

      state.loader = false;

      if (res) {
        state.loader = true;
        showMessage('', 'Заказ успешно создан!', 's');
        setTimeout(() => {
          router
            .push({
              name: 'issueshipment-edit-order',
              params: {
                edit: 'true',
                parent: 'false',
                id: res.id
              }
            })
            .then(() => {
              window.location.reload();
            });
        }, 1500);
        state.loader = false;
      } else {
        showMessage('', 'Произошла ошибка при создании заказа', 'e');
      }
    }
  } catch (err) {
    showMessage('', 'Произошла ошибка', 'e');
    console.error(err);
  }
};

watch(
  () => route.params,
  () => {
    if (route.params?.edit === 'true') {
      updateData();
    }
  },
  { deep: true }
);

onMounted(async () => {
  const { parent: parent_id, edit, id: params_id } = route.params;

  if (edit === 'true' && !params_id) {
    return router.push({ name: 'not-found' });
  }

  state.loader = true;

  await companyStore.fetchAllCompaniesPagination({
    filterByTypes: [EnumCompanyType.buyer]
  });

  state.listCbed = [];
  state.listDetal = [];
  state.listPokDet = [];
  state.materialList = [];

  await userStore.getAllUsers({ light: true, checkedCache: false });

  state.selectUser = authStore.getAuth?.login;

  if (edit === 'true') {
    await updateData();
  } else if (Number(parent_id)) {
    shipmentsStore.filterToParentShipments(Number(parent_id));
    const parentShipment = await shipmentsStore.fetchAllShipmentsById({
      id: Number(parent_id),
      light: true
    });
    state.shipIdForChildren = parentShipment.parent_id || parentShipment.id;
    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: Number(parent_id),
      includes: ['childrens']
    });
    if (childrens) {
      state.childrens = [childrens, ...childrens.childrens];
    } else {
      state.childrens = [parentShipment];
    }
    state.childrensToShow = state.childrens.slice();
    if (parentShipment) {
      state.parentShipment = parentShipment;
      state.date_order = new Date(parentShipment.date_order);
      state.date_shipments = new Date(parentShipment.date_shipments);
      state.date_by_urgency =
        parentShipment.date_by_urgency === null
          ? null
          : new Date(parentShipment.date_by_urgency);
      state.selectedCompany = parentShipment.company;
      state.description = parentShipment.description;
      state.selectUser = parentShipment.managers?.login;
    }
  }

  state.userOptions = userStore.getUsers.map(item => ({
    key: item.login,
    value: item.initial,
    used: item.login === state.selectUser,
    id: item.id
  }));
  state.loader = false;
});
</script>

<style scoped>
.add-order-component {
  padding-bottom: 110px;

  & h3 {
    margin: 10px 0 0;
    font-weight: 400;
    font-size: 18px;
    line-height: 100%;
  }

  & .add-order-component__info {
    display: flex;
    gap: 20px;
    margin-top: 15px;

    & .add-order-component__info__left {
      width: 1124px;

      & .add-order-component__info__left__header {
        padding: 20px;
        background-color: var(--white);
        border-radius: 5px;
        display: grid;
        gap: 20px;

        & > div {
          display: flex;
          align-items: center;
        }

        & .add-order-component__input {
          --background: var(--blue9);
          width: 97px;
          margin-right: 20px;
        }

        & label {
          margin-right: 10px;
          font-weight: 400;
          font-size: 16px;
          line-height: 100%;
          color: #181818;
        }
      }

      & .add-order-component__info__left__content {
        display: flex;
        margin-top: 20px;
        gap: 20px;

        & .complectaion_block {
          width: 586px;
          padding: 15px;
          background-color: var(--white);
          border-radius: 10px;
        }

        & .file_content {
          width: 518px;
          padding: 15px;
          background-color: var(--white);
          border-radius: 5px;

          & h3 {
            margin: 0;
            font-weight: 400;
            font-size: 18px;
            line-height: 21.78px;
            letter-spacing: 0;
          }
        }
      }
    }

    & .add-order-component__info__right {
      width: 519px;

      & .attachments-section {
        padding: 20px;
        border-radius: 5px;
        background-color: var(--white);
        display: grid;
        gap: 15px;

        & .attachments-item {
          display: flex;
          gap: 10px;
          align-items: start;

          &.attachments-empty {
            align-items: center;

            & .attachments-buttons {
              margin-left: 0;
            }
          }

          & .attachments-value {
            display: flex;
            gap: 10px;
            width: 100%;
            flex-wrap: wrap;
          }

          & .attachments-buttons {
            display: flex;
            gap: 10px;
            height: 30px;
            justify-content: end;
            margin-left: auto;

            & > button {
              min-height: 30px;
              padding: 6.5px 8px;
            }
          }

          &.attachments-empty .attachments-buttons {
            justify-content: start;
          }

          & .title {
            font-weight: 400;
            font-size: 16px;
            line-height: 19.36px;
          }

          & .custom-icon {
            font-weight: 700;
            font-size: 12px;
            line-height: 0;
            color: var(--grey6);
            background-color: var(--grey2);
            width: 24px;
            height: 22px;
            border-radius: 5px;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-shrink: 0;
            margin-left: -5px;
          }

          & .link {
            font-weight: 400;
            font-size: 14px;
            line-height: 16.94px;
            text-decoration: underline;
          }
        }
      }

      & .description-section {
        margin-top: 20px;

        & h3 {
          font-weight: 400;
          font-size: 18px;
          line-height: 21.78px;
          margin: 0 0 10px;
        }
      }

      & .history-btn {
        margin-top: 20px;
        height: 40px;
      }
    }
  }

  & .table-section {
    margin-top: 20px;
    background-color: var(--white);
    border-radius: 5px;
    padding: 15px;

    & h4 {
      margin: 0 0 10px;
      font-weight: 400;
      font-size: 18px;
      line-height: 21.78px;
      color: #181818;
    }

    & .shipments-content {
      background: transparent;
      padding: 0;
    }
  }
}

:deep(.date-picker-yui-kit__header-btn) {
  height: 44px;
  margin-right: 20px;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
}

:deep(fieldset.input-yui-kit:disabled .input-yui-kit__input) {
  background-color: transparent;
}

:deep(.attachments-buttons__button svg) {
  display: flex;
}
:deep(
    fieldset.input-yui-kit.description-section__textarea .input-yui-kit__input
  ) {
  height: 137px;
}
.add-order__table-wrapper {
  margin-bottom: 100px;
  border-radius: 10px;
  background-color: var(--white);
}
</style>
