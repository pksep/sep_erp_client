<template>
  <YTable
    class="table-shipment-order-parent"
    :data-testid="`${props.dataTestid}-Table`"
    :is-error="props.isFetchError"
    @error-handler="emit('error-handler')"
  >
    <template #head>
      <YHeadTableRow
        class="table-shipment-order-parent"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_number"
          data-tour-id="TableShipmentOrderParent-Column-Element-1"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_designation"
          data-tour-id="TableShipmentOrderParent-Column-Oboznachenie-2"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_name"
          data-tour-id="TableShipmentOrderParent-Column-Naimenovanie-3"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_image"
          data-tour-id="TableShipmentOrderParent-Column-Foto-4"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Фото
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_number-order"
          data-tour-id="TableShipmentOrderParent-Column-ZakazaPokupatelyaZp-5"
          :data-testid="`${props.dataTestid}-HeadRow-NumberCustomerOrder`"
        >
          № Заказа покупателя(ЗП)
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_date-order"
          data-tour-id="TableShipmentOrderParent-Column-DataZakaza-6"
          :data-testid="`${props.dataTestid}-HeadRow-DateOrder`"
        >
          Дата заказа
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_planned-shipment-date"
          data-tour-id="TableShipmentOrderParent-Column-DataPlanovoiOtgruzki-7"
          :data-testid="`${props.dataTestid}-HeadRow-PlannedShipmentDate`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <TableThSort
          v-model="state.sortDescWarehouseReadinessDate"
          class="table-shipment-order-parent__th table-shipment-order-parent__th_warehouse-rediness"
          data-tour-id="TableShipmentOrderParent-WarehouseReadinessDate"
          :data-testid="`${props.dataTestid}-HeadRow-WarehouseReadinessDate`"
          :disabled="props.isLoading"
        >
          <YTooltip
            class="table-shipment-order-parent__tooltip"
            hint="Дата требуемой готовности склада"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-WarehouseReadinessDate-Tooltip`"
          >
            Дата требуемой готовности склада
          </YTooltip>
        </TableThSort>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_entity-calculated-create-time"
          data-tour-id="TableShipmentOrderParent-Column-TrebuemayaDataGotovnosti-8"
          :data-testid="`${props.dataTestid}-HeadRow-PlannedShipmentDate`"
        >
          Требуемая дата готовности
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_calculated-create-time"
          data-tour-id="TableShipmentOrderParent-Column-TrebuemoeVremyaGotovnostiTekuscheiSuschnosti-9"
          :data-testid="`${props.dataTestid}-HeadRow-CalculatedCreateTime`"
        >
          <YTooltip
            class="table-shipment-order-parent__tooltip"
            hint="Требуемое время готовности текущей сущности"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-CalculatedCreateTime-Tooltip`"
          >
            Требуемое время готовности текущей сущности
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_count"
          data-tour-id="TableShipmentOrderParent-Column-KolVoNaZakaz-10"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnOrder`"
        >
          Кол-во на заказ
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_demand"
          data-tour-id="TableShipmentOrderParent-Column-PotrebNostNaZakaz-11"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          Потреб-ность на заказ
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_deficit"
          data-tour-id="TableShipmentOrderParent-Column-DeficitNaZakaz-12"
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
          class="table-shipment-order-parent__row"
        >
          <YTableTd
            v-for="cellIdx in SKELETON_COLUMNS_COUNT"
            :key="cellIdx"
            class="table-shipment-order-parent__td"
          >
            <YSkeleton
              class="table-shipment-order-parent__skeleton"
              :class="{
                'table-shipment-order-parent__skeleton_image':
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
          class="table-shipment-order-parent__row"
          loader-attribure-id="loadedId"
          :compare-items="compareItems"
          :item="item"
          :loading-children-ids="props.loadingChildrenIds"
          :prefix="idx + 1"
        >
          <template
            #default="{
              handleToggle,
              item,
              lvl,
              prefix,
              isOpen,
              countOpenRowspanByChildren
            }"
          >
            <!-- № -->
            <YTableTd
              class="table-shipment-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Number`"
              @click="handleClickOpen(handleToggle, item)"
            >
              <div
                class="table-shipment-order-parent__number"
                :style="`padding-left:${(lvl - 1) * 8}px`"
              >
                <YIcon
                  class="table-shipment-order-parent__icon"
                  name="chevron-down"
                  :class="{
                    'table-shipment-order-parent__icon_active': isOpen,
                    'table-shipment-order-parent__icon_hidden':
                      !item.neo4jChildrens.length
                  }"
                />
                {{ prefix }}
              </div>
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              class="table-shipment-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Designation`"
              @click="handleClickToOpenShipments(item)"
            >
              {{ item.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-permission-disabled="getCatalogEntityViewPermission(item.type)"
              class="table-shipment-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
              @click="handleClickOnName(item)"
            >
              <TableNameCell
                class="table-shipment-order-parent__name"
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
              class="table-shipment-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
              @click="handleClickToOpenShipments(item)"
            >
              <TableImage :ava-alt="item.name" :ava-path="item.image" />
            </YTableTd>

            <!-- № Заказа покупателя (ЗП) -->
            <YTableTd
              class="table-shipment-order-parent__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberCustomerOrder`"
              @click="handleClickToOpenShipments(item)"
            >
              {{ item.numberCustomerOrder }}
            </YTableTd>

            <!-- Дата заказа -->
            <YTableTd
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-DateOrder`"
              @click="handleClickToOpenShipments(item)"
            >
              {{ getLocalDateAndTime(item.dateOrderd, true) }}
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-PlannedShipmentDate`"
              @click="handleClickToOpenShipments(item)"
            >
              {{ getLocalDate(item.plannedShipmentDate) }}
            </YTableTd>

            <!-- Дата требуемой готовности склада -->
            <YTableTd
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-WarehouseReadinessDate`"
              @click="handleClickToOpenShipments(item)"
            >
              {{ getLocalDateAndTime(item.warehouseReadinessDate, true) }}
            </YTableTd>

            <!-- Требуемая дата готовности -->
            <YTableTd
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-WarehouseReadinessDate`"
            >
              {{ getLocalDate(item.entityCalculatedCreateTime) }}
            </YTableTd>

            <!-- Требуемое время готовности текущей сущности -->
            <YTableTd
              v-if="lvl === 1"
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-CalculatedCreateTime`"
              :rowspan="countOpenRowspanByChildren"
              @click="handleClickToOpenShipments(item)"
            >
              {{ getLocalDateAndTime(item.calculatedCreateTime, true) }}
            </YTableTd>

            <!-- Кол-во на заказ -->
            <YTableTd
              v-if="lvl === 1"
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
              :rowspan="countOpenRowspanByChildren"
              @click="handleClickToOpenShipments(item)"
            >
              {{ item.countOnOrder }}
            </YTableTd>

            <!-- Потребность на заказ -->
            <YTableTd
              v-if="lvl === 1"
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
              :rowspan="countOpenRowspanByChildren"
              @click="handleClickToOpenShipments(item)"
            >
              {{ item.demand }}
            </YTableTd>

            <!-- Дефицит на заказ -->
            <YTableTd
              v-if="lvl === 1"
              v-number-colored
              class="table-shipment-order-parent__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
              :rowspan="countOpenRowspanByChildren"
              @click="handleClickToOpenShipments(item)"
            >
              {{ item.deficitOnOrder }}
            </YTableTd>
          </template>

          <template #children-loading>
            <YTableRow
              v-for="rowIdx in props.childrenLoadingRowsCount"
              :key="rowIdx"
              class="table-shipment-order-parent__row"
            >
              <template
                v-for="cellIdx in SKELETON_COLUMNS_COUNT"
                :key="cellIdx"
              >
                <YTableTd
                  v-if="cellIdx <= 8"
                  class="table-shipment-order-parent__td"
                >
                  <YSkeleton
                    class="table-shipment-order-parent__skeleton"
                    :class="{
                      'table-shipment-order-parent__skeleton_image':
                        cellIdx === IMAGE_SKELETON_COLUMN_INDEX
                    }"
                  />
                </YTableTd>
              </template>
            </YTableRow>
          </template>
        </TableParentRow>
      </template>

      <Teleport to="body">
        <ModalShipments
          :id-shipments="state.selectedId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :open="state.isShowMaterialInformationModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import {
  ITableShipmentOrderParentEmit,
  ITableShipmentOrderParentItem,
  ITableShipmentOrderParentProps
} from '@/components/modals/ModalShipmentToIzed/interface';
import ParentIcon from '@/UI/Icons/ParentIcon.vue';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { IzdType } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'TableShipmentOrderParent'
});

const props = withDefaults(defineProps<ITableShipmentOrderParentProps>(), {
  dataTestid: 'TableShipmentOrderParent',
  isLoading: false,
  isFetchError: false,
  loadingChildrenIds: () => [],
  loadingRowsCount: 1,
  childrenLoadingRowsCount: 1
});

const emit = defineEmits<ITableShipmentOrderParentEmit>();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const SKELETON_COLUMNS_COUNT = 12;
const IMAGE_SKELETON_COLUMN_INDEX = 4;

const state = reactive<{
  loadedItem: Array<string | number>;
  selectedId: number | null;
  isShowShipmentModal: boolean;
  isShowProductModal: boolean;
  isShowDetalModal: boolean;
  isShowCbedModal: boolean;
  isShowMaterialInformationModal: boolean;
  sortDescWarehouseReadinessDate: boolean | undefined;
}>({
  loadedItem: [],
  isShowShipmentModal: false,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMaterialInformationModal: false,
  selectedId: null,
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
  a: ITableShipmentOrderParentItem,
  b: ITableShipmentOrderParentItem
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
const sortedItems = computed((): ITableShipmentOrderParentItem[] => {
  // Возвращаем исходный порядок строк, когда сортировка не активна.
  if (state.sortDescWarehouseReadinessDate === undefined) return props.items;

  // Сортируем копию массива, чтобы не мутировать props.items.
  return [...props.items].sort(compareByWarehouseReadinessDate);
});

/**
 * Закрывает модальное окно отгрузки и сбрасывает выбранную строку.
 */
const unmountCloseModal = (): void => {
  // Скрываем модальное окно отгрузки.
  state.isShowShipmentModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowCbedModal = false;
  state.isShowMaterialInformationModal = false;
  // Очищаем выбранный идентификатор отгрузки.
  state.selectedId = null;
};

/**
 * Переключает раскрытие строки и загружает дочерние элементы при первом открытии.
 */
const handleClickOpen = (
  callback: () => void,
  item: ITableShipmentOrderParentItem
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

/**
 * Открывает модальное окно отгрузки для выбранной строки таблицы.
 */
const handleClickToOpenShipments = (
  item: ITableShipmentOrderParentItem
): void => {
  // Запоминаем идентификатор выбранной отгрузки.
  state.selectedId = item.id;

  // Показываем модальное окно с данными отгрузки.
  state.isShowShipmentModal = true;
};

const handleClickOnName = (item: ITableShipmentOrderParentItem): void => {
  // Не открываем краткую информацию без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(item.type)) return;

  // Показываем модальное окно с данными продукта.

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
</script>

<style scoped>
.table-shipment-order-parent__th_number {
  width: 160px;
}

.table-shipment-order-parent__th_designation {
  width: 140px;
}

.table-shipment-order-parent__th_name {
  width: 200px;
}

.table-shipment-order-parent__th_image {
  width: 95px;
}

.table-shipment-order-parent__th_calculated-create-time,
.table-shipment-order-parent__th_planned-shipment-date,
.table-shipment-order-parent__th_date-order {
  width: 90px;
}

.table-shipment-order-parent__th_entity-calculated-create-time {
  width: 95px;
}

.table-shipment-order-parent__th_deficit,
.table-shipment-order-parent__th_demand,
.table-shipment-order-parent__th_count {
  width: 80px;
}

.table-shipment-order-parent__th_number-order,
.table-shipment-order-parent__th_warehouse-rediness,
.table-shipment-order-parent__th_coming-order {
  width: 100px;
}

.table-shipment-order-parent__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.table-shipment-order-parent__number {
  display: flex;

  gap: 5px;
  align-items: center;
}

.table-shipment-order-parent__icon {
  transition: transform 0.3s ease;
  transform: rotate(-90deg);
}

.table-shipment-order-parent__icon_active {
  transform: rotate(0deg);
}

.table-shipment-order-parent__icon_hidden {
  opacity: 0;
}

.table-shipment-order-parent__skeleton {
  width: 100%;
  height: 20px;
}

.table-shipment-order-parent__skeleton_image {
  width: 86px;
  height: 75px;
  margin: 0 auto;
}
</style>
