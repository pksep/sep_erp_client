<template>
  <BaseModal
    class="purchase-request-modal"
    data-testid="MaterialPurchaseRequestEditor"
    height="auto"
    position="center"
    width="min(1255px, calc(100vw - 32px))"
    :data-tour-id="
      props.open ? 'MaterialPurchaseRequestEditor-Main' : undefined
    "
    :open="props.open"
    @unmount-close="emit('close')"
  >
    <div class="purchase-request__content">
      <header class="purchase-request__header">
        <BaseTitle
          class="purchase-request__title"
          @unmount-support="startThisTour"
        >
          {{ isCreating ? 'Создание заявки на закупку' : 'Заявка на закупку' }}
        </BaseTitle>
        <YButton
          aria-label="Закрыть"
          class="purchase-request__close"
          size="small"
          type="ghost"
          @click="emit('close')"
        >
          <YIcon name="cross-small" />
        </YButton>
      </header>
      <div v-if="draft" :key="props.sessionId" class="purchase-request">
        <div class="purchase-request__details">
          <p
            v-if="!isCreating && creatorName"
            class="purchase-request__creator"
            data-tour-id="MaterialPurchaseRequestEditor-Creator"
          >
            <span>Создатель заявки:</span>
            {{ creatorName }}
          </p>
          <ContrastBlock class="purchase-request__name-panel">
            <label
              class="purchase-request__field"
              data-tour-id="MaterialPurchaseRequestEditor-Name"
            >
              Название заявки
              <YInput
                v-model="draft.name"
                placeholder="Введите название"
                :disabled="busy || isArchived"
                :maxlength="160"
              />
            </label>
          </ContrastBlock>
        </div>

        <p v-if="isArchived" role="status">Заявка в архиве</p>
        <section class="purchase-request__catalog-section">
          <div v-if="!isArchived" class="purchase-request__section-header">
            <h3 class="purchase-request__section-title">Каталог материалов</h3>
            <YButton
              v-if="!isCreating"
              data-tour-id="MaterialPurchaseRequestEditor-ToggleCatalog"
              size="small"
              type="outline"
              :disabled="busy"
              @click="showCatalog = !showCatalog"
            >
              {{ showCatalog ? 'Свернуть каталог' : 'Добавить материалы' }}
            </YButton>
          </div>
          <ContrastBlock
            v-if="showCatalog || draft.materialIds.length"
            class="purchase-request__panel"
            :class="{ 'purchase-request__panel_with-catalog': showCatalog }"
          >
            <div
              v-if="showCatalog"
              class="purchase-request__catalog"
              data-tour-id="MaterialPurchaseRequestEditor-Catalog"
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
                data-tour-id="MaterialPurchaseRequestEditor-ChooseMaterial"
                size="small"
                :disabled="
                  busy || !selectedMaterial || draft.materialIds.length >= 200
                "
                @click="addMaterial"
              >
                Выбрать
              </YButton>
            </div>

            <section
              v-if="draft.materialIds.length"
              class="purchase-request__positions"
              data-tour-id="MaterialPurchaseRequestEditor-Positions"
            >
              <h3 class="purchase-request__section-title">Выбранные позиции</h3>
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
              <p v-if="suppliersLoading" role="status">
                Загружаются поставщики…
              </p>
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
                    <YTableTh
                      class="purchase-request__th purchase-request__th_name"
                      >Наименование</YTableTh
                    >
                    <YTableTh
                      class="purchase-request__th purchase-request__th_quantity"
                      >Кол-во</YTableTh
                    >
                    <YTableTh class="purchase-request__th">Поставщик</YTableTh>
                    <YTableTh
                      class="purchase-request__th purchase-request__th_cost"
                      >Цена за шт, руб</YTableTh
                    >
                    <YTableTh
                      v-if="!isArchived"
                      class="purchase-request__th purchase-request__th_action"
                    />
                  </YHeadTableRow>
                </template>
                <template #body>
                  <template
                    v-for="{ material, suppliers } in materialRows"
                    :key="material.id"
                  >
                    <YTableRow
                      v-for="(offer, index) in suppliers"
                      :key="offer?.companyId ?? 'no-supplier'"
                    >
                      <YTableTd
                        v-if="index === 0"
                        class="purchase-request__td purchase-request__td_group"
                        :rowspan="suppliers.length"
                      >
                        <YButton
                          v-permission-disabled="
                            CATALOG_MATERIALS_PERMISSIONS.view
                          "
                          class="purchase-request__link link"
                          size="small"
                          type="ghost"
                          @click="selectedMaterialCardId = material.id"
                        >
                          {{ material.name
                          }}{{ material.ban ? ' (архив)' : '' }}
                        </YButton>
                      </YTableTd>
                      <YTableTd
                        v-if="index === 0"
                        class="purchase-request__td purchase-request__td_group purchase-request__td_quantity"
                        :rowspan="suppliers.length"
                      >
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
                        <YButton
                          v-if="offer"
                          v-permission-disabled="companyViewPermission"
                          class="purchase-request__link link"
                          size="small"
                          type="ghost"
                          @click="selectedCompanyId = offer.companyId"
                        >
                          {{ offer.companyName }}
                        </YButton>
                        <span v-else>-</span>
                      </YTableTd>
                      <YTableTd class="purchase-request__td center">
                        <YTooltip
                          v-if="
                            offer &&
                            bestPrices.get(material.id) === offer.unitPrice
                          "
                          data-testid="MaterialPurchaseRequest-BestPrice"
                          hint="Самая выгодная цена"
                          position="top-center"
                        >
                          <span class="purchase-request__best">{{
                            formatPrice(offer.unitPrice)
                          }}</span>
                        </YTooltip>
                        <span v-else>{{
                          formatPrice(offer?.unitPrice ?? null)
                        }}</span>
                      </YTableTd>
                      <YTableTd
                        v-if="!isArchived && index === 0"
                        class="purchase-request__td purchase-request__td_group"
                        :rowspan="suppliers.length"
                      >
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
                </template>
              </YTable>
            </section>
          </ContrastBlock>
        </section>
      </div>

      <YLoader v-if="busy && !draft" />
      <YButton
        v-if="error && !draft && !busy"
        size="small"
        @click="loadRequest"
      >
        Повторить загрузку
      </YButton>
      <p v-if="error" class="purchase-request__error" role="alert">
        {{ error }}
      </p>

      <div v-if="draft" class="modal-footer">
        <div class="purchase-request__footer">
          <div class="purchase-request__footer-actions">
            <YButton type="outline" :disabled="busy" @click="emit('close')">
              {{ isArchived ? 'Закрыть' : 'Отменить' }}
            </YButton>
            <YButton
              v-if="!isArchived"
              :disabled="busy || !canSave"
              @click="saveRequest"
            >
              Сохранить
            </YButton>
          </div>
          <YButton
            class="purchase-request__export"
            data-tour-id="MaterialPurchaseRequests-Export"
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
      </div>
    </div>
  </BaseModal>

  <Teleport to="body">
    <ModalMaterialInformation
      v-if="selectedMaterialCardId !== null"
      :id="selectedMaterialCardId"
      open
      @unmount-close="selectedMaterialCardId = null"
    />
    <ModalCompany
      v-if="selectedCompanyId !== null"
      :id="selectedCompanyId"
      open
      view-only
      @close="selectedCompanyId = null"
    />
  </Teleport>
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
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { useTour } from '@/extensions/use-tour';
import { useAuthStore } from '@/stores/auth';
import { CATALOG_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { exportMaterialPurchaseRequest } from '@/views/Sclad/MaterialPurchaseRequests/extensions/export-material-purchase-request';
import { modalMaterialPurchaseRequestTour } from './modal-material-purchase-request.tour';
import type {
  IMaterialPurchaseRequestEditorProps,
  IMaterialPurchaseRequestEditorEmit
} from './interfaces/editor';

const props = defineProps<IMaterialPurchaseRequestEditorProps>();
const emit = defineEmits<IMaterialPurchaseRequestEditorEmit>();
const authStore = useAuthStore();
const companyViewPermission = {
  resource: 'catalog.companies',
  action: 'view'
} as const;
const { startThisTour } = useTour(
  'modal-material-purchase-request',
  modalMaterialPurchaseRequestTour
);

const draft = ref<IMaterialPurchaseRequestDraft | null>(null);
const saved = ref<IMaterialPurchaseRequest | null>(null);
const isCreating = computed(() => props.requestId === null);
const isArchived = computed(() => saved.value?.archived === true);
// Сервер открывает заявку только её владельцу.
const creatorName = computed<string>(() => authStore.getAuth?.login ?? '');
const selectedMaterialCardId = ref<number | null>(null);
const selectedCompanyId = ref<number | null>(null);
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
  minimumFractionDigits: 2,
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
const materialRows = computed(() =>
  visibleMaterials.value.map(material => ({
    material,
    suppliers: visibleOffers.value.get(material.id) ?? [null]
  }))
);
const bestPrices = computed(() => {
  const minimum = new Map<number, number>();

  for (const { materialId, unitPrice } of offers.value) {
    if (unitPrice === null) continue;
    minimum.set(
      materialId,
      Math.min(minimum.get(materialId) ?? unitPrice, unitPrice)
    );
  }

  return minimum;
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
  selectedMaterialCardId.value = null;
  selectedCompanyId.value = null;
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
      draft.value,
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
@import url('@/assets/style/modal-footer.css');

.purchase-request-modal.modal-yui-kit_center {
  --purchase-request-padding: 30px;

  margin: auto;
  border-radius: 15px;
}

.purchase-request-modal :deep(.modal-yui-kit__modal-content) {
  max-width: 100%;
}

.purchase-request__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: var(--purchase-request-padding);
}

.purchase-request__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 24px;
  margin-bottom: -5px;
}

.purchase-request__close {
  width: 24px;
  min-width: 24px;
  height: 24px;
  min-height: 24px;
  padding: 0;
}

.purchase-request__title {
  --base-title-font-size: 20px;
}

.purchase-request__title :deep(h3) {
  font-weight: 700;
}

.purchase-request,
.purchase-request__details,
.purchase-request__catalog-section,
.purchase-request__panel,
.purchase-request__catalog,
.purchase-request__positions,
.purchase-request__field {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.purchase-request {
  gap: 20px;
}

.purchase-request__details,
.purchase-request__panel,
.purchase-request__panel_with-catalog .purchase-request__positions {
  gap: 15px;
}

.purchase-request__catalog-section,
.purchase-request__positions,
.purchase-request__field {
  gap: 10px;
}

.purchase-request__catalog-section:has(
    .purchase-request__section-header > button
  ) {
  gap: 20px;
}

.purchase-request__section-header,
.purchase-request__actions,
.purchase-request__footer-actions {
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
  font-weight: 400;
  line-height: 22px;
}

.purchase-request__creator {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  font-size: 18px;
  line-height: 22px;
}

.purchase-request__creator span {
  color: var(--text-brand);
}

.purchase-request__name-panel {
  padding: 20px;
  border: 0;
}

.purchase-request__panel {
  padding: 15px;
  border: 0;
}

.purchase-request__field {
  max-width: 400px;
  color: var(--text-primary);
  font-size: 16px;
  line-height: 19px;
}

.purchase-request__field :deep(fieldset) {
  min-height: 44px;
}

.purchase-request__catalog {
  --height-table: 507px;
  --max-width-type: 300px;
  --max-width-subtype: 300px;
  --gap: 15px;

  gap: 14px;
}

.purchase-request__catalog :deep(.resources-tables__table) {
  margin-right: 0;
}

.purchase-request__catalog :deep(.recources-represintation) {
  gap: 15px;
}

.purchase-request__catalog :deep(.recources-represintation__material-filters) {
  column-gap: 30px;
}

.purchase-request__catalog :deep(.resources-table__count-total) {
  background-color: transparent;
}

.purchase-request__filter {
  align-self: flex-start;
}

.purchase-request__filter :deep(.filter__header) {
  height: 44px;
  padding: 0 9px;
}

.purchase-request__add {
  align-self: flex-end;
  min-width: 85px;
  min-height: 40px;
}

.purchase-request__table :deep(.scroll-wrapper__slot) {
  border: 0;
  outline: 1px solid var(--border-table);
  outline-offset: -1px;
}

th.purchase-request__th {
  height: 66px;
  --th-horizontal-padding: 6px;
}

.purchase-request__th_name {
  width: 33%;
}

.purchase-request__th_quantity {
  width: 130px;
}

.purchase-request__th_cost {
  width: 150px;
}

.purchase-request__quantity.minor {
  width: 100%;
  min-height: 30px;
  background-color: var(--table-surface-header);
  grid-template-columns: minmax(0, 1fr) 24px;
  column-gap: 0;
}

.purchase-request__quantity :deep(.input-yui-kit__input) {
  grid-column: 1;
  padding-inline: 5px;
  text-align: left;
}

.purchase-request__link.link {
  min-height: 0;
  height: auto;
  padding: 0;
  color: var(--text-link);
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
}

.purchase-request__remove {
  display: flex;
  justify-content: center;
}

.purchase-request__remove :deep(button) {
  width: 30px;
  min-width: 30px;
  height: 30px;
  min-height: 30px;
  padding: 0;
}

.purchase-request__th_action {
  width: 50px;
}

.purchase-request__td {
  --td-vertical-padding: 4px;
  --td-horizontal-padding: 10px;
  height: 44px;
  overflow-wrap: anywhere;
}

.purchase-request__td_group {
  vertical-align: middle;
}

.purchase-request__td_quantity {
  --td-horizontal-padding: 5px;
}

.purchase-request__best {
  color: var(--status-success);
}

.purchase-request__remove-icon,
.purchase-request__error {
  color: var(--status-error);
}

.purchase-request__content > .modal-footer {
  bottom: var(--purchase-request-padding);
  padding: 14px;
}

.purchase-request__footer {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
}

.purchase-request__footer-actions {
  grid-column: 2;
  gap: 20px;
}

.purchase-request__footer-actions :deep(button),
.purchase-request__export {
  height: 50px;
  min-height: 50px;
  padding: 0 12px;
}

.purchase-request__footer-actions :deep(button:first-child) {
  min-width: 94px;
}

.purchase-request__footer-actions :deep(button:nth-child(2)) {
  min-width: 100px;
}

.purchase-request__export {
  justify-self: end;
  min-width: 147px;
}

@media (max-width: 768px) {
  .purchase-request-modal.modal-yui-kit_center {
    --purchase-request-padding: 15px;
  }

  .purchase-request__footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
  }
}
</style>
