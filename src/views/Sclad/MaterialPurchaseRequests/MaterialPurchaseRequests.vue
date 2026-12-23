<template>
  <BasePage
    class="material-purchase-requests"
    data-testid="MaterialPurchaseRequests"
    data-tour-id="MaterialPurchaseRequests-Main"
    :on-unmount-support="startThisTour"
  >
    <template #title>{{ $tt('sclad.materialPurchaseRequests') }}</template>

    <p v-if="createdOrder" role="status">
      Создан заказ
      <RouterLink
        :to="{ name: 'ordersuppliers', query: { type: '2', q: createdOrder } }"
      >
        №{{ createdOrder }}
      </RouterLink>
    </p>

    <div v-if="!draft" class="purchase-request">
      <div class="purchase-request__actions">
        <YButton size="small" :disabled="busy" @click="newRequest">
          Создать заявку
        </YButton>
        <YButton
          size="small"
          type="ghost"
          :disabled="busy"
          @click="openDelivery(null)"
        >
          Заказать оборудование, инструмент или инвентарь
        </YButton>
      </div>
      <YLoader v-if="busy" />
      <p v-else-if="!requests.length && !error">Сохранённых заявок пока нет.</p>
      <YButton
        v-if="error && !busy"
        size="small"
        type="ghost"
        @click="loadList()"
      >
        Повторить загрузку списка
      </YButton>
      <ul v-if="requests.length" class="purchase-request__list">
        <li v-for="request in requests" :key="request.id">
          <YButton
            size="small"
            type="ghost"
            :disabled="busy"
            @click="openRequest(request.id)"
          >
            {{ request.name }}
          </YButton>
          <span>{{
            new Date(request.updatedAt).toLocaleDateString('ru-RU')
          }}</span>
        </li>
      </ul>
      <YButton
        v-if="hasMore"
        size="small"
        type="ghost"
        :disabled="busy"
        @click="loadList(true)"
      >
        Показать ещё
      </YButton>
    </div>

    <div v-else class="purchase-request">
      <div class="purchase-request__actions">
        <YButton size="small" type="ghost" :disabled="busy" @click="loadList()">
          К списку заявок
        </YButton>
        <YButton
          size="small"
          type="ghost"
          :disabled="busy"
          @click="showCatalog = !showCatalog"
        >
          {{ showCatalog ? 'Свернуть каталог' : 'Добавить материалы' }}
        </YButton>
      </div>
      <label class="purchase-request__field">
        Название заявки
        <YInput v-model="draft.name" :disabled="busy" :maxlength="160" />
      </label>

      <template v-if="showCatalog">
        <RecourcesRepresintation
          :hiden-ids="draft.materialIds"
          :switches-type="[EnumEntityDeliveryItem.material]"
          @unmount-select="selectMaterial"
        />
        <YButton
          size="small"
          :disabled="
            busy || !selectedMaterial || draft.materialIds.length >= 200
          "
          @click="addMaterial"
        >
          Добавить в заявку
        </YButton>
      </template>

      <template v-if="draft.materialIds.length">
        <label v-if="suppliers.length" class="purchase-request__field">
          Поставщик
          <select v-model.number="companyId" :disabled="busy">
            <option :value="0">Все поставщики</option>
            <option
              v-for="supplier in suppliers"
              :key="supplier.companyId"
              :value="supplier.companyId"
            >
              {{ supplier.companyName
              }}{{ supplier.companyArchived ? ' (архив)' : '' }}
            </option>
          </select>
        </label>
        <p v-if="historyLoading" role="status">Загружается история поставок…</p>
        <div v-else-if="historyError" class="purchase-request__actions">
          <span role="alert">Не удалось загрузить историю поставок.</span>
          <YButton size="small" type="ghost" @click="reloadHistory"
            >Повторить</YButton
          >
        </div>
        <p v-else-if="!suppliers.length">
          Для выбранных материалов нет фактических поставок.
        </p>

        <YTable class="purchase-request__table">
          <template #head>
            <YHeadTableRow>
              <YTableTh>Материал</YTableTh>
              <YTableTh
                v-for="supplier in visibleSuppliers"
                :key="supplier.companyId"
              >
                {{ supplier.companyName }}
              </YTableTh>
              <YTableTh>Действия</YTableTh>
            </YHeadTableRow>
          </template>
          <template #body>
            <YTableRow v-for="material in visibleMaterials" :key="material.id">
              <YTableTd>
                {{ material.name }}{{ material.ban ? ' (архив)' : '' }}
              </YTableTd>
              <YTableTd
                v-for="supplier in visibleSuppliers"
                :key="supplier.companyId"
              >
                <template
                  v-if="
                    historyByMaterial.get(material.id)?.get(supplier.companyId)
                  "
                >
                  <span
                    :class="{
                      'purchase-request__best': bestCompanies
                        .get(material.id)
                        ?.has(supplier.companyId)
                    }"
                  >
                    {{
                      formatPrice(
                        historyByMaterial
                          .get(material.id)
                          ?.get(supplier.companyId)
                      )
                    }}
                  </span>
                  <small
                    >Приход
                    {{
                      historyByMaterial
                        .get(material.id)
                        ?.get(supplier.companyId)?.lastDeliveryDate
                    }}</small
                  >
                </template>
                <span v-else>—</span>
              </YTableTd>
              <YTableTd>
                <YButton
                  size="small"
                  type="ghost"
                  :aria-label="`Убрать ${material.name}`"
                  :disabled="busy"
                  @click="removeMaterial(material.id)"
                >
                  Убрать
                </YButton>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </template>
      <p v-else>Добавьте материалы из каталога.</p>
      <p v-if="saved && !isSaved" role="status">
        Есть несохранённые изменения.
      </p>
    </div>

    <p v-if="error" class="purchase-request__error" role="alert">{{ error }}</p>

    <div
      v-if="draft"
      class="purchase-request__actions purchase-request__footer"
    >
      <YButton size="small" :disabled="busy || !canSave" @click="saveRequest">
        {{ isSaved ? 'Сохранено' : 'Сохранить заявку' }}
      </YButton>
      <YButton
        data-tour-id="MaterialPurchaseRequests-Export"
        size="small"
        type="ghost"
        :disabled="
          busy || historyLoading || historyError || !visibleMaterials.length
        "
        @click="download"
      >
        Скачать Excel
      </YButton>
      <YButton
        size="small"
        :disabled="!canCreateDelivery"
        @click="createDelivery"
      >
        Создать поставку
      </YButton>
    </div>

    <ModalAddProviderOrderSupply
      :open="deliveryOpen"
      :purchase-seed="purchaseSeed"
      :switches-type="deliveryTypes"
      @unmount-close="deliveryOpen = false"
      @unmount-create="handleDeliveryCreated"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import {
  EnumEntityDeliveryItem,
  type ModelDeliveries
} from '@pksep/zod-shared';
import useCompany from '@/api/company';
import type {
  IMaterialPurchaseDeliverySeed,
  IMaterialPurchaseHistory,
  IMaterialPurchaseRequest,
  IMaterialPurchaseRequestDraft,
  IMaterialPurchaseRequestSummary,
  TMaterialPurchaseItem
} from '@/api/interface/material-purchase-request.interface';
import {
  compareMaterialPurchaseHistory,
  getMaterialPurchaseRequest,
  listMaterialPurchaseRequests,
  saveMaterialPurchaseRequest
} from '@/api/material-purchase-requests';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import type { TRecourceEntity } from '@/components/Recources/interface/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import { useTour } from '@/extensions/use-tour';
import { $tt } from '@/utils/translate';
import { exportMaterialPurchaseRequest } from './extensions/export-material-purchase-request';
import { materialPurchaseRequestsTour } from './material-purchase-requests.tour';

const { startThisTour } = useTour(
  'material-purchase-requests-tour',
  materialPurchaseRequestsTour
);

const deliveryOpen = ref(false);
const purchaseSeed = shallowRef<IMaterialPurchaseDeliverySeed | null>(null);
const createdOrder = ref('');
const deliveryTypes = computed<EnumEntityDeliveryItem[] | undefined>(() =>
  purchaseSeed.value
    ? undefined
    : [
        EnumEntityDeliveryItem.equipment,
        EnumEntityDeliveryItem.instrument,
        EnumEntityDeliveryItem.inventary
      ]
);

const requests = ref<IMaterialPurchaseRequestSummary[]>([]);
const hasMore = ref(false);
const draft = ref<IMaterialPurchaseRequestDraft | null>(null);
const saved = ref<IMaterialPurchaseRequest | null>(null);
const materials = ref(new Map<number, TMaterialPurchaseItem>());
const selectedMaterial = ref<TMaterialPurchaseItem | null>(null);
const history = ref<IMaterialPurchaseHistory[]>([]);
const companyId = ref(0);
const busy = ref(false);
const historyLoading = ref(false);
const historyError = ref(false);
const showCatalog = ref(false);
const error = ref('');
const historyRevision = ref(0);
const priceFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB'
});

const materialIds = computed(() => draft.value?.materialIds.join(',') ?? '');
const isSaved = computed(
  () =>
    !!saved.value &&
    draft.value?.name.trim() === saved.value.name &&
    materialIds.value === saved.value.materialIds.join(',')
);
const canSave = computed(
  () => !!draft.value?.name.trim() && !!materialIds.value && !isSaved.value
);
const historyByMaterial = computed(() => {
  const result = new Map<number, Map<number, IMaterialPurchaseHistory>>();

  for (const offer of history.value) {
    const offers =
      result.get(offer.materialId) ??
      new Map<number, IMaterialPurchaseHistory>();
    offers.set(offer.companyId, offer);
    result.set(offer.materialId, offers);
  }

  return result;
});
const suppliers = computed(() =>
  [...new Map(history.value.map(item => [item.companyId, item])).values()].sort(
    (left, right) => left.companyName.localeCompare(right.companyName, 'ru')
  )
);
const visibleSuppliers = computed(() =>
  suppliers.value.filter(
    item => !companyId.value || item.companyId === companyId.value
  )
);
const visibleMaterials = computed(() =>
  (draft.value?.materialIds ?? []).flatMap(id => {
    const material = materials.value.get(id) ?? {
      id,
      name: `Материал №${id}`,
      ban: true,
      units_measurement: []
    };

    return !companyId.value ||
      historyByMaterial.value.get(id)?.has(companyId.value)
      ? [material]
      : [];
  })
);
const availableMaterials = computed(() =>
  visibleMaterials.value.filter(item => !item.ban)
);
const canCreateDelivery = computed(
  () =>
    isSaved.value &&
    !busy.value &&
    !historyLoading.value &&
    !historyError.value &&
    availableMaterials.value.length > 0 &&
    !visibleSuppliers.value.some(
      item => companyId.value === item.companyId && item.companyArchived
    )
);
const bestCompanies = computed(() => {
  const result = new Map<number, Set<number>>();

  for (const [materialId, offers] of historyByMaterial.value) {
    const offerCounts = new Map<number, number>();
    const prices = new Map<number, number>();
    const best = new Set<number>();

    // Минимум считается только среди активных поставщиков с одинаковой ЕИ.
    for (const { unitId, unitPrice, companyArchived } of offers.values()) {
      if (unitId === null || unitPrice === null || companyArchived) continue;

      offerCounts.set(unitId, (offerCounts.get(unitId) ?? 0) + 1);
      prices.set(unitId, Math.min(prices.get(unitId) ?? unitPrice, unitPrice));
    }

    for (const {
      companyId,
      unitId,
      unitPrice,
      companyArchived
    } of offers.values()) {
      if (
        unitId !== null &&
        !companyArchived &&
        (offerCounts.get(unitId) ?? 0) > 1 &&
        prices.get(unitId) === unitPrice
      ) {
        best.add(companyId);
      }
    }

    result.set(materialId, best);
  }

  return result;
});

/** Показывает цену последнего прихода вместе с единицей измерения. */
function formatPrice(offer?: IMaterialPurchaseHistory): string {
  if (!offer || offer.unitPrice === null) return 'Цена не указана';

  return `${priceFormat.format(offer.unitPrice)}${offer.unitName ? ` / ${offer.unitName}` : ''}`;
}

/** Возвращает список заявок и догружает его по идентификатору. */
async function loadList(next = false): Promise<void> {
  draft.value = null;
  saved.value = null;
  busy.value = true;
  error.value = '';

  try {
    const items = await listMaterialPurchaseRequests(
      next ? requests.value.at(-1)?.id : undefined
    );
    requests.value = next ? [...requests.value, ...items] : items;
    hasMore.value = items.length === 30;
  } catch {
    error.value = 'Не удалось загрузить заявки.';
  } finally {
    busy.value = false;
  }
}

/** Открывает редактор с пустым составом. */
function newRequest(): void {
  saved.value = null;
  draft.value = { name: '', materialIds: [] };
  error.value = '';
  companyId.value = 0;
  showCatalog.value = true;
  selectedMaterial.value = null;
}

/** Восстанавливает состав и название сохранённой заявки. */
async function openRequest(id: number): Promise<void> {
  busy.value = true;
  error.value = '';

  try {
    const request = await getMaterialPurchaseRequest(id);
    saved.value = request;
    draft.value = { name: request.name, materialIds: [...request.materialIds] };
    showCatalog.value = false;
    companyId.value = 0;
    selectedMaterial.value = null;
  } catch {
    error.value = 'Не удалось открыть заявку.';
  } finally {
    busy.value = false;
  }
}

/** Принимает материал из общего каталога ресурсов. */
function selectMaterial(item: TRecourceEntity | null): void {
  selectedMaterial.value = item && 'units_measurement' in item ? item : null;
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
  if (!draft.value.name.trim()) draft.value.name = item.name.slice(0, 160);

  companyId.value = 0;
  selectedMaterial.value = null;
}

/** Убирает материал из редактируемого состава. */
function removeMaterial(id: number): void {
  if (!draft.value) return;

  draft.value.materialIds = draft.value.materialIds.filter(item => item !== id);
}

/** Повторяет загрузку истории для текущего набора. */
function reloadHistory(): void {
  historyRevision.value += 1;
}

/** Сохраняет состав и обновляет состояние действий редактора. */
async function saveRequest(): Promise<void> {
  if (!draft.value || busy.value || !canSave.value) return;

  const editor = draft.value;
  busy.value = true;
  error.value = '';

  try {
    const request = await saveMaterialPurchaseRequest(editor, saved.value?.id);
    if (draft.value !== editor) return;

    saved.value = request;
    editor.name = request.name;
  } catch {
    error.value = 'Не удалось сохранить заявку.';
  } finally {
    busy.value = false;
  }
}

/** Формирует файл из текущих строк и выбранных поставщиков. */
async function download(): Promise<void> {
  if (!draft.value || busy.value) return;

  busy.value = true;
  error.value = '';

  try {
    await exportMaterialPurchaseRequest(
      draft.value.name,
      visibleMaterials.value,
      visibleSuppliers.value,
      historyByMaterial.value
    );
  } catch {
    error.value = 'Не удалось выгрузить Excel.';
  } finally {
    busy.value = false;
  }
}

/** Передаёт состав и выбранного поставщика в штатную форму заказа. */
async function createDelivery(): Promise<void> {
  if (!saved.value || !canCreateDelivery.value) return;

  busy.value = true;
  error.value = '';

  try {
    const company = companyId.value
      ? await useCompany().fetchOneCompany(companyId.value)
      : null;

    openDelivery({
      requestId: saved.value.id,
      materials: availableMaterials.value,
      company
    });
  } catch {
    error.value = 'Не удалось открыть форму поставки.';
  } finally {
    busy.value = false;
  }
}

/** Открывает штатную форму поставки поверх страницы заявок. */
function openDelivery(seed: IMaterialPurchaseDeliverySeed | null): void {
  purchaseSeed.value = seed;
  deliveryOpen.value = true;
}

/** После сохранения даёт перейти к новому заказу, сохраняя открытую заявку. */
function handleDeliveryCreated(delivery: ModelDeliveries): void {
  createdOrder.value = delivery.number_order;
}

watch(
  [materialIds, historyRevision],
  async ([ids], _, onCleanup): Promise<void> => {
    history.value = [];
    historyError.value = false;
    historyLoading.value = !!ids;
    if (!ids) return;

    // Поздний ответ от старого набора материалов не должен заменить новый.
    let active = true;
    onCleanup(() => {
      active = false;
    });

    try {
      const result = await compareMaterialPurchaseHistory(
        ids.split(',').map(Number)
      );
      if (!active) return;

      for (const material of result.materials)
        materials.value.set(material.id, material);
      history.value = result.history;
      if (!suppliers.value.some(item => item.companyId === companyId.value))
        companyId.value = 0;
    } catch {
      if (active) historyError.value = true;
    } finally {
      if (active) historyLoading.value = false;
    }
  }
);

onMounted(() => {
  void loadList();
});
</script>

<style scoped>
.material-purchase-requests {
  max-width: 1240px;
  min-width: 0;
}

.purchase-request {
  display: grid;
  gap: 16px;
}

.purchase-request__footer {
  margin-top: 16px;
}

.purchase-request__actions,
.purchase-request__list li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.purchase-request__list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.purchase-request__list li,
.purchase-request__table tr {
  border-bottom: 1px solid var(--border-table);
}

.purchase-request__field {
  display: grid;
  gap: 6px;
  justify-items: start;
}

.purchase-request__table small {
  display: block;
  margin-top: 4px;
}

.purchase-request__best {
  background: #d6f4df;
  color: #15552b;
  border-radius: 4px;
  padding: 2px 6px;
  font-weight: 600;
}

.purchase-request__error {
  margin: 12px 0;
}
</style>
