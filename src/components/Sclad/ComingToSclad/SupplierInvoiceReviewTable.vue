<template>
  <YTable data-testid="SupplierWaybill-InvoiceReview">
    <template #head>
      <YHeadTableRow>
        <YTableTh data-tour-id="SupplierInvoiceReview-DocumentName">
          Наименование в документе
        </YTableTh>
        <YTableTh data-tour-id="SupplierInvoiceReview-Quantity">
          Количество
        </YTableTh>
        <YTableTh data-tour-id="SupplierInvoiceReview-Amount">
          Сумма без НДС, руб.
        </YTableTh>
        <YTableTh data-tour-id="SupplierInvoiceReview-Material">
          Материал
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="row in rows"
        :key="row.id"
        :data-testid="`SupplierWaybill-ReviewRow-${row.id}`"
      >
        <YTableTd class="invoice-review__name">
          {{ row.position.name }}
        </YTableTd>
        <YTableTd class="invoice-review__number">
          {{ row.position.quantity }} {{ row.position.unit }}
        </YTableTd>
        <YTableTd class="invoice-review__number">
          {{ row.position.amountWithoutVat.toFixed(2) }}
        </YTableTd>
        <YTableTd class="invoice-review__material">
          <div
            v-if="row.options.length"
            class="invoice-review__options"
            :data-testid="`SupplierWaybill-ReviewSuggestions-${row.id}`"
          >
            <YButton
              v-for="{ material, label } in row.options"
              :key="material.id"
              class="invoice-review__option"
              size="small"
              type="ghost"
              :data-testid="`SupplierWaybill-ReviewChoice-${row.id}-${material.id}`"
              @click="emit('select-material', row.id, material)"
            >
              {{ label }}
            </YButton>
          </div>
          <span v-else-if="row.searching" role="status">Ищем материалы…</span>
          <span v-else-if="row.searchFailed"
            >Не удалось загрузить варианты</span
          >
          <span v-else>Совпадений нет</span>

          <div class="invoice-review__actions">
            <YButton
              data-tour-id="SupplierInvoiceReview-Catalog"
              size="small"
              type="outline"
              :data-testid="`SupplierWaybill-ReviewCatalog-${row.id}`"
              :disabled="!canOpenCatalog"
              @click="emit('open-catalog', row.id)"
            >
              Выбрать из каталога
            </YButton>
            <YButton
              data-tour-id="SupplierInvoiceReview-Skip"
              size="small"
              type="ghost"
              :aria-label="`Пропустить строку «${row.position.name}»`"
              @click="emit('skip-row', row.id)"
            >
              Пропустить
            </YButton>
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import type {
  ISupplierInvoiceReviewEmit,
  ISupplierInvoiceReviewProps
} from './interfaces/interfaces';

defineProps<ISupplierInvoiceReviewProps>();
const emit = defineEmits<ISupplierInvoiceReviewEmit>();
</script>

<style scoped>
.invoice-review__name {
  overflow-wrap: anywhere;
}

.invoice-review__number {
  text-align: center;
  white-space: nowrap;
}

.invoice-review__material {
  width: 42%;
}

.invoice-review__options {
  display: grid;
  gap: 2px;
  max-height: 120px;
  overflow: auto;
}

.invoice-review__option {
  justify-content: flex-start;
  width: 100%;
  height: auto;
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
}

.invoice-review__actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 4px;
}
</style>
