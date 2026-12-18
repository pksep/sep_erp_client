<template>
  <YTable class="shipped-goods-table">
    <template #colspan>
      <!-- № Заказа / подзаказа -->
      <col style="width: 100px" />

      <!-- Артикул заказа / подзаказа -->
      <col style="width: 100px" />

      <!-- Основание заказа / подзаказа -->
      <col style="width: 180px" />

      <!-- Наименование изделия -->
      <col style="width: 180px" />

      <!-- Отгружено по этой отгрузке -->
      <col style="width: 80px" />

      <!-- Отгружено всего -->
      <col style="width: 80px" />

      <!-- Оставшееся кол-во -->
      <col style="width: 80px" />

      <!-- Дата фактической отгрузки -->
      <col style="width: 80px" />

      <!-- ФИО сборщика -->
      <col style="width: 140px" />

      <!-- ФИО контроль -->
      <col style="width: 140px" />
    </template>

    <template #head>
      <YHeadTableRow class="shipped-goods-table__head-row">
        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-ZakazaPodzakaza-1"
        >
          № Заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-ArtikulZakazaPodzakaza-2"
        >
          Артикул заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-NaimenovanieZakazaPodzakaza-3"
        >
          Основание заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-NaimenovanieIzdeliya-4"
        >
          Наименование изделия
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-OtgruzhenoPoEtoiOtgruzke-5"
        >
          <YTooltip
            class="shipped-goods-table__tooltip"
            hint="Отгружено по этой отгрузке"
            position="top-right"
          >
            Отгружено по этой отгрузке
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-OtgruzhenoVsego-6"
        >
          Отгружено всего
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-OstavsheesyaKolVo-7"
        >
          Оставшееся кол-во
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-DataFakticheskoiOtgruzki-8"
        >
          <YTooltip
            class="shipped-goods-table__tooltip"
            hint="Дата фактической отгрузки"
            position="top-right"
          >
            Дата фактической отгрузки
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-FioSborschika-9"
        >
          ФИО сборщика
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th"
          data-tour-id="ShippedGoodsTable-Column-FioKontrol-10"
        >
          ФИО контроль
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="items.length">
        <YTableRow
          v-for="item in items"
          :key="item.id"
          class="shipped-goods-table__row"
        >
          <!-- № Заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.numberOrder }}
          </YTableTd>

          <!-- Артикул заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.designation }}
          </YTableTd>

          <!-- Основание заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            <button
              v-if="item.basisDocumentId !== null"
              class="link shipped-goods-table__basis-link"
              type="button"
              @click="state.selectedDocumentId = item.basisDocumentId"
            >
              {{ item.nameOrder }}
            </button>
            <template v-else>{{ item.nameOrder }}</template>
          </YTableTd>

          <!-- Наименование изделия -->
          <YTableTd
            v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
            class="shipped-goods-table__td link"
            @click="handleClickName(item.productId)"
          >
            <TableNameCell
              :attention="item.attention"
              :description="item.description"
              :discontinued="item.discontinued"
            >
              {{ item.nameProduct }}
            </TableNameCell>
          </YTableTd>

          <!-- Отгружено по этой отгрузке -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.shippedByCurrentShipments }}
          </YTableTd>

          <!-- Отгружено всего -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.totalShipped }}
          </YTableTd>

          <!-- Оставшееся кол-во -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.remaining }}
          </YTableTd>

          <!-- Дата фактической отгрузки -->
          <YTableTd class="shipped-goods-table__td center">
            {{ props.actualShipmentDate }}
          </YTableTd>

          <!-- ФИО сборщика -->
          <YTableTd class="shipped-goods-table__td">
            <TableUserCell
              v-permission-disabled="props.updatePermission"
              class="shipped-goods-table__user"
              :login="item.nameCollector"
              @unmount-choose="handleClickUser(item, 'collector')"
              @unmount-reset="handleClickResetUser(item.productId, 'collector')"
            />
          </YTableTd>

          <!-- ФИО контроль -->
          <YTableTd class="shipped-goods-table__td">
            <TableUserCell
              v-permission-disabled="props.updatePermission"
              class="shipped-goods-table__user"
              :login="item.nameController"
              @unmount-choose="handleClickUser(item, 'controller')"
              @unmount-reset="
                handleClickResetUser(item.productId, 'controller')
              "
            />
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-else class="shipped-goods-table__row">
        <YTableTd class="shipped-goods-table__td center" colspan="10">
          Нет данных
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalOpenFile
          :open="state.selectedDocumentId !== null"
          :parametrs="state.selectedDocumentId"
          @unmount-close="state.selectedDocumentId = null"
        />

        <ModalProduct
          :id="state.selectedProductId"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalListUser
          get-one
          :open-modal="state.isShowUserModal"
          @close="unmountCloseModal"
          @unmount="unmountChooseUser"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import {
  IShippedGoodsTableEmit,
  IShippedGoodsTableProps,
  IShippedItemGoods,
  TShippedItemUser
} from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import ModalListUser from '@/components/Users/ModalListUser.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableUserCell from '@/UI/Table/TableUserCell.vue';
import { ModelUser } from '@pksep/zod-shared';
import { reactive, type PropType } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { PRODUCTS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

defineOptions({
  name: 'ShippedGoodsTable'
});

// Явное объявление регистрирует свойство даты при горячем обновлении Vue.
const props = defineProps({
  actualShipmentDate: { type: String, required: true },
  items: {
    type: Array as PropType<IShippedGoodsTableProps['items']>,
    required: true
  },
  updatePermission: Object as PropType<
    IShippedGoodsTableProps['updatePermission']
  >,
  dataTestid: String
});

const emit = defineEmits<IShippedGoodsTableEmit>();
const permissionsStore = usePermissionsStore();

const state = reactive<{
  isShowProductModal: boolean;
  isShowUserModal: boolean;
  selectedProductId: number | null;
  selectedDocumentId: number | null;
  mutableProductId: number | null;
  mutableUser: TShippedItemUser | null;
}>({
  isShowProductModal: false,
  isShowUserModal: false,
  selectedProductId: null,
  selectedDocumentId: null,
  mutableProductId: null,
  mutableUser: null
});

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.isShowUserModal = false;
  state.selectedProductId = null;
};

/**
 * Обрабатывает смену пользователя для продукта
 *
 * Меняет в продукте информацию о сборщике или контролере
 * @param user
 */
const unmountChooseUser = (user: ModelUser): void => {
  // Если нет выбранно продукта, который должен быть изменен, то выходим
  if (!state.mutableProductId) return;

  if (state.mutableUser === 'collector') {
    emit('unmount-change-user', state.mutableProductId, user, 'collector');
  } else if (state.mutableUser === 'controller') {
    emit('unmount-change-user', state.mutableProductId, user, 'controller');
  }
};

/**
 * Обрабатывает клик по наименованию продукта
 *
 * Открывает модальное окно с краткой информацие о продукте
 * @param id
 */
const handleClickName = (id: number): void => {
  // Не открываем карточку изделия без права просмотра базы изделий.
  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;

  state.selectedProductId = id;
  state.isShowProductModal = true;
  state.isShowUserModal = false;
};

/**
 * Обрабатывает клик по кнопке выбрать "сборщика" или "контролера"
 *
 * устанавливает id изменяемого продукта и тип изменяемого пользователя, после открывает модальное окно
 * @param product
 * @param type
 */
const handleClickUser = (
  product: IShippedItemGoods,
  type: TShippedItemUser
): void => {
  state.mutableProductId = product.productId;
  state.mutableUser = type;
  showUserChoseModal();
};

/**
 * Обрабатывает клик по кнопке ресет в поле "сборщик" или "контролер"
 *
 * Отправляет событие сброса "сборщика" или "контролера"
 * @param productId
 * @param type
 */
const handleClickResetUser = (
  productId: number,
  type: TShippedItemUser
): void => {
  emit('unmount-change-user', productId, null, type);
};

/**
 * Открывает модальное окно с выбором пользователя
 */
const showUserChoseModal = (): void => {
  state.isShowUserModal = true;
};
</script>

<style scoped>
th.shipped-goods-table__th {
  height: 66px;
}

.shipped-goods-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.shipped-goods-table__user {
  justify-content: center;
}

.shipped-goods-table__basis-link {
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
}
</style>
