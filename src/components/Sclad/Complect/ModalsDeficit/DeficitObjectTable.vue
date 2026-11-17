<template>
  <YTable
    class="deficit-object-table"
    :data-testid
    :is-error="props.isErrorFetch"
    @error-handler="emit('unmount-refresh')"
  >
    <template #head>
      <YHeadTableRow
        class="deficit-object-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_image"
          data-excel-column="object.image"
          :class="{ 'selected-th': props.selectedColumns?.has('object.image') }"
          :data-testid="`${dataTestid}-HeadRow-Image`"
          :data-tour-id="`${props.dataTourPrefix}-ObjectImageColumn`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_designation"
          data-excel-column="object.designation"
          :class="{
            'selected-th': props.selectedColumns?.has('object.designation')
          }"
          :data-testid="`${dataTestid}-HeadRow-Designation`"
          :data-tour-id="`${props.dataTourPrefix}-ObjectDesignationColumn`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_name"
          data-excel-column="object.name"
          :class="{ 'selected-th': props.selectedColumns?.has('object.name') }"
          :data-testid="`${dataTestid}-HeadRow-Name`"
          :data-tour-id="`${props.dataTourPrefix}-ObjectNameColumn`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_date-shipment"
          data-excel-column="object.shipmentDate"
          :class="{
            'selected-th': props.selectedColumns?.has('object.shipmentDate')
          }"
          :data-testid="`${dataTestid}-HeadRow-DateShipment`"
          :data-tour-id="`${props.dataTourPrefix}-ObjectDateShipmentColumn`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-object-table__th deficit-object-table__th_ordered"
          data-excel-column="object.ordered"
          :class="{
            'selected-th': props.selectedColumns?.has('object.ordered')
          }"
          :data-testid="`${dataTestid}-HeadRow-Ordered`"
          :data-tour-id="`${props.dataTourPrefix}-ObjectOrderedColumn`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-object-table__th deficit-object-table__th_completed-kits"
          data-excel-column="object.collected"
          :class="{
            'selected-th': props.selectedColumns?.has('object.collected')
          }"
          :data-testid="`${dataTestid}-HeadRow-CompletedKits`"
          :data-tour-id="`${props.dataTourPrefix}-ObjectCompletedKitsColumn`"
        >
          Собрано наборов
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_required-kits"
          data-excel-column="object.required"
          :class="{
            'selected-th': props.selectedColumns?.has('object.required')
          }"
          :data-testid="`${dataTestid}-HeadRow-RequiredKits`"
          :data-tour-id="`${props.dataTourPrefix}-ObjectRequiredKitsColumn`"
        >
          Необходимое кол-во наборов
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-if="item"
        class="deficit-object-table__row"
        :data-testid="`${dataTestid}-Row`"
      >
        <!-- Изображение -->
        <YTableTd
          class="deficit-object-table__td deficit-object-table__td_image"
          :data-testid="`${dataTestid}-Row-Image`"
        >
          <div
            class="deficit-object-table__wrapper"
            :data-testid="`${dataTestid}-Row-Image-Wrapper`"
          >
            <TableImage
              class="deficit-object-table__image"
              :ava-alt="item.name"
              :ava-path="item.image"
              :data-testid="`${dataTestid}-Row-Image-Image`"
            />
          </div>
        </YTableTd>
        <!-- Обозначение -->
        <YTableTd
          class="deficit-object-table__td"
          :class="{
            color_red:
              item.actualShipmentId !== undefined && !item.actualShipmentId
          }"
          :data-testid="`${dataTestid}-Row-Designation`"
        >
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(item.type)"
          class="deficit-object-table__td deficit-object-table__td_name link"
          :data-testid="`${dataTestid}-Row-Name`"
          @click="handleClickName"
        >
          <TableNameCell
            :attention="item.attention"
            :data-testid="`${dataTestid}-Row-Name-NameCell`"
            :description="item.description"
            :discontinued="item.discontinued"
            :is-ordered-by-stock-order="item.isOrderedByStockOrder"
            :is-show-operations="true"
            :operations="item.operations"
            @unmount-click-operation="handleClickOperation"
          >
            {{ item.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="deficit-object-table__td center"
          :data-testid="`${dataTestid}-Row-DateShipment`"
        >
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd
          v-if="isFull"
          class="deficit-object-table__td center"
          :data-testid="`${dataTestid}-Row-Ordered`"
        >
          {{ item.ordered }}
        </YTableTd>

        <!-- Собрано наборов -->
        <YTableTd
          v-if="isFull"
          class="deficit-object-table__td center link"
          :data-testid="`${dataTestid}-Row-CompletedKits`"
          @click="handleClickOrdered"
          @click.middle="handleClickOrdered"
        >
          {{ item.completedKits }}
        </YTableTd>

        <!-- Необходимое кол-во наборов -->
        <YTableTd
          class="deficit-object-table__td center"
          :data-testid="`${dataTestid}-Row-RequiredKits`"
        >
          {{ item.requiredKits }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        v-else
        class="deficit-object-table__row"
        :data-testid="`${dataTestid}-RowEmpty`"
      >
        <YTableTd
          class="deficit-object-table__td center"
          :colspan="countColumn"
          :data-testid="`${dataTestid}-RowEmpty-Td`"
        >
          Нет данных
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalOperationPath
          :assemble-id="item?.assemblyId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowOperationModal"
          @unmount-close="unmountCloseModals"
        />

        <ModalProduct
          :id="item?.id"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModals"
        />

        <ModalCbed
          :id="item?.id"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModals"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  IDeficitObjectTableEmit,
  IDeficitObjectTableProps,
  IDeficitObjectTableState
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { IzdType, openInNewTab } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import { RouteLocationResolvedGeneric, useRouter } from 'vue-router';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'DeficitObjectTable'
});

const router = useRouter();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const props = withDefaults(defineProps<IDeficitObjectTableProps>(), {
  dataTestid: 'DeficitObjectTable',
  isFull: false,
  dataTourPrefix: 'DeficitObjectTable',
  isFetchError: false
});
const emit = defineEmits<IDeficitObjectTableEmit>();

const countColumn = computed<number>(() => {
  let count = 5;

  if (props.isFull) count += 2;

  return count;
});

const state = reactive<IDeficitObjectTableState>({
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowOperationModal: false
});

/** Закрывает вложенные окна объекта, сохраняя окно дефицита. */
const unmountCloseModals = (): void => {
  // Все окна используют единый обработчик закрытия.
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowOperationModal = false;
};

/** Открывает существующий производственный путь исходной сборки. */
const handleClickOperation = (): void => {
  // Идентификатор сущности базы отличается от идентификатора сборки.
  if (!props.item?.assemblyId) return;

  state.isShowOperationModal = true;
};

const handleClickName = (): void => {
  // Не открываем краткую информацию без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(props.item.type)) return;

  if (props.item.type === IzdType.product) {
    state.isShowProductModal = true;
  }

  if (props.item.type === IzdType.cbed) {
    state.isShowCbedModal = true;
  }
};

const handleClickOrdered = (): void => {
  const route = getRoute();
  openInNewTab(route.fullPath);
};

const getRoute = (): RouteLocationResolvedGeneric =>
  router.resolve({
    name: 'complect-kit',
    params: {
      assembly_id: props.item.assemblyId,
      childId: 'null',
      childType: 'null'
    }
  });
</script>

<style scoped>
.deficit-object-table {
  color: var(--text-primary);
}

th.deficit-object-table__th {
  height: 66px;
}
.deficit-object-table__th_image {
  width: 95px;
}

.deficit-object-table__th_designation {
  width: 140px;
}

.deficit-object-table__th_name {
  width: Min(200px, 100%);
}

.deficit-object-table__th_date-urgency {
  width: 90px;
}

.deficit-object-table__th_ordered,
.deficit-object-table__th_completed-kits {
  width: 80px;
}

.deficit-object-table__th_date-shipment {
  width: 90px;
}

.deficit-object-table__th_required-kits {
  width: 100px;
}

.deficit-object-table__td {
  height: 85px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

td.deficit-object-table__td_name {
  /* Нижний блок TableNameCell позиционируется внутри ячейки наименования. */
  position: relative;
}

.deficit-object-table__image {
  --width: 86px;
  --height: 75px;
}

.deficit-object-table__tooltip {
  width: 100%;

  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media print {
  .deficit-object-table__image {
    width: 86px;
    height: 75px;
  }
}
</style>
