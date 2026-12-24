<template>
  <YTable class="invoice-review" data-testid="SupplierWaybill-InvoiceReview">
    <template #head>
      <YHeadTableRow>
        <YTableTh class="invoice-review__index">№</YTableTh>
        <YTableTh
          class="invoice-review__document-name"
          data-tour-id="SupplierInvoiceReview-DocumentName"
        >
          Наименование<br />в документе
        </YTableTh>
        <YTableTh
          class="invoice-review__quantity"
          data-tour-id="SupplierInvoiceReview-Quantity"
        >
          Кол-во
        </YTableTh>
        <YTableTh
          class="invoice-review__amount"
          data-tour-id="SupplierInvoiceReview-Amount"
        >
          Сумма без<br />НДС, руб
        </YTableTh>
        <YTableTh
          class="invoice-review__material-heading"
          data-tour-id="SupplierInvoiceReview-Material"
        >
          Материал в каталоге
        </YTableTh>
        <YTableTh aria-label="Действия" class="invoice-review__remove-column" />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="row in rows"
        :key="row.id"
        class="invoice-review__row"
        :data-testid="`SupplierWaybill-ReviewRow-${row.id}`"
      >
        <YTableTd class="invoice-review__number">{{
          row.positionNumber
        }}</YTableTd>
        <YTableTd class="invoice-review__name">
          {{ row.position.name }}
        </YTableTd>
        <YTableTd class="invoice-review__number">
          {{ quantityFormat.format(row.position.quantity) }}
          {{ row.position.unit }}
        </YTableTd>
        <YTableTd class="invoice-review__number">
          {{ amountFormat.format(row.position.amountWithoutVat) }}
        </YTableTd>
        <YTableTd class="invoice-review__material">
          <div
            v-if="row.options.length"
            class="invoice-review__options"
            :data-testid="`SupplierWaybill-ReviewSuggestions-${row.id}`"
          >
            <div
              v-for="{ material, label } in row.options"
              :key="material.id"
              class="invoice-review__option"
            >
              <YButton
                v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
                class="invoice-review__material-link link"
                size="little"
                type="link"
                :data-testid="`SupplierWaybill-ReviewMaterial-${row.id}-${material.id}`"
                @click="materialCardId = material.id"
              >
                {{ label }}
              </YButton>
              <YTooltip
                class="invoice-review__add-action"
                hint="Добавить в выбранные позиции"
                position="top-right"
              >
                <YButton
                  class="invoice-review__choose"
                  size="little"
                  type="ghost"
                  :aria-label="`Добавить «${label}» в выбранные позиции`"
                  :data-testid="`SupplierWaybill-ReviewChoice-${row.id}-${material.id}`"
                  @click="emit('select-material', row.id, material)"
                >
                  <YIcon
                    aria-hidden="true"
                    class="invoice-review__plus"
                    height="15"
                    name="plus"
                    width="15"
                  />
                </YButton>
              </YTooltip>
            </div>
          </div>
          <div v-else class="invoice-review__status">
            <span v-if="row.searching" role="status">Ищем материалы…</span>
            <span v-else-if="row.searchFailed"
              >Не удалось загрузить варианты</span
            >
            <span v-else>Совпадений нет</span>
          </div>

          <div class="invoice-review__actions">
            <YButton
              v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.create"
              data-tour-id="SupplierInvoiceReview-Create"
              size="little"
              type="outline"
              :data-testid="`SupplierWaybill-ReviewCreate-${row.id}`"
              :disabled="!canCreateMaterial"
              @click="emit('create-material', row.id)"
            >
              Создать новый материал
            </YButton>
            <YButton
              data-tour-id="SupplierInvoiceReview-Catalog"
              size="little"
              type="primary"
              :data-testid="`SupplierWaybill-ReviewCatalog-${row.id}`"
              :disabled="!canOpenCatalog"
              @click="emit('open-catalog', row.id)"
            >
              Выбрать из каталога
            </YButton>
          </div>
        </YTableTd>
        <YTableTd class="invoice-review__number invoice-review__remove-cell">
          <YTooltip hint="Удалить распознанную строку" position="top-right">
            <YButton
              class="invoice-review__remove"
              data-tour-id="SupplierInvoiceReview-Skip"
              size="little"
              type="ghost"
              :aria-label="`Удалить строку «${row.position.name}»`"
              @click="emit('skip-row', row.id)"
            >
              <YIcon
                aria-hidden="true"
                height="28"
                name="trash-small"
                width="28"
              />
            </YButton>
          </YTooltip>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>

  <ModalMaterialInformation
    :id="materialCardId ?? 0"
    :open="materialCardId !== null"
    @unmount-close="materialCardId = null"
  />
</template>

<script setup lang="ts">
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { CATALOG_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { ref } from 'vue';
import type {
  ISupplierInvoiceReviewEmit,
  ISupplierInvoiceReviewProps
} from './interfaces/interfaces';

defineProps<ISupplierInvoiceReviewProps>();
const emit = defineEmits<ISupplierInvoiceReviewEmit>();
const materialCardId = ref<number | null>(null);
const quantityFormat = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 12
});
const amountFormat = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
</script>

<style scoped>
.invoice-review {
  --table-tr-height: 44px;
}
.invoice-review :deep(thead th) {
  height: 66px;
  padding-inline: 5px;
}
.invoice-review__index {
  width: 4.58%;
}
.invoice-review__document-name {
  width: 22.2%;
}
.invoice-review__quantity {
  width: 10.3%;
}
.invoice-review__amount {
  width: 12.59%;
}
.invoice-review :deep(.invoice-review__material-heading) {
  border-inline-end: 0;
}
.invoice-review :deep(.invoice-review__remove-column) {
  width: 40px;
  border-inline-start: 0;
}
.invoice-review :deep(.invoice-review__row) {
  background-color: var(--surface-main-modal);
  cursor: default;
}
.invoice-review__name {
  overflow-wrap: anywhere;
  padding-inline: 12px;
}

.invoice-review__number {
  text-align: center;
  white-space: nowrap;
}

.invoice-review__remove-cell {
  --td-horizontal-padding: 0;
}

.invoice-review__material {
  padding: 0;
}

.invoice-review__options {
  display: grid;
}

.invoice-review__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  gap: 6px;
  padding: 4px 12px;
  border-bottom: 0.5px solid var(--border-table);
}
.invoice-review__option > .invoice-review__add-action {
  flex: none;
  margin: 0;
}
.invoice-review__material-link.button-yui-kit {
  min-width: 0;
  padding: 0;
  color: var(--text-link);
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
}
.invoice-review__choose.button-yui-kit,
.invoice-review__remove.button-yui-kit {
  justify-content: center;
  width: 32px;
  min-height: 30px;
  padding: 0;
}
.invoice-review__choose.button-yui-kit {
  color: var(--text-brand);
  background-color: var(--surface-input-secondary);
  opacity: 0;
  pointer-events: none;
}
.invoice-review__option:hover .invoice-review__choose,
.invoice-review__option:focus-within .invoice-review__choose {
  opacity: 1;
  pointer-events: auto;
}
.invoice-review__plus {
  box-sizing: border-box;
  padding: 1px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
}
.invoice-review__remove {
  color: var(--status-error);
}
.invoice-review__status {
  padding: 8px 12px 0;
  color: var(--text-secondary);
}

.invoice-review__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 12px;
}
.invoice-review__actions :deep(.outline-yui-kit) {
  padding-inline: 12px;
}
@media (hover: none) {
  .invoice-review__choose.button-yui-kit {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
