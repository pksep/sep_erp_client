<template>
  <YModal :open @close="handleCloseModal" class="right-menu-modal">
    <div class="modal-shipments-component" v-if="state.getOneShipments">
      <h3>
        Заказ {{ state.pretterNumberOrder }}
        <span class="warning-block">
          <YIcon name="alert-triangle" width="24" height="24" />
        </span>
      </h3>
      <div class="modal-shipments-component__info">
        <div class="modal-shipments-component__info__left">
          <ShipmentsHeader />

          <div class="modal-shipments-component__info__left__content">
            <div class="complectaion_block">
              <ShipmentComplect
                :select-product="state.selectProduct"
                in-editor
                :kol="state.getOneShipments.kol"
              />
            </div>
            <div class="file_content">
              <h3>Медиа файлы</h3>
              <AttachFileComponent v-model="state.getOneShipments.documents" />
            </div>
          </div>
          <ModalHistoryAction
            v-if="state.actionModal && state.getOneShipments?.number_order"
            :open="state.actionModal && state.getOneShipments?.number_order"
            :type="'shipment'"
            :object-id="state.getOneShipments?.id"
            :name="state.historyActionName"
            @close="state.actionModal = false"
          />
          <Loader v-if="state.loader" :description="'Загрузка Заказов'" />
        </div>

        <div class="modal-shipments-component__info__right">
          <div class="attachments-section">
            <div>
              <span class="title">Изделие:</span>
              <YTooltip
                position="top-center"
                hint="Кастомное изделие"
                v-if="state.selectProduct?.is_custom"
              >
                <div class="custom-icon">КИ</div>
              </YTooltip>
              <span class="link" @click="state.openModalProduct = true">{{
                state.getOneShipments.product?.name
              }}</span>
            </div>
            <div>
              <span class="title">Покупатель:</span>
              <span class="link" @click="state.openModalBuyer = true">{{
                state.getOneShipments.company?.name
              }}</span>
            </div>
            <div>
              <span class="title">Основание:</span>
              <span class="link" @click="handleOpenModalDocument">{{
                toShortText(state.getOneShipments.base)
              }}</span>
            </div>
          </div>
          <div class="description-section">
            <h3>Примечание</h3>
            <YTextarea
              readonly
              maxlength="250"
              class="description-section__textearea"
              v-model="state.getOneShipments.description"
              placeholder="Отсутсвует"
            />
          </div>
          <YButton class="history-btn" type="outline" @click="historyAction()"
            >История изменений</YButton
          >
        </div>
      </div>

      <div class="table-section">
        <div
          v-if="
            state.childrens &&
            state.childrens.length &&
            state.getOneShipments?.id
          "
        >
          <h4>
            {{
              !props.shipmentSclad
                ? 'Позиции по Счету:'
                : 'Остальные позиции по заказу'
            }}
          </h4>
          <ShipmentsTable
            :shipments="state.childrens"
            in-modal
            :enable-selecting="props.shipmentSclad"
            @select="shipments => (state.selectedShipments = shipments)"
          />
        </div>
      </div>

      <YButton
        v-if="props.shipmentSclad && state.childrens.length"
        size="small"
        class="add-button"
        :disabled="!state.selectedShipments.length"
        @click="handleAddShipment"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Добавить
      </YButton>

      <div v-if="state.addedShipments.length" class="table-section selected">
        <div>
          <h4>Выбранные на отгрузку</h4>
          <ShipmentsTable
            :shipments="state.addedShipments"
            in-modal
            enable-selecting
            delete-icon
            @delete="handleDeleteShipment"
          />
        </div>
      </div>

      <ModalProduct
        v-if="state.openModalProduct"
        :id="state.getOneShipments.product?.id"
        @unmount="state.openModalProduct = false"
      />

      <ModalCompany
        v-if="state.openModalBuyer"
        :id="state.getOneShipments.company?.id"
        @close="state.openModalBuyer = false"
        view-only
      />

      <ModalOpenFile
        v-if="state.openModalBase"
        :parametrs="state.baseFile"
        @unmount="handleCloseModalDocument"
      />

      <ModalShComlit
        v-if="state.showShipModal"
        :shipments-id="state.getOneShipments.id"
        :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.getOneShipments.id}`"
        @unmount="unmountShipModal"
        :selected-sh="state.addedShipments"
      />
    </div>
    <div v-if="props.shipmentSclad" class="base-modal__section-button-return">
      <YButton type="outline" @click="state.openModal = false"
        >Отменить</YButton
      >
      <YButton :disabled="!state.addedShipments.length" @click="handleShip"
        >Отгрузить</YButton
      >
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на номер заказа в левой колонке "Заказ покупателя на задач на отгрузку"
 */

import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import ShipmentsHeader from '@/components/IssueShipment/ShipmentsHeader.vue';
import { computed, onBeforeMount, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import { IModalShipmentsProps } from '@/components/IssueShipment/interfaces/interfaces';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ShipmentComplect from '@/components/IssueShipment/ShipmentComplect.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable.vue';
import { ActionEntityTypes, ModelShipments } from '@sep-erp-server/zod-shared';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';
import { toShortText } from '@/utils';
import { IModalShipmentsEmit } from '@/components/IssueShipment/interfaces/interfaces';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalShipmentsProps>(), {});
const emit = defineEmits<IModalShipmentsEmit>();
const state = reactive({
  shComplits: [],
  select_tr_inx: null,
  tr: null,
  formData: new FormData(),
  baseFormData: new FormData(),
  itemFiles: null,
  openModalProduct: false,
  openModalBuyer: false,
  openModalBase: false,
  baseFile: null,
  historyActionName: computed(() => [
    {
      key: 'Номер заказа:',
      value: state.getOneShipments?.number_order
    }
  ]),
  documentsData: [],
  listCbed: [],
  listDetal: [],
  materialList: [],
  listPokDet: [],
  selectProduct: null,
  loader: false,
  childrens: [],
  buyer: null,
  actionModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  showShipModal: false,
  selectedShipments: [],
  addedShipments: [],
  pretterNumberOrder: computed(() => {
    if (!state.getOneShipments || !state.getOneShipments?.number_order)
      return '';
    let str = state.getOneShipments.number_order.split('/');
    if (str.length == 2) str = str[0].concat([str[1].substring(2)]);
    else str = str[0];

    return str;
  })
});

const unmountShipModal = (changed: boolean): void => {
  if (changed) {
    state.childrens = [];
  }
  state.showShipModal = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) await loadData();
    state.openModal = props.open;
  }
);

const handleOpenModalDocument = (): void => {
  state.baseFile = state.getOneShipments.documents.find(
    sh => sh.name === state.getOneShipments.base
  );
  if (state.baseFile) {
    state.openModalBase = true;
  }
};

const handleCloseModalDocument = (): void => {
  state.baseFile = null;
  state.openModalBase = false;
};

const handleCloseModal = (): void => {
  emit('unmount-close');
};

const historyAction = (): void => {
  state.actionModal = true;
};

const handleAddShipment = (): void => {
  state.addedShipments = [...state.addedShipments, ...state.selectedShipments];
  state.childrens = state.childrens.filter(
    sh => !state.addedShipments.some(a => a.id === sh.id)
  );
  state.selectedShipments = [];
};

const handleDeleteShipment = (shipment: ModelShipments): void => {
  state.addedShipments = state.addedShipments.filter(a => a.id !== shipment.id);
  state.childrens.push(shipment);
};

const handleShip = (): void => {
  state.showShipModal = true;
};

const childrenSord = async (id): Promise<void> => {
  try {
    state.specificationList = [];

    state.loader = true;
    const result: any = await shipmentsStore.fetchAllShipmentsById({
      id,
      light: true
    });
    state.loader = false;

    if (!result) {
      state.openModal = false;
      return;
    }
    shipmentsStore.setOneShipment(result);

    state.selectProduct = result.product;
    state.listCbed = state.selectProduct.listCbed;
    state.listDetal = state.selectProduct.listDetal;
    state.listPokDet = state.selectProduct.listPokDet;
    state.materialList = state.selectProduct.materialList;

    state.specificationList = state.listCbed
      .map(cbed => {
        return {
          ...cbed,
          quantity: cbed.quantity * result.kol,
          type: ActionEntityTypes.cbed
        };
      })
      .concat(
        state.listDetal.map(detal => {
          return {
            ...detal,
            quantity: detal.quantity * result.kol,
            type: ActionEntityTypes.detal
          };
        })
      );

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });

    if (childrens) {
      state.shComplits = childrens?.sh_complits || [];
      state.childrens = [childrens, ...childrens.childrens];
    } else {
      state.childrens = [result];
    }
  } catch (err) {
    console.error(err, 'shipments modal beforeCreateF');
  }
};

const loadData = async (): Promise<void> => {
  state.loader = true;
  try {
    if (!props.idShipments) {
      state.openModal = false;
      return;
    }
    await childrenSord(props.idShipments);
  } catch (err) {
    console.error(err, 'shipments modal mounted');
  }

  state.loader = false;
};

onBeforeMount(async () => {
  await loadData();
});
</script>

<style scoped>
.right-menu-modal {
  width: max-content;
}

.modal-shipments-component {
  padding: 30px;
  min-height: 100vh;
  width: 1728px;
  margin-bottom: 30px;

  & h3 {
    margin: 0;
    font-weight: 700;
    font-size: 20px;
    line-height: 24.2px;

    & .warning-block {
      float: none;
      margin: 0;
    }
  }

  & .modal-shipments-component__info {
    display: flex;
    gap: 20px;
    margin-top: 15px;

    & .modal-shipments-component__info__left {
      width: 1124px;

      & .modal-shipments-component__info__left__content {
        display: flex;
        margin-top: 20px;
        gap: 20px;

        & .complectaion_block {
          width: 586px;
          padding: 15px;
          background-color: var(--blue15);
          border-radius: 10px;
        }

        & .file_content {
          width: 518px;
          padding: 15px;
          background-color: var(--blue15);
          border-radius: 10px;

          & .attach-file-component {
            --white: --blue15;
          }

          & h3 {
            margin: 0 0 10px;
            font-weight: 400;
            font-size: 18px;
            line-height: 21.78px;
            letter-spacing: 0;
          }
        }
      }
    }

    & .modal-shipments-component__info__right {
      width: 519px;

      & .attachments-section {
        padding: 20px;
        border-radius: 5px;
        background-color: var(--blue15);
        display: grid;
        gap: 20px;

        & > div {
          display: flex;
          gap: 10px;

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
            color: var(--blue1);
            cursor: pointer;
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
          margin-bottom: 10px;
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
    background-color: var(--blue15);
    border-radius: 5px;
    padding: 15px;

    &.selected {
      margin-top: 15px;
    }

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

  & .add-button {
    margin-top: 10px;
    margin-left: auto;
  }

  :deep(.description-section .input-yui-kit) {
    --white: var(--blue15);
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  position: sticky;
  bottom: 30px;
  height: 80px;
  margin-inline: 30px;
  border-radius: 10px;
  z-index: 9;
}
.description-section__textearea {
  color: #09101d;
}

:deep(
    fieldset.input-yui-kit.description-section__textearea .input-yui-kit__input
  ) {
  height: 137px;
}
</style>
