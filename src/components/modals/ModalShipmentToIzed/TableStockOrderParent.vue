<template>
  <YTable
    class="table-stock-order-parent"
    :data-testid="`${props.dataTestid}-Table`"
    :is-error="props.isFetchError"
    @error-handler="emit('error-handler')"
  >
    <template #colspan>
      <col style="width: 160px" />
      <col style="width: 140px" />
      <col style="width: 180px" />
      <col style="width: 95px" />
      <col style="width: 100px" />
      <col style="width: 90px" />
      <col style="width: 100px" />
      <col style="width: 90px" />
      <col style="width: 80px" />
      <col style="width: 80px" />
      <col style="width: 100px" />
      <col style="width: 80px" />
    </template>

    <template #head>
      <YHeadTableRow
        class="table-stock-order-parent"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_number"
          data-tour-id="TableStockOrderParent-Column-Element-1"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_designation"
          data-tour-id="TableStockOrderParent-Column-Oboznachenie-2"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_name"
          data-tour-id="TableStockOrderParent-Column-Naimenovanie-3"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_image"
          data-tour-id="TableStockOrderParent-Column-Foto-4"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Фото
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_number-order"
          data-tour-id="TableStockOrderParent-Column-ZakazaSkladaZs-5"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-NumberStorageOrder`"
        >
          № Заказа склада (ЗС)
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_date-order"
          data-tour-id="TableStockOrderParent-Column-DataZakaza-6"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-DateOrder`"
        >
          Дата заказа
        </YTableTh>

        <TableThSort
          v-model="state.sortDescWarehouseReadinessDate"
          class="table-stock-order-parent__th table-stock-order-parent__th_warehouse-rediness"
          data-tour-id="TableStockOrderParent-WarehouseReadinessDate"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-WarehouseReadinessDate`"
          :disabled="props.isLoading"
        >
          <YTooltip
            class="table-stock-order-parent__tooltip"
            hint="Дата требуемой готовности склада"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-WarehouseReadinessDate-Tooltip`"
          >
            Дата требуемой готовности склада
          </YTooltip>
        </TableThSort>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_calculated-create-time"
          data-tour-id="TableStockOrderParent-Column-TrebuemoeVremyaGotovnostiTekuscheiSuschnosti-7"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-CalculatedCreateTime`"
        >
          <YTooltip
            class="table-stock-order-parent__tooltip"
            hint="Требуемое время готовности текущей сущности"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-CalculatedCreateTime-Tooltip`"
          >
            Требуемое время готовности текущей сущности
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_count"
          data-tour-id="TableStockOrderParent-Column-KolVoNaZakaz-8"
          rowspan="2"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnOrder`"
        >
          Кол-во на заказ
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_group"
          colspan="3"
          data-tour-id="TableStockOrderParent-Column-TekuschayaSuschnost-9"
          :data-testid="`${props.dataTestid}-HeadRow-CurrentEntity`"
        >
          Текущая сущность
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="table-stock-order-parent table-stock-order-parent__head-row_sub"
        :data-testid="`${props.dataTestid}-HeadRow-CurrentEntitySub`"
      >
        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_demand"
          data-tour-id="TableStockOrderParent-Column-PotrebNostNaZakaz-10"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          Потреб-ность на заказ
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_coming-order"
          data-tour-id="TableStockOrderParent-Column-OprihodoVanoPoZakazu-11"
          :data-testid="`${props.dataTestid}-HeadRow-ComingOrder`"
        >
          Оприходо-вано по заказу
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_deficit"
          data-tour-id="TableStockOrderParent-Column-DeficitNaZakaz-12"
          :data-testid="`${props.dataTestid}-HeadRow-DeficitOnOrder`"
        >
          Дефицит на заказ
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="rowIdx in props.loadingRowsCount"
          :key="rowIdx"
          class="table-stock-order-parent__row"
        >
          <YTableTd
            v-for="cellIdx in SKELETON_COLUMNS_COUNT"
            :key="cellIdx"
            class="table-stock-order-parent__td"
          >
            <YSkeleton
              class="table-stock-order-parent__skeleton"
              :class="{
                'table-stock-order-parent__skeleton_image':
                  cellIdx === IMAGE_SKELETON_COLUMN_INDEX
              }"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <TableParentRow
          v-for="(item, idx) in sortedItems"
          :key="item.id"
          loader-attribure-id="loadedId"
          :compare-items="compareItems"
          :item="item"
          :loading-children-ids="props.loadingChildrenIds"
          :prefix="idx + 1"
        >
          <template
            #default="{
              item,
              handleToggle,
              lvl,
              prefix,
              isOpen,
              countOpenRowspanByChildren
            }"
          >
            <!-- № -->
            <YTableTd
              class="table-stock-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Number`"
              @click="handleClickOpen(handleToggle, item)"
            >
              <div
                class="table-stock-order-parent__number"
                :style="`padding-left:${(lvl - 1) * 8}px`"
              >
                <YIcon
                  class="table-stock-order-parent__icon"
                  name="chevron-down"
                  :class="{
                    'table-stock-order-parent__icon_active': isOpen,
                    'table-stock-order-parent__icon_hidden':
                      !item.neo4jChildrens.length
                  }"
                />
                {{ prefix }}
              </div>
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              class="table-stock-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Designation`"
              @click="handleClickOnRow(item)"
            >
              {{ item.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-permission-disabled="getCatalogEntityViewPermission(item.type)"
              class="table-stock-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
              @click="handleClickOnName(item)"
            >
              <TableNameCell
                class="table-stock-order-parent__name"
                :attention="item.attention"
                :description="item.description"
                :discontinued="item.discontinued"
              >
                <template #default>
                  {{ item.name }}
                </template>

                <template v-if="item.isRelative" #icons>
                  <ParentIcon @click.stop />
                </template>
              </TableNameCell>
            </YTableTd>

            <!-- Фото -->
            <YTableTd
              class="table-stock-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
              @click="handleClickOnRow(item)"
            >
              <TableImage
                class="table-stock-order-parent__image"
                :ava-alt="item.name"
                :ava-path="item.image"
              />
            </YTableTd>

            <!-- № Заказа покупателя (ЗП) -->
            <YTableTd
              class="table-stock-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberStorageOrder`"
              @click="handleClickOnRow(item)"
            >
              {{ item.numberStorageOrder }}
            </YTableTd>

            <!-- Дата заказа -->
            <YTableTd
              class="table-stock-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-DateOrder`"
              @click="handleClickOnRow(item)"
            >
              {{ getLocalDateAndTime(item.dateOrderd, true) }}
            </YTableTd>

            <!-- Дата требуемой готовности склада -->
            <YTableTd
              class="table-stock-order-parent__td center link"
              :data-testid="`${props.dataTestid}-Row${item.id}-WarehouseReadinessDate`"
              @click="handleClickWarehouseReadinessDate(item)"
            >
              {{ getLocalDateAndTime(item.warehouseReadinessDate, true) }}
            </YTableTd>

            <!-- Требуемое вермя готовности -->
            <YTableTd
              class="table-stock-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-CalculatedCreateTime`"
              @click="handleClickOnRow(item)"
            >
              {{ getLocalDate(item.calculatedCreateTime) }}
            </YTableTd>

            <!--  кол-во на заказ -->
            <YTableTd
              class="table-stock-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
              @click="handleClickOnRow(item)"
            >
              {{ item.countOnOrder }}
            </YTableTd>

            <!-- Потребность на заказ -->
            <YTableTd
              v-if="lvl === 1"
              class="table-stock-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
              :rowspan="countOpenRowspanByChildren"
              @click="handleClickOnRow(item)"
            >
              {{ item.relativeOrderMetrics?.demand ?? '-' }}
            </YTableTd>

            <!-- Оприходовано по заказу -->
            <YTableTd
              v-if="lvl === 1"
              class="table-stock-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-ComingOrder`"
              :rowspan="countOpenRowspanByChildren"
              @click="handleClickOnRow(item)"
            >
              {{ item.relativeOrderMetrics?.comingOrder ?? '-' }}
            </YTableTd>

            <!-- Дефицит на заказ -->
            <YTableTd
              v-if="lvl === 1"
              v-number-colored
              class="table-stock-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
              :rowspan="countOpenRowspanByChildren"
              @click="handleClickOnRow(item)"
            >
              {{ item.relativeOrderMetrics?.deficitOnOrder ?? '-' }}
            </YTableTd>
          </template>

          <template #children-loading>
            <YTableRow
              v-for="rowIdx in props.childrenLoadingRowsCount"
              :key="rowIdx"
              class="table-stock-order-parent__row"
            >
              <YTableTd
                v-for="cellIdx in CHILDREN_LOADING_COLUMNS_COUNT"
                :key="cellIdx"
                class="table-stock-order-parent__td"
              >
                <YSkeleton
                  class="table-stock-order-parent__skeleton"
                  :class="{
                    'table-stock-order-parent__skeleton_image':
                      cellIdx === IMAGE_SKELETON_COLUMN_INDEX
                  }"
                />
              </YTableTd>
            </YTableRow>
          </template>
        </TableParentRow>
      </template>

      <Teleport to="body">
        <ModalWorker
          data-testid="ModalShipmentsToIzed-ModalWorker"
          :open="state.isShowWorkerModal"
          :stock-order-id="state.selectedId"
          @unmount-change-stock-order-item="unnmountChangeStockOrderItem"
          @unmount-close="unmounCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
        />

        <ModalWorkersForIzd
          :izd="state.workersFotIzd"
          :open="state.isShowWorkersModal"
          :type="state.workersType"
          @unmount-close="unmounCloseModal"
          @unmount-update="unmountUpdatedOrder"
        />

        <ModalDetal
          :id="state.selectedId"
          :open="state.isShowDetalModal"
          @unmount-close="unmounCloseModal"
        />
        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount-close="unmounCloseModal"
        />
        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount-close="unmounCloseModal"
        />
        <ModalMaterialInformation
          :id="state.selectedId"
          :open="state.isShowMaterialInformationModal"
          @unmount-close="unmounCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import {
  ITableStockOrderParentEmit,
  ITableStockOrderParentItem,
  ITableStockOrderParentProps
} from '@/components/modals/ModalShipmentToIzed/interface';
import ParentIcon from '@/UI/Icons/ParentIcon.vue';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import {
  IzdType,
  ModelStockOrder,
  ModelStockOrderItem
} from '@pksep/zod-shared';
import { computed, defineAsyncComponent, reactive } from 'vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);

const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);

defineOptions({
  name: 'TableStockOrderParent'
});

const props = withDefaults(defineProps<ITableStockOrderParentProps>(), {
  dataTestid: 'TableStockOrderParent',
  isLoading: false,
  isFetchError: false,
  loadingChildrenIds: () => [],
  loadingRowsCount: 1,
  childrenLoadingRowsCount: 1
});

const emit = defineEmits<ITableStockOrderParentEmit>();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const SKELETON_COLUMNS_COUNT = 12;
const IMAGE_SKELETON_COLUMN_INDEX = 4;
const RELATIVE_ORDER_METRICS_COLUMNS_COUNT = 3;
const CHILDREN_LOADING_COLUMNS_COUNT =
  SKELETON_COLUMNS_COUNT - RELATIVE_ORDER_METRICS_COLUMNS_COUNT;

const state = reactive<{
  loadedItem: Array<string | number>;
  isShowWorkerModal: boolean;
  isShowWorkersModal: boolean;
  isShowDetalModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowMaterialInformationModal: boolean;
  selectedId: number | null;
  workersFotIzd: {
    id: number;
    name: string;
    designation?: string;
  } | null;
  workersType: IzdType | null;
  sortDescWarehouseReadinessDate: boolean | undefined;
}>({
  loadedItem: [],
  isShowWorkerModal: false,
  isShowWorkersModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  isShowMaterialInformationModal: false,
  selectedId: null,
  workersFotIzd: null,
  workersType: null,
  sortDescWarehouseReadinessDate: false
});

/**
 * Проверяет, что строковая дата может быть корректно преобразована во время.
 */
const getDateTime = (date: string | null | undefined): number | null => {
  // Возвращаем null для пустого значения даты.
  if (!date) return null;

  // Преобразуем дату в timestamp для дальнейшего сравнения.
  const time = new Date(date).getTime();

  // Возвращаем null, если дата невалидная.
  if (Number.isNaN(time)) return null;

  // Возвращаем корректное числовое значение времени.
  return time;
};

/**
 * Сравнивает две строки таблицы по дате плановой готовности склада.
 */
const compareByWarehouseReadinessDate = (
  a: ITableStockOrderParentItem,
  b: ITableStockOrderParentItem
): number => {
  // Получаем направление сортировки из состояния таблицы.
  const { sortDescWarehouseReadinessDate } = state;

  // Сохраняем исходный порядок, если сортировка сброшена.
  if (sortDescWarehouseReadinessDate === undefined) return 0;

  // Получаем timestamp для даты первой строки.
  const aTime = getDateTime(a.warehouseReadinessDate);

  // Получаем timestamp для даты второй строки.
  const bTime = getDateTime(b.warehouseReadinessDate);

  // Сравниваем две валидные даты по выбранному направлению.
  if (aTime !== null && bTime !== null) {
    return sortDescWarehouseReadinessDate ? bTime - aTime : aTime - bTime;
  }

  // Поднимаем пустую дату вверх при сортировке по убыванию.
  if (bTime !== null && aTime === null) {
    return sortDescWarehouseReadinessDate ? -1 : 1;
  }

  // Опускаем пустую дату вниз при сортировке по возрастанию.
  if (bTime === null && aTime !== null) {
    return sortDescWarehouseReadinessDate ? 1 : -1;
  }

  // Сохраняем взаимный порядок строк, если обе даты пустые.
  return 0;
};

/**
 * Возвращает компаратор для дочерних строк только при активной сортировке.
 */
const compareItems = computed(() => {
  // Не передаем компаратор в рекурсивные строки, если сортировка сброшена.
  if (state.sortDescWarehouseReadinessDate === undefined) return undefined;

  // Передаем единый компаратор, чтобы каждый уровень сортировался отдельно.
  return compareByWarehouseReadinessDate;
});

/**
 * Возвращает строки первого уровня с учетом выбранной сортировки.
 */
const sortedItems = computed((): ITableStockOrderParentItem[] => {
  // Возвращаем исходный порядок строк, когда сортировка не активна.
  if (state.sortDescWarehouseReadinessDate === undefined) return props.items;

  // Сортируем копию массива, чтобы не мутировать props.items.
  return [...props.items].sort(compareByWarehouseReadinessDate);
});

/**
 * Закрывает модальные окна складского заказа и сбрасывает выбранные данные.
 */
const unmounCloseModal = (): void => {
  // Скрываем модальное окно складского заказа.
  state.isShowWorkerModal = false;

  // Скрываем модальное окно рабочих по сущности.
  state.isShowWorkersModal = false;

  state.isShowCbedModal = false;

  // Скрываем модальное окно детали.
  state.isShowDetalModal = false;

  // Скрываем модальное окно продукта.
  state.isShowProductModal = false;

  // Скрываем модальное окно материалов.
  state.isShowMaterialInformationModal = false;

  // Очищаем выбранный идентификатор складского заказа.
  state.selectedId = null;

  // Очищаем выбранную сущность для модального окна рабочих.
  state.workersFotIzd = null;

  // Очищаем тип выбранной сущности.
  state.workersType = null;
};

const unmountUpdatedOrder = (): void => {
  emit('unmount-updated');
};

/**
 * Передает наверх событие изменения позиции складского заказа.
 */
const unnmountChangeStockOrderItem = (
  newStockOrder: ModelStockOrderItem,
  oldStockOrder: ModelStockOrderItem
): void => {
  // Прокидываем обновленную и исходную позиции складского заказа родителю.
  emit('unmount-change-stock-order-item', newStockOrder, oldStockOrder);
};

/**
 * Передает наверх событие удаления складского заказа.
 */
const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  // Прокидываем удаляемый складской заказ родителю.
  emit('unmount-delete-stock-order', stockOrder);
};

/**
 * Передает наверх событие удаления позиции складского заказа.
 */
const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  // Прокидываем удаляемую позицию складского заказа родителю.
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

/**
 * Открывает модальное окно рабочих для выбранной строки по дате готовности склада.
 */
const handleClickWarehouseReadinessDate = (
  item: ITableStockOrderParentItem
): void => {
  // Запоминаем сущность, для которой нужно показать рабочих.
  state.workersFotIzd = {
    id: item.entityId,
    name: item.name,
    designation: item.designation
  };

  // Запоминаем тип сущности для запроса и отображения рабочих.
  state.workersType = item.type;

  // Показываем модальное окно рабочих по выбранной сущности.
  state.isShowWorkersModal = true;
};

/**
 * Открывает модальное окно складского заказа для выбранной строки.
 */
const handleClickOnRow = (item: ITableStockOrderParentItem): void => {
  // Показываем модальное окно складского заказа.
  state.isShowWorkerModal = true;

  // Запоминаем идентификатор выбранного складского заказа.
  state.selectedId = item.stockOrderId;
};

const handleClickOnName = (item: ITableStockOrderParentItem): void => {
  // Не открываем краткую информацию без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(item.type)) return;

  state.selectedId = item.entityId;

  switch (item.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;
    case IzdType.detal:
      state.isShowDetalModal = true;
      break;
    case IzdType.product:
      state.isShowProductModal = true;
      break;
    case IzdType.material:
      state.isShowMaterialInformationModal = true;
      break;
  }
};

/**
 * Переключает раскрытие строки и загружает дочерние элементы при первом открытии.
 */
const handleClickOpen = (
  callback: () => void,
  item: ITableStockOrderParentItem
): void => {
  // Переключаем локальное состояние раскрытия строки.
  callback();

  // Загружаем дочерние строки только один раз для каждой раскрываемой строки.
  if (item.neo4jChildrens.length && !state.loadedItem.includes(item.loadedId)) {
    // Сообщаем родителю, что нужно загрузить дочерние строки.
    emit('load-childrens', item);

    // Запоминаем, что дочерние строки для текущего элемента уже запрошены.
    state.loadedItem.push(item.loadedId);
  }
};
</script>

<style scoped>
/* YHeadTableRow задаёт нижнюю границу только последней строке шапки. */
.table-stock-order-parent__th[rowspan='2'] {
  border-bottom: 0.5px solid var(--border-table);
}

.table-stock-order-parent__th_number {
  width: 160px;
}

.table-stock-order-parent__th_group {
  width: 260px;
  height: 30px;
  box-sizing: border-box;
}

.table-stock-order-parent__th_designation {
  width: 140px;
}

.table-stock-order-parent__th_name {
  width: 180px;
}

.table-stock-order-parent__th_image {
  width: 95px;
}

.table-stock-order-parent__th_calculated-create-time,
.table-stock-order-parent__th_date-order {
  width: 90px;
}

.table-stock-order-parent__th_deficit,
.table-stock-order-parent__th_demand,
.table-stock-order-parent__th_count {
  width: 80px;
}

.table-stock-order-parent__th_number-order,
.table-stock-order-parent__th_warehouse-rediness,
.table-stock-order-parent__th_coming-order,
.table-stock-order-parent__td {
  width: 100px;
}

.table-stock-order-parent__th_demand {
  box-shadow: inset 1px 0 0 var(--border-table);
}

.table-stock-order-parent__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.table-stock-order-parent__number {
  display: flex;

  gap: 5px;
  align-items: center;
}

.table-stock-order-parent__icon {
  transition: transform 0.3s ease;
  transform: rotate(-90deg);
}

.table-stock-order-parent__icon_active {
  transform: rotate(0deg);
}

.table-stock-order-parent__icon_hidden {
  opacity: 0;
}

.table-stock-order-parent__skeleton {
  width: 100%;
  height: 20px;
}

.table-stock-order-parent__skeleton_image {
  width: 86px;
  height: 75px;
  margin: 0 auto;
}
</style>
