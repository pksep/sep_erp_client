<template>
  <section
    class="supplier-distribution"
    data-tour-id="SupplierOrder-Distribution"
    :aria-busy="loading || busy"
  >
    <h3 class="supplier-distribution__title">Выбранные позиции</h3>
    <p v-if="loading" role="status">Загружаются поставщики…</p>
    <div v-else-if="error" class="supplier-distribution__actions">
      <span role="alert">Не удалось загрузить цены поставщиков.</span>
      <YButton
        size="small"
        type="ghost"
        :disabled="busy"
        @click="emit('reload')"
        >Повторить</YButton
      >
    </div>
    <p v-if="!items.length && !loading" role="status">
      Нераспределённых позиций нет.
    </p>

    <YTable
      v-if="rows.length"
      class="supplier-distribution__table"
      data-testid="SupplierOrder-Unassigned"
    >
      <template #head>
        <YHeadTableRow>
          <YTableTh
            aria-label="Распределение"
            class="supplier-distribution__grip"
          />
          <YTableTh class="supplier-distribution__name-heading">
            <span>Наименование</span>
          </YTableTh>
          <YTableTh class="supplier-distribution__quantity">Кол-во</YTableTh>
          <YTableTh class="supplier-distribution__supplier">Поставщик</YTableTh>
          <YTableTh class="supplier-distribution__price"
            >Цена за шт, руб</YTableTh
          >
          <YTableTh
            aria-label="Действия"
            class="supplier-distribution__action"
          />
        </YHeadTableRow>
      </template>
      <template #body>
        <template
          v-for="{ item, offers, bestPrice } in rows"
          :key="item.entityId"
        >
          <YTableRow
            v-for="(offer, index) in offers"
            :key="offer?.companyId ?? 0"
            class="supplier-distribution__offer-row"
            :class="{
              'supplier-distribution__row_selected': pickedId === item.entityId
            }"
          >
            <YTableTd v-if="!index" class="center" :rowspan="offers.length">
              <button
                class="supplier-distribution__drag"
                type="button"
                :aria-label="`Выбрать для распределения: ${item.name}`"
                :aria-pressed="pickedId === item.entityId"
                :disabled="busy"
                :draggable="!busy"
                @click="pick(item.entityId)"
                @dragend="endDrag"
                @dragstart="startDrag($event, item.entityId)"
              >
                <span aria-hidden="true">⠿</span>
              </button>
            </YTableTd>
            <YTableTd v-if="!index" :rowspan="offers.length">
              <YButton
                v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
                class="supplier-distribution__link link"
                size="small"
                type="link"
                :disabled="busy"
                @click="materialCardId = item.entityId"
              >
                {{ item.name }}
              </YButton>
            </YTableTd>
            <YTableTd v-if="!index" class="center" :rowspan="offers.length">
              <YInputNumber
                class="supplier-distribution__quantity-input minor"
                size="small"
                :aria-label="`Количество материала ${item.name}`"
                :disabled="busy"
                :is-integer="item.ezType === UnitsEnum.pc"
                :min="0"
                :model-value="item.quantity"
                @update:model-value="
                  emit('change-item', { ...item, quantity: Number($event) })
                "
              />
            </YTableTd>
            <YTableTd class="supplier-distribution__offer-cell">
              <div v-if="offer" class="supplier-distribution__offer">
                <YButton
                  class="supplier-distribution__link link"
                  size="small"
                  type="link"
                  :aria-label="`Назначить ${item.name} поставщику ${offer.companyName}`"
                  :disabled="busy || savedOrders.has(offer.companyId)"
                  @click="assignOffer(item.entityId, offer)"
                >
                  {{ offer.companyName }}
                </YButton>
                <YTooltip hint="Назначить поставщику" position="top-center">
                  <YButton
                    class="supplier-distribution__quick-action"
                    size="small"
                    type="ghost"
                    :aria-label="`Добавить ${item.name} в заказ поставщика ${offer.companyName}`"
                    :data-testid="`SupplierOrder-QuickAssign-${item.entityId}-${offer.companyId}`"
                    :disabled="busy || savedOrders.has(offer.companyId)"
                    @click="assignOffer(item.entityId, offer)"
                  >
                    <YIcon
                      aria-hidden="true"
                      class="supplier-distribution__quick-icon"
                      height="24"
                      name="plus"
                      width="24"
                    />
                  </YButton>
                </YTooltip>
              </div>
              <YButton
                v-else
                v-permission-disabled="COMPANIES_VIEW_PERMISSION"
                class="supplier-distribution__link link"
                size="small"
                type="link"
                :aria-label="`Выбрать поставщика для материала ${item.name}`"
                :disabled="busy || loading || savedOrders.size > 0"
                @click="emit('choose-supplier', item.entityId)"
              >
                Выбрать поставщика
              </YButton>
            </YTableTd>
            <YTableTd class="center">
              <YTooltip
                v-if="offer?.unitPrice != null && offer.unitPrice === bestPrice"
                hint="Самая выгодная цена"
                position="top-center"
              >
                <span class="supplier-distribution__best">{{
                  formatPrice(offer.unitPrice)
                }}</span>
              </YTooltip>
              <template v-else>{{ formatPrice(offer?.unitPrice) }}</template>
            </YTableTd>
            <YTableTd v-if="!index" class="center" :rowspan="offers.length">
              <YTooltip hint="Удалить позицию" position="top-center">
                <YButton
                  class="supplier-distribution__delete"
                  size="small"
                  type="ghost"
                  :aria-label="`Удалить материал ${item.name}`"
                  :disabled="busy"
                  @click="emit('delete-item', item.entityId)"
                >
                  <YIcon height="20" name="trash-small" width="20" />
                </YButton>
              </YTooltip>
            </YTableTd>
          </YTableRow>
        </template>
      </template>
    </YTable>

    <h3
      v-if="hasAssignedSuppliers || targetId !== null"
      class="supplier-distribution__title"
      data-tour-id="SupplierOrder-SelectedSuppliers"
    >
      Выбранные поставщики
    </h3>
    <section
      v-for="group in groups"
      :key="group.company.id"
      class="supplier-distribution__group"
      :data-testid="`SupplierOrder-Company-${group.company.id}`"
      @dragleave="leaveTarget($event, group.company.id)"
      @dragover="highlightTarget($event, group.company.id)"
      @drop="drop($event, group.company)"
    >
      <div class="supplier-distribution__group-card">
        <div class="supplier-distribution__group-header">
          <button
            class="supplier-distribution__group-title"
            type="button"
            :aria-expanded="
              group.items.length > 0 && expanded.has(group.company.id)
            "
            :disabled="!group.items.length"
            @click="toggle(group.company.id)"
          >
            <AccordionButton
              class="supplier-distribution__group-arrow"
              :is-open="
                group.items.length > 0 && expanded.has(group.company.id)
              "
            />
            {{ group.company.name }}
            <span v-if="group.items.length" class="supplier-distribution__count"
              >({{ group.items.length }})</span
            >
            <span
              v-if="savedOrders.has(group.company.id)"
              class="supplier-distribution__saved"
            >
              Заказ №{{ savedOrders.get(group.company.id) }} создан
            </span>
          </button>
          <YButton
            v-if="pickedId !== null && !savedOrders.has(group.company.id)"
            size="small"
            type="outline"
            :aria-label="`Назначить выбранный материал поставщику ${group.company.name}`"
            :disabled="busy"
            @click="assign(pickedId, group.company)"
          >
            Назначить
          </YButton>
          <YTooltip
            v-if="group.items.length && expanded.has(group.company.id)"
            class="supplier-distribution__requisites"
            hint="Реквизиты заказа"
            position="top-center"
            :class="{
              'supplier-distribution__requisites_open':
                requisitesCompanyId === group.company.id
            }"
          >
            <YButton
              class="supplier-distribution__requisites-button"
              size="small"
              type="ghost"
              :aria-expanded="requisitesCompanyId === group.company.id"
              :aria-label="`Реквизиты заказа поставщика ${group.company.name}`"
              :disabled="busy"
              @click="toggleRequisites(group.company.id)"
              @keydown.enter.prevent
            >
              <YIcon
                aria-hidden="true"
                height="18"
                name="settings"
                width="18"
              />
            </YButton>
          </YTooltip>
        </div>
        <div
          v-if="expanded.has(group.company.id) && group.items.length"
          class="supplier-distribution__group-content"
          :inert="busy"
        >
          <DeliveryChoosedTable
            :data-testid="`SupplierOrder-Items-${group.company.id}`"
            :default-planned-date="date"
            :get-item-sum="group.getItemSum"
            :items="group.items"
            @unmount-change-item="emit('change-item', $event)"
          >
            <template #row-action="{ item }">
              <div class="supplier-distribution__row-action">
                <YTooltip
                  hint="Вернуть в выбранные позиции"
                  position="top-center"
                >
                  <YButton
                    class="supplier-distribution__delete"
                    size="small"
                    type="ghost"
                    :aria-label="`Убрать материал ${item.name} из группы поставщика`"
                    :disabled="busy"
                    @click="emit('unassign', item.entityId)"
                  >
                    <YIcon height="20" name="trash-small" width="20" />
                  </YButton>
                </YTooltip>
              </div>
            </template>
          </DeliveryChoosedTable>
          <div
            v-if="requisitesCompanyId === group.company.id"
            class="supplier-distribution__accounts"
          >
            <label>
              № счёта
              <YInput
                class="minor"
                placeholder="Введите номер счёта"
                :aria-label="`Номер счёта поставщика ${group.company.name}`"
                :disabled="busy"
                :model-value="group.numberAccount"
                @update:model-value="
                  emit('set-account', group.company.id, $event)
                "
              />
            </label>
            <label>
              НДС %
              <YInputNumber
                class="minor"
                :aria-label="`НДС поставщика ${group.company.name}`"
                :disabled="busy"
                :min="0"
                :model-value="group.nds"
                @update:model-value="
                  emit('set-nds', group.company.id, Number($event))
                "
              />
            </label>
          </div>
        </div>
      </div>
      <p
        v-if="targetId === group.company.id"
        class="supplier-distribution__drop"
        role="status"
      >
        Отпустите, чтобы назначить позицию поставщику {{ group.company.name }}
      </p>
    </section>

    <ModalMaterialInformation
      :id="materialCardId ?? 0"
      :open="materialCardId !== null"
      @unmount-close="materialCardId = null"
    />
  </section>
</template>

<script setup lang="ts">
import type { IMaterialPurchaseSupplier } from '@/api/interface/material-purchase-request.interface';
import DeliveryChoosedTable from '@/components/Delivery/DeliveryChoosedTable.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import AccordionButton from '@/UI/AccordionButton.vue';
import {
  CATALOG_MATERIALS_PERMISSIONS,
  COMPANIES_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';
import { UnitsEnum } from '@pksep/zod-shared';
import { computed, reactive, ref, watch } from 'vue';
import type {
  ISupplierOrderCompany,
  ISupplierOrderDistributionEmit,
  ISupplierOrderDistributionProps
} from './interfaces/supplier-order-distribution';

const props = defineProps<ISupplierOrderDistributionProps>();
const emit = defineEmits<ISupplierOrderDistributionEmit>();
const expanded = reactive(new Set<number>());
const requisitesCompanyId = ref<number | null>(null);
const pickedId = ref<number | null>(null);
const draggedId = ref<number | null>(null);
const targetId = ref<number | null>(null);
const materialCardId = ref<number | null>(null);
const formatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const hasAssignedSuppliers = computed(
  () =>
    props.groups.some(group => group.items.length > 0) ||
    props.savedOrders.size > 0
);
const assignedCounts = computed(
  () =>
    new Map(
      props.groups.map(({ company, items }) => [company.id, items.length])
    )
);

watch(assignedCounts, (counts, previous) => {
  for (const [companyId, count] of counts) {
    if (count > (previous.get(companyId) ?? 0)) expanded.add(companyId);
  }
});

const rows = computed(() =>
  props.items.map(item => {
    const offers = props.offers.get(item.entityId) ?? [];
    const bestPrice = Math.min(
      ...offers.flatMap(offer =>
        offer.unitPrice == null ? [] : [offer.unitPrice]
      )
    );
    return { item, offers: offers.length ? offers : [null], bestPrice };
  })
);

/** Форматирует цену за штуку без подстановки нуля при отсутствии цены. */
function formatPrice(price?: number | null): string {
  return price == null ? '-' : formatter.format(price);
}

/** Разворачивает реквизиты и позиции одного поставщика. */
function toggle(companyId: number): void {
  if (!expanded.delete(companyId)) {
    expanded.add(companyId);
  } else if (requisitesCompanyId.value === companyId) {
    requisitesCompanyId.value = null;
  }
}

/** Открывает реквизиты отдельно от раскрытия таблицы материалов. */
function toggleRequisites(companyId: number): void {
  requisitesCompanyId.value =
    requisitesCompanyId.value === companyId ? null : companyId;
}

/** Отмечает строку для назначения с клавиатуры или кнопкой. */
function pick(materialId: number): void {
  pickedId.value = pickedId.value === materialId ? null : materialId;
}

/** Назначает материал и сразу показывает его в группе поставщика. */
function assign(materialId: number, company: ISupplierOrderCompany): void {
  if (
    props.busy ||
    props.savedOrders.has(company.id) ||
    !props.items.some(item => item.entityId === materialId)
  )
    return;

  emit('assign', materialId, company);
  pickedId.value = null;
}

/** Назначает материал поставщику из строки сравнения. */
function assignOffer(
  materialId: number,
  offer: IMaterialPurchaseSupplier
): void {
  assign(materialId, { id: offer.companyId, name: offer.companyName });
}

/** Начинает перенос только для строки из текущей формы. */
function startDrag(event: DragEvent, materialId: number): void {
  if (props.busy || !event.dataTransfer) return;

  draggedId.value = materialId;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', String(materialId));
}

/** Сбрасывает состояние подсветки после переноса или отмены. */
function endDrag(): void {
  draggedId.value = null;
  targetId.value = null;
}

/** Подсвечивает только доступную для приёма группу. */
function highlightTarget(event: DragEvent, companyId: number): void {
  if (
    draggedId.value === null ||
    props.busy ||
    props.savedOrders.has(companyId)
  )
    return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  targetId.value = companyId;
}

/** Убирает подсветку при выходе из группы, сохраняя её над дочерними полями. */
function leaveTarget(event: DragEvent, companyId: number): void {
  const element = event.currentTarget;
  const next = event.relatedTarget;
  if (element instanceof Node && next instanceof Node && element.contains(next))
    return;
  if (targetId.value === companyId) targetId.value = null;
}

/** Завершает перенос строки к поставщику. */
function drop(event: DragEvent, company: ISupplierOrderCompany): void {
  if (draggedId.value === null) return;
  event.preventDefault();
  assign(draggedId.value, company);
  endDrag();
}
</script>

<style scoped>
.supplier-distribution {
  display: grid;
  gap: 10px;
  min-width: 0;
}
.supplier-distribution p {
  margin: 0;
}
.supplier-distribution__title {
  margin: 0;
  color: var(--text-primary);
  font-size: 18px;
  font-weight: normal;
}
.supplier-distribution__table {
  --supplier-distribution-grip-width: 44px;
  --table-tr-height: 40px;
}
.supplier-distribution__table :deep(thead th) {
  height: 66px;
}
.supplier-distribution__table :deep(.supplier-distribution__offer-cell) {
  border-inline-start: 0.5px solid var(--border-table);
}
.supplier-distribution__grip {
  width: var(--supplier-distribution-grip-width);
}
.supplier-distribution__table :deep(th.supplier-distribution__name-heading) {
  border-inline-start: 0;
}
.supplier-distribution__name-heading span {
  position: relative;
  inset-inline-start: calc(var(--supplier-distribution-grip-width) / -2);
}
.supplier-distribution__quantity {
  width: 130px;
}
.supplier-distribution__quantity-input {
  width: 100%;
  min-width: 0;
}
.supplier-distribution__table
  :deep(fieldset.supplier-distribution__quantity-input) {
  background-color: var(--table-surface-header);
}
.supplier-distribution__supplier {
  width: 35%;
}
.supplier-distribution__price {
  width: 150px;
}
.supplier-distribution__action {
  width: 50px;
}
.supplier-distribution__drag {
  width: 34px;
  min-height: 36px;
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-size: 20px;
  cursor: grab;
}
.supplier-distribution__drag:active {
  cursor: grabbing;
}
.supplier-distribution__row_selected {
  background: var(--table-surface-search);
}
.supplier-distribution__link {
  padding: 0;
  color: var(--text-link);
  text-align: left;
}
.supplier-distribution__offer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}
.supplier-distribution__offer .supplier-distribution__link {
  min-width: 0;
  overflow-wrap: anywhere;
}
.supplier-distribution__quick-action.button-yui-kit {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  min-height: 34px;
  padding: 0;
  color: var(--text-brand);
  opacity: 0;
  pointer-events: none;
}
.supplier-distribution__offer-row:hover .supplier-distribution__quick-action,
.supplier-distribution__offer-row:focus-within
  .supplier-distribution__quick-action {
  opacity: 1;
  pointer-events: auto;
}
.supplier-distribution__quick-icon {
  box-sizing: border-box;
  padding: 3px;
  border: 2px solid currentColor;
  border-radius: 50%;
}
@media (hover: none) {
  .supplier-distribution__quick-action {
    opacity: 1;
    pointer-events: auto;
  }
}
.supplier-distribution__best,
.supplier-distribution__saved {
  color: var(--status-success);
}
.supplier-distribution__delete.button-yui-kit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  min-height: 32px;
  padding: 0;
  color: var(--status-error);
}
.supplier-distribution__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}
.supplier-distribution__group {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.supplier-distribution__group-card {
  min-width: 0;
  padding: 12px 15px;
  border-radius: 6px;
  background: var(--surface-overlay);
}
.supplier-distribution__group-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.supplier-distribution__group-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  background: transparent;
  border: 0;
  color: var(--text-primary);
  font: inherit;
  font-size: 18px;
  text-align: left;
  cursor: pointer;
}
.supplier-distribution__group-title:disabled,
.supplier-distribution__group-title:disabled
  .supplier-distribution__group-arrow {
  cursor: default;
}
.supplier-distribution__group-arrow {
  --size-accordion-button: 24px;
  --accordion-button-background-color: var(--table-surface-search);
  flex: none;
  border: 0.5px solid var(--border-table);
}
.supplier-distribution__requisites {
  margin-inline-start: auto;
  opacity: 0;
  pointer-events: none;
}
.supplier-distribution__group-card:hover .supplier-distribution__requisites,
.supplier-distribution__requisites:focus-within,
.supplier-distribution__requisites_open {
  opacity: 1;
  pointer-events: auto;
}
.supplier-distribution__requisites-button.button-yui-kit {
  display: grid;
  place-items: center;
  width: 28px;
  min-height: 26px;
  padding: 0;
}
@media (hover: none) {
  .supplier-distribution__requisites {
    opacity: 1;
    pointer-events: auto;
  }
}
.supplier-distribution__count {
  color: var(--text-link);
}
.supplier-distribution__group-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
  padding-top: 8px;
}
.supplier-distribution__group-content :deep(.delivery-choosed-table__th_name) {
  width: 26.5%;
}
.supplier-distribution__group-content :deep(.delivery-choosed-table__th_type) {
  width: 10%;
}
.supplier-distribution__group-content :deep(.delivery-choosed-table__th_ez) {
  width: 8%;
}
.supplier-distribution__group-content :deep(.delivery-choosed-table__th_count) {
  width: 7.5%;
}
.supplier-distribution__group-content :deep(.delivery-choosed-table__th_sum) {
  width: 8.5%;
}
.supplier-distribution__group-content
  :deep(.delivery-choosed-table__th_planned-date) {
  width: 10%;
}
.supplier-distribution__group-content :deep(.delivery-choosed-table__th_note) {
  width: 25.25%;
}
.supplier-distribution__group-content
  :deep(.delivery-choosed-table__th_delete) {
  width: 4.25%;
}
.supplier-distribution__group-content
  :deep(fieldset.delivery-choosed-table__input-number) {
  background-color: var(--table-surface-header);
}
.supplier-distribution__group-content
  :deep(fieldset.delivery-choosed-table__input) {
  background-color: var(--surface-input-secondary);
}
.supplier-distribution__row-action {
  display: grid;
  place-items: center;
}
.supplier-distribution__drop {
  padding: 12px;
  border: 1px dashed var(--text-link);
  border-radius: 5px;
  color: var(--text-link);
  text-align: center;
}
.supplier-distribution__accounts,
.supplier-distribution__accounts label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.supplier-distribution__accounts label:first-child {
  flex-basis: 285px;
}
.supplier-distribution__accounts label:last-child {
  flex-basis: 180px;
}
.supplier-distribution__accounts label :deep(fieldset) {
  width: 100%;
}
</style>
