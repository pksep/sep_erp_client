<template>
  <ModalRight
    class="purchase-request-modal"
    data-testid="MaterialPurchaseRequestEditor"
    width="1255px"
    display-close-btn
    :data-tour-id="
      props.open ? 'MaterialPurchaseRequestEditor-Main' : undefined
    "
    :on-unmount-support="startThisTour"
    :open="props.open"
    @unmount-close="emit('close')"
  >
    <template #title>{{
      saved || props.requestId
        ? 'Заявка на закупку'
        : 'Создание заявки на закупку'
    }}</template>
    <div v-if="draft" :key="props.sessionId" class="purchase-request">
      <ContrastBlock>
        <label class="purchase-request__field">
          Название заявки
          <YInput
            v-model="draft.name"
            :disabled="busy || isArchived"
            :maxlength="160"
          />
        </label>
      </ContrastBlock>

      <p v-if="isArchived" role="status">Заявка в архиве</p>
      <section v-else class="purchase-request__section">
        <div class="purchase-request__section-header">
          <h3 class="purchase-request__section-title">Каталог материалов</h3>
          <YButton
            size="small"
            type="outline"
            :disabled="busy"
            @click="showCatalog = !showCatalog"
          >
            {{ showCatalog ? 'Свернуть каталог' : 'Добавить материалы' }}
          </YButton>
        </div>
        <ContrastBlock
          v-if="showCatalog"
          class="purchase-request__panel purchase-request__catalog"
        >
          <RecourcesRepresintation
            type="contrast"
            hide-entity-type-switch
            show-material-stock
            :hiden-ids="draft.materialIds"
            :switches-type="[EnumEntityDeliveryItem.material]"
            @unmount-select="selectMaterial"
          />
          <YButton
            class="purchase-request__add"
            size="small"
            :disabled="
              busy || !selectedMaterial || draft.materialIds.length >= 200
            "
            @click="addMaterial"
          >
            Добавить в заявку
          </YButton>
        </ContrastBlock>
      </section>

      <section
        v-if="draft.materialIds.length"
        class="purchase-request__section"
      >
        <h3 class="purchase-request__section-title">Материалы заявки</h3>
        <ContrastBlock class="purchase-request__panel">
          <YBaseFilter
            v-if="suppliers.length"
            class="purchase-request__filter"
            data-testid="MaterialPurchaseRequest-Supplier"
            default-option="Все поставщики"
            title="Поставщик:"
            is-posible-to-clear
            :disabled="busy"
            :model-value="companyId ? String(companyId) : ''"
            :options="supplierOptions"
            @change="changeSupplier"
          />
          <p v-if="suppliersLoading" role="status">Загружаются поставщики…</p>
          <div v-else-if="suppliersError" class="purchase-request__actions">
            <span role="alert">Не удалось загрузить поставщиков.</span>
            <YButton size="small" type="ghost" @click="reloadSuppliers"
              >Повторить</YButton
            >
          </div>
          <p v-else-if="!suppliers.length">
            Для выбранных материалов нет поставщиков.
          </p>

          <YTable class="purchase-request__table">
            <template #head>
              <YHeadTableRow>
                <YTableTh class="purchase-request__th">Материал</YTableTh>
                <YTableTh
                  class="purchase-request__th purchase-request__th_quantity"
                  >Количество</YTableTh
                >
                <YTableTh class="purchase-request__th">Поставщики</YTableTh>
                <YTableTh class="purchase-request__th purchase-request__th_cost"
                  >Цена за шт., ₽</YTableTh
                >
                <YTableTh
                  v-if="!isArchived"
                  class="purchase-request__th purchase-request__th_action"
                  >Действия</YTableTh
                >
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="material in visibleMaterials"
                :key="material.id"
              >
                <YTableTd class="purchase-request__td">
                  {{ material.name }}{{ material.ban ? ' (архив)' : '' }}
                </YTableTd>
                <YTableTd class="purchase-request__td">
                  <YInputNumber
                    class="purchase-request__quantity minor"
                    size="small"
                    is-integer
                    :aria-label="`Количество · ${material.name}`"
                    :disabled="busy || isArchived"
                    :max="2147483647"
                    :min="1"
                    :model-value="draft.quantities[material.id]"
                    @update:model-value="
                      draft.quantities[material.id] = Number($event)
                    "
                  />
                </YTableTd>
                <YTableTd class="purchase-request__td">
                  <template v-if="visibleOffers.get(material.id)?.length">
                    <div
                      v-for="offer in visibleOffers.get(material.id)"
                      :key="offer.companyId"
                      class="purchase-request__offer-name"
                      :title="offer.companyName"
                    >
                      {{ offer.companyName }}
                    </div>
                  </template>
                  <div v-else class="center">-</div>
                </YTableTd>
                <YTableTd class="purchase-request__td center">
                  <template v-if="visibleOffers.get(material.id)?.length">
                    <div
                      v-for="offer in visibleOffers.get(material.id)"
                      :key="offer.companyId"
                      class="purchase-request__offer-price"
                    >
                      <YTooltip
                        v-if="bestPrices.get(material.id) === offer.unitPrice"
                        data-testid="MaterialPurchaseRequest-BestPrice"
                        hint="Самая выгодная цена"
                        position="top-center"
                      >
                        <YBadges
                          class="purchase-request__best"
                          type="green"
                          disabled
                          :text="formatPrice(offer.unitPrice)"
                        />
                      </YTooltip>
                      <span v-else>{{ formatPrice(offer.unitPrice) }}</span>
                    </div>
                  </template>
                  <span v-else>-</span>
                </YTableTd>
                <YTableTd v-if="!isArchived" class="purchase-request__td">
                  <div class="purchase-request__remove">
                    <YButton
                      size="small"
                      type="ghost"
                      :aria-label="`Убрать ${material.name}`"
                      :disabled="busy"
                      @click="removeMaterial(material.id)"
                    >
                      <YIcon
                        class="purchase-request__remove-icon"
                        height="24"
                        name="trash-small"
                        width="24"
                      />
                    </YButton>
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </ContrastBlock>
      </section>
      <p v-if="saved && !isSaved" role="status">
        Есть несохранённые изменения.
      </p>
    </div>

    <YLoader v-if="busy && !draft" />
    <YButton v-if="error && !draft && !busy" size="small" @click="loadRequest">
      Повторить загрузку
    </YButton>
    <p v-if="error" class="purchase-request__error" role="alert">{{ error }}</p>

    <template v-if="draft" #bottom>
      <div class="purchase-request__footer">
        <YButton
          size="small"
          type="outline"
          :disabled="busy"
          @click="emit('close')"
        >
          Закрыть
        </YButton>
        <YButton
          v-if="!isArchived"
          size="small"
          :disabled="busy || !canSave"
          @click="saveRequest"
        >
          {{ isSaved ? 'Сохранено' : 'Сохранить заявку' }}
        </YButton>
        <YButton
          data-tour-id="MaterialPurchaseRequests-Export"
          size="small"
          type="outline"
          :disabled="
            busy ||
            suppliersLoading ||
            suppliersError ||
            !visibleMaterials.length
          "
          @click="download"
        >
          <template #left-icon
            ><YIcon height="16" name="download" width="16"
          /></template>
          Скачать Excel
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { EnumEntityDeliveryItem } from '@pksep/zod-shared';
import type {
  IMaterialPurchaseSupplier,
  IMaterialPurchaseRequest,
  IMaterialPurchaseRequestDraft,
  TMaterialPurchaseItem
} from '@/api/interface/material-purchase-request.interface';
import {
  compareMaterialPurchaseSuppliers,
  getMaterialPurchaseRequest,
  saveMaterialPurchaseRequest
} from '@/api/material-purchase-requests';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import type { TRecourceEntity } from '@/components/Recources/interface/interface';
import ModalRight from '@/UI/ModalRight.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { useTour } from '@/extensions/use-tour';
import { exportMaterialPurchaseRequest } from '@/views/Sclad/MaterialPurchaseRequests/extensions/export-material-purchase-request';
import { modalMaterialPurchaseRequestTour } from './modal-material-purchase-request.tour';
import type {
  IMaterialPurchaseRequestEditorProps,
  IMaterialPurchaseRequestEditorEmit
} from './interfaces/editor';

const props = defineProps<IMaterialPurchaseRequestEditorProps>();
const emit = defineEmits<IMaterialPurchaseRequestEditorEmit>();
const { startThisTour } = useTour(
  'modal-material-purchase-request',
  modalMaterialPurchaseRequestTour
);

const draft = ref<IMaterialPurchaseRequestDraft | null>(null);
const saved = ref<IMaterialPurchaseRequest | null>(null);
const isArchived = computed(() => saved.value?.archived === true);
const materials = ref(new Map<number, TMaterialPurchaseItem>());
const selectedMaterial = ref<TMaterialPurchaseItem | null>(null);
const offers = ref<IMaterialPurchaseSupplier[]>([]);
const companyId = ref(0);
const busy = ref(false);
const suppliersLoading = ref(false);
const suppliersError = ref(false);
const showCatalog = ref(false);
const error = ref('');
const suppliersRevision = ref(0);
const priceFormat = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2
});

const materialIds = computed(() => draft.value?.materialIds.join(',') ?? '');
const isSaved = computed(
  () =>
    !!saved.value &&
    draft.value?.name.trim() === saved.value.name &&
    materialIds.value === saved.value.materialIds.join(',') &&
    draft.value.materialIds.every(
      id => draft.value?.quantities[id] === (saved.value?.quantities?.[id] ?? 1)
    )
);
const canSave = computed(
  () =>
    !isArchived.value &&
    !!draft.value?.name.trim() &&
    !!materialIds.value &&
    !isSaved.value &&
    draft.value.materialIds.every(id => {
      const quantity = draft.value?.quantities[id] ?? 0;
      return (
        Number.isInteger(quantity) && quantity > 0 && quantity <= 2147483647
      );
    })
);
const suppliers = computed(() =>
  [...new Map(offers.value.map(item => [item.companyId, item])).values()].sort(
    (left, right) => left.companyName.localeCompare(right.companyName, 'ru')
  )
);
const supplierOptions = computed(() =>
  suppliers.value.map(supplier => ({
    key: String(supplier.companyId),
    value: supplier.companyName
  }))
);
const visibleOffers = computed(() => {
  const result = new Map<number, IMaterialPurchaseSupplier[]>();
  for (const offer of offers.value) {
    if (companyId.value && offer.companyId !== companyId.value) continue;
    const materialOffers = result.get(offer.materialId) ?? [];
    materialOffers.push(offer);
    result.set(offer.materialId, materialOffers);
  }
  return result;
});
const visibleMaterials = computed(() =>
  (draft.value?.materialIds ?? []).flatMap(id => {
    if (companyId.value && !visibleOffers.value.has(id)) return [];
    return [
      materials.value.get(id) ?? {
        id,
        name: `Материал №${id}`,
        ban: true,
        units_measurement: []
      }
    ];
  })
);
const bestPrices = computed(() => {
  const minimum = new Map<number, number>();
  const counts = new Map<number, number>();

  for (const { materialId, unitPrice } of offers.value) {
    if (unitPrice === null) continue;
    minimum.set(
      materialId,
      Math.min(minimum.get(materialId) ?? unitPrice, unitPrice)
    );
    counts.set(materialId, (counts.get(materialId) ?? 0) + 1);
  }

  return new Map([...minimum].filter(([id]) => (counts.get(id) ?? 0) > 1));
});

/** Форматирует цену с точностью до копеек. */
function formatPrice(value: number | null): string {
  return value === null ? '-' : priceFormat.format(value);
}

/** Подготавливает форму для новой или сохранённой заявки. */
async function loadRequest(): Promise<void> {
  const { requestId, sessionId } = props;

  saved.value = null;
  draft.value = null;
  materials.value.clear();
  companyId.value = 0;
  selectedMaterial.value = null;
  showCatalog.value = false;
  busy.value = requestId !== null;
  error.value = '';

  if (requestId === null) {
    draft.value = { name: '', materialIds: [], quantities: {} };
    showCatalog.value = true;
    return;
  }

  try {
    const request = await getMaterialPurchaseRequest(requestId);
    if (props.sessionId !== sessionId) return;

    saved.value = request;
    draft.value = {
      name: request.name,
      materialIds: [...request.materialIds],
      quantities: Object.fromEntries(
        request.materialIds.map(id => [id, request.quantities?.[id] ?? 1])
      )
    };
  } catch {
    if (props.sessionId === sessionId)
      error.value = 'Не удалось открыть заявку.';
  } finally {
    if (props.sessionId === sessionId) busy.value = false;
  }
}

/** Принимает материал из общего каталога ресурсов. */
function selectMaterial(item: TRecourceEntity | null): void {
  selectedMaterial.value = item && 'units_measurement' in item ? item : null;
}

/** Применяет фильтр по поставщику или возвращает полный список. */
function changeSupplier(value: string | string[]): void {
  if (!busy.value && typeof value === 'string') companyId.value = Number(value);
}

/** Добавляет строку и сразу показывает её название. */
function addMaterial(): void {
  const item = selectedMaterial.value;
  if (
    !draft.value ||
    !item ||
    draft.value.materialIds.includes(item.id) ||
    draft.value.materialIds.length >= 200
  )
    return;

  materials.value.set(item.id, item);
  draft.value.materialIds.push(item.id);
  draft.value.quantities[item.id] = 1;
  if (!draft.value.name.trim()) draft.value.name = item.name.slice(0, 160);

  companyId.value = 0;
  selectedMaterial.value = null;
}

/** Убирает материал из редактируемого состава. */
function removeMaterial(id: number): void {
  if (!draft.value) return;

  draft.value.materialIds = draft.value.materialIds.filter(item => item !== id);
  delete draft.value.quantities[id];
}

/** Повторяет загрузку поставщиков для текущего набора. */
function reloadSuppliers(): void {
  suppliersRevision.value += 1;
}

/** Сохраняет состав и обновляет состояние действий редактора. */
async function saveRequest(): Promise<void> {
  if (!draft.value || busy.value || !canSave.value) return;

  const editor = draft.value;
  const sessionId = props.sessionId;
  busy.value = true;
  error.value = '';

  try {
    const id = saved.value?.id;
    const request = await saveMaterialPurchaseRequest(editor, id);
    // Список должен отразить сохранение даже после перехода к другой заявке.
    emit('saved', request);
    if (props.sessionId !== sessionId) return;

    saved.value = request;
    editor.name = request.name;
    if (id === undefined) emit('close');
  } catch {
    if (props.sessionId === sessionId)
      error.value = 'Не удалось сохранить заявку.';
  } finally {
    if (props.sessionId === sessionId) busy.value = false;
  }
}

/** Формирует файл из текущих строк и выбранных поставщиков. */
async function download(): Promise<void> {
  if (!draft.value || busy.value) return;

  const sessionId = props.sessionId;
  busy.value = true;
  error.value = '';

  try {
    await exportMaterialPurchaseRequest(
      draft.value.name,
      visibleMaterials.value,
      visibleOffers.value
    );
  } catch {
    if (props.sessionId === sessionId)
      error.value = 'Не удалось выгрузить Excel.';
  } finally {
    if (props.sessionId === sessionId) busy.value = false;
  }
}

watch(
  [materialIds, suppliersRevision, () => props.sessionId],
  async ([ids], _, onCleanup): Promise<void> => {
    offers.value = [];
    suppliersError.value = false;
    suppliersLoading.value = !!ids;
    if (!ids) return;

    // Поздний ответ от старого набора материалов не должен заменить новый.
    let active = true;
    onCleanup(() => {
      active = false;
    });

    try {
      const result = await compareMaterialPurchaseSuppliers(
        ids.split(',').map(Number)
      );
      if (!active) return;

      for (const material of result.materials)
        materials.value.set(material.id, material);
      offers.value = result.suppliers;
      if (!suppliers.value.some(item => item.companyId === companyId.value))
        companyId.value = 0;
    } catch {
      if (active) suppliersError.value = true;
    } finally {
      if (active) suppliersLoading.value = false;
    }
  }
);

// Новый сеанс редактирования начинается при открытии из списка заявок.
watch(() => props.sessionId, loadRequest);
</script>

<style scoped>
.purchase-request {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.purchase-request__section,
.purchase-request__panel,
.purchase-request__field {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 10px;
}

.purchase-request__section-header,
.purchase-request__actions,
.purchase-request__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.purchase-request__section-header {
  justify-content: space-between;
}

.purchase-request__section-title {
  margin: 0;
  color: var(--text-primary);
  font-size: 18px;
}

.purchase-request__field {
  max-width: 400px;
  color: var(--text-primary);
}

.purchase-request__catalog {
  --height-table: 480px;
  --max-width-type: 300px;
  --max-width-subtype: 300px;
}

.purchase-request__filter {
  align-self: flex-start;
}

.purchase-request__add {
  align-self: flex-end;
}

th.purchase-request__th {
  height: 66px;
  --th-horizontal-padding: 6px;
}

.purchase-request__th_quantity,
.purchase-request__th_cost {
  width: 140px;
}

.purchase-request__quantity {
  width: 100%;
  grid-template-columns: 24px minmax(0, 1fr) 24px;
  column-gap: 0;
}

.purchase-request__quantity :deep(.input-yui-kit__input) {
  grid-column: 2;
  text-align: center;
}

.purchase-request__offer-name,
.purchase-request__offer-price {
  height: 28px;
  line-height: 28px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.purchase-request__offer-price {
  display: flex;
  align-items: center;
  justify-content: center;
}

.purchase-request__remove {
  display: flex;
  justify-content: center;
}

.purchase-request__th_action {
  width: 80px;
}

.purchase-request__td {
  --td-vertical-padding: 4px;
  height: 40px;
  overflow-wrap: anywhere;
}

.purchase-request__remove-icon,
.purchase-request__error {
  color: var(--status-error);
}

.purchase-request__footer {
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .purchase-request-modal {
    --modal-right-vertical-padding: 15px;
    --modal-right-horizontal-padding: 15px;
  }
}
</style>
