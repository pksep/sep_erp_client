<template>
  <BasePage
    class="material-purchase-requests"
    data-testid="MaterialPurchaseRequests"
    data-tour-id="MaterialPurchaseRequests-Main"
    :on-unmount-support="startThisTour"
  >
    <template #title>{{ $tt('sclad.materialPurchaseRequests') }}</template>

    <div class="material-purchase-requests__main">
      <div class="material-purchase-requests__filters">
        <YTooltip hint="Дата создания" position="top-center">
          <YCalendar
            class="material-purchase-requests__calendar"
            data-tour-id="MaterialPurchaseRequests-CreationDate"
            is-range
            :range="range"
            @change="changeRange"
          />
        </YTooltip>
        <YButton
          class="material-purchase-requests__reset"
          data-testid="MaterialPurchaseRequests-Reset"
          data-tour-id="MaterialPurchaseRequests-Reset"
          size="small"
          pill
          :disabled="!range.start && !range.end && !searchInput"
          @click="resetFilters"
        >
          Сбросить
        </YButton>
        <div
          class="material-purchase-requests__archive-filter"
          data-tour-id="MaterialPurchaseRequests-ArchiveFilter"
        >
          <YCheckbox
            aria-label="Показать архив"
            data-testid="MaterialPurchaseRequests-ArchiveFilter"
            size="small"
            :disabled="archivePending || archiveConfirmOpen"
            :model-value="archived"
            @update:model-value="showArchivedRequests"
          />
          <span>Показать архив</span>
        </div>
      </div>

      <p v-if="createdOrders.length" role="status">
        {{ createdOrders.length === 1 ? 'Создан заказ' : 'Созданы заказы' }}
        <RouterLink
          v-for="order in createdOrders"
          :key="order"
          class="material-purchase-requests__created-order"
          :to="{
            name: 'ordersuppliers',
            query: { type: '2', q: order }
          }"
        >
          №{{ order }}
        </RouterLink>
      </p>

      <p v-if="archiveError" role="alert">{{ archiveError }}</p>

      <div class="material-purchase-requests__table-wrapper">
        <YTable
          class="material-purchase-requests__table"
          data-tour-id="MaterialPurchaseRequests-List"
          is-show-vertical-scroll
          :is-error="listError"
          @error-handler="loadList()"
        >
          <template #head>
            <YHeadTableRow>
              <YTableTh
                v-if="showSelection"
                aria-label="Выбор заявок"
                class="material-purchase-requests__th material-purchase-requests__th_select"
                data-tour-id="MaterialPurchaseRequests-Selection"
              />
              <YTableTh
                class="material-purchase-requests__th material-purchase-requests__th_number"
                data-tour-id="MaterialPurchaseRequests-Number"
              >
                № заявки
              </YTableTh>
              <YTableTh
                class="material-purchase-requests__th"
                data-tour-id="MaterialPurchaseRequests-Name"
              >
                Наименование
              </YTableTh>
              <YTableTh
                class="material-purchase-requests__th material-purchase-requests__th_creator"
                data-tour-id="MaterialPurchaseRequests-Creator"
              >
                Создатель заявки
              </YTableTh>
              <YTableTh
                class="material-purchase-requests__th material-purchase-requests__th_date"
                data-tour-id="MaterialPurchaseRequests-CreatedAt"
              >
                Дата создания
              </YTableTh>
              <YTableTh
                class="material-purchase-requests__th material-purchase-requests__th_date"
                data-tour-id="MaterialPurchaseRequests-UpdatedAt"
              >
                Дата изменения
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #search>
            <YSearch
              v-model="searchInput"
              class="material-purchase-requests__search"
              data-tour-id="MaterialPurchaseRequests-Search"
              placeholder="Поиск по названию и номеру заявки"
              show-history
              @choosed="applySearch"
              @enter="applySearch"
              @update:model-value="handleSearchInput"
            />
          </template>

          <template #body>
            <template v-if="loading && !requests.length">
              <YTableRow v-for="row in 8" :key="row">
                <YTableTd
                  v-for="column in columnCount"
                  :key="column"
                  class="material-purchase-requests__td"
                >
                  <YSkeleton class="material-purchase-requests__skeleton" />
                </YTableTd>
              </YTableRow>
            </template>
            <YTableRow v-else-if="!requests.length && !listError">
              <YTableTd
                class="material-purchase-requests__empty"
                :colspan="columnCount"
              >
                {{
                  query || range.start || range.end
                    ? 'Заявки по заданным условиям не найдены.'
                    : archived
                      ? 'Архивных заявок пока нет.'
                      : 'Сохранённых заявок пока нет.'
                }}
              </YTableTd>
            </YTableRow>
            <YTableRow
              v-for="request in requests"
              :key="request.id"
              class="material-purchase-requests__row"
              @click="openEditor(request.id)"
            >
              <YTableTd
                v-if="showSelection"
                class="material-purchase-requests__td"
                @click.stop
              >
                <div class="material-purchase-requests__cell-action">
                  <YCheckbox
                    size="small"
                    :aria-label="`Выбрать заявку №${request.id}`"
                    :disabled="archivePending"
                    :model-value="selectedIds.includes(request.id)"
                    @update:model-value="
                      toggleSelection(request.id, Boolean($event))
                    "
                  />
                </div>
              </YTableTd>
              <YTableTd class="material-purchase-requests__td center">{{
                request.id
              }}</YTableTd>
              <YTableTd
                class="material-purchase-requests__td material-purchase-requests__td_name"
              >
                <YButton
                  class="material-purchase-requests__link link"
                  size="small"
                  type="link"
                  @click.stop="openEditor(request.id)"
                >
                  {{ request.name }}
                </YButton>
              </YTableTd>
              <YTableTd class="material-purchase-requests__td">
                {{ creatorName }}
              </YTableTd>
              <YTableTd class="material-purchase-requests__td center">{{
                getLocalDate(request.createdAt, '—')
              }}</YTableTd>
              <YTableTd class="material-purchase-requests__td center">{{
                getLocalDate(request.updatedAt, '—')
              }}</YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>

      <div class="material-purchase-requests__actions">
        <YButton
          v-if="hasMore"
          data-tour-id="MaterialPurchaseRequests-LoadMore"
          size="small"
          type="ghost"
          :disabled="loading"
          @click="loadList(true)"
        >
          Показать ещё
        </YButton>
        <YButton
          v-if="!archived"
          class="material-purchase-requests__create"
          data-testid="MaterialPurchaseRequests-Create"
          data-tour-id="MaterialPurchaseRequests-Create"
          size="small"
          @click="openEditor(null)"
        >
          <template #left-icon
            ><YIcon height="16" name="plus16" width="16"
          /></template>
          Создать заявку
        </YButton>
        <YButton
          v-if="!archived"
          class="material-purchase-requests__create-order"
          data-testid="MaterialPurchaseRequests-CreateOrder"
          data-tour-id="MaterialPurchaseRequests-CreateOrder"
          size="small"
          :disabled="!selectedIds.length || archivePending"
          @click="openDelivery"
        >
          Сформировать заказ поставщика
        </YButton>
        <YButton
          v-if="!archived"
          class="material-purchase-requests__archive"
          data-testid="MaterialPurchaseRequests-Archive"
          data-tour-id="MaterialPurchaseRequests-Archive"
          size="small"
          :disabled="!canMoveSelection || archivePending"
          @click="openArchiveConfirmation"
        >
          <template #left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
        <YButton
          v-else
          data-testid="MaterialPurchaseRequests-Restore"
          data-tour-id="MaterialPurchaseRequests-Restore"
          size="small"
          :disabled="!canMoveSelection || archivePending"
          @click="openArchiveConfirmation"
        >
          <template #left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Восстановить
        </YButton>
      </div>
    </div>

    <ModalConfirm
      data-testid="MaterialPurchaseRequests-ArchiveConfirm"
      position="right"
      width="min(492px, 100vw)"
      :open="archiveConfirmOpen"
      @unmount-close="archiveConfirmOpen = false"
      @unmount-confirm="changeArchive"
    >
      <template #title>{{
        archived ? 'Восстановить заявки' : 'Архив'
      }}</template>
      {{
        archived
          ? 'Восстановить выбранные заявки из архива?'
          : 'Переместить выбранные заявки в архив?'
      }}
    </ModalConfirm>

    <ModalMaterialPurchaseRequest
      :open="editorOpen"
      :request-id="requestId"
      :session-id="editorSession"
      @close="editorOpen = false"
      @saved="loadList()"
    />

    <ModalAddProviderOrderSupply
      :open="deliveryOpen"
      :purchase-request-ids="orderRequestIds"
      :switches-type="materialTypes"
      @unmount-archive-purchase-request="handleRequestArchived"
      @unmount-close="deliveryOpen = false"
      @unmount-create="handleDeliveryCreated"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { IRangeForDatePicker } from '@pksep/yui';
import {
  EnumEntityDeliveryItem,
  type ModelDeliveries
} from '@pksep/zod-shared';
import {
  listMaterialPurchaseRequests,
  setMaterialPurchaseRequestArchived
} from '@/api/material-purchase-requests';
import type { IMaterialPurchaseRequestSummary } from '@/api/interface/material-purchase-request.interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalMaterialPurchaseRequest from '@/components/Sclad/MaterialPurchaseRequests/ModalMaterialPurchaseRequest.vue';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import { useTour } from '@/extensions/use-tour';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { $tt } from '@/utils/translate';
import { materialPurchaseRequestsTour } from './material-purchase-requests.tour';

const { startThisTour } = useTour(
  'material-purchase-requests-tour',
  materialPurchaseRequestsTour
);
const requests = ref<IMaterialPurchaseRequestSummary[]>([]);
const searchInput = ref('');
const query = ref('');
const range = ref<IRangeForDatePicker>({ start: null, end: null });
const loading = ref(false);
const listError = ref(false);
const hasMore = ref(false);
const archived = ref(false);
const archivePending = ref(false);
const archiveError = ref('');
const archiveConfirmOpen = ref(false);
const permissions = usePermissionsStore();
const authStore = useAuthStore();
// Список заявок ограничен владельцем текущей сессии.
const creatorName = computed(() => authStore.getAuth?.login || '—');
const canArchive = computed(() =>
  permissions.canRequirement(WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.archive)
);
const showSelection = computed(() => !archived.value || canArchive.value);
const columnCount = computed(() => 5 + Number(showSelection.value));
let listRevision = 0;

const editorSession = ref(0);
const editorOpen = ref(false);
const requestId = ref<number | null>(null);
const deliveryOpen = ref(false);
const selectedIds = ref<number[]>([]);
const canMoveSelection = computed(
  () => canArchive.value && selectedIds.value.length > 0
);
const orderRequestIds = ref<number[]>([]);
const createdOrders = ref<string[]>([]);
const materialTypes = [EnumEntityDeliveryItem.material];

/** Преобразует выбранный день в начало суток с учётом часового пояса. */
function toDateBoundary(date: Date | null, days: number): string | undefined {
  if (!date) return undefined;

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days
  ).toISOString();
}

/** Загружает заявки с учётом фильтров и игнорирует устаревшие ответы. */
async function loadList(next = false): Promise<void> {
  if (next && (loading.value || !hasMore.value)) return;

  const revision = ++listRevision;
  loading.value = true;
  listError.value = false;

  if (!next) {
    requests.value = [];
    hasMore.value = false;
  }

  try {
    const items = await listMaterialPurchaseRequests(
      next ? requests.value.at(-1)?.id : undefined,
      {
        q: query.value,
        from: toDateBoundary(range.value.start, 0),
        until: toDateBoundary(range.value.end, 1),
        archived: archived.value
      }
    );

    if (revision !== listRevision) return;

    requests.value = next ? [...requests.value, ...items] : items;
    hasMore.value = items.length === 30;
  } catch {
    if (revision === listRevision) listError.value = true;
  } finally {
    if (revision === listRevision) loading.value = false;
  }
}

/** Запрашивает подтверждение переноса выбранных заявок. */
function openArchiveConfirmation(): void {
  if (!canMoveSelection.value || archivePending.value) return;

  archiveConfirmOpen.value = true;
}

/** Открывает список архивных или активных заявок. */
function showArchivedRequests(value: boolean): void {
  if (
    value === archived.value ||
    archivePending.value ||
    archiveConfirmOpen.value
  )
    return;

  archived.value = value;
  selectedIds.value = [];
  archiveError.value = '';
  void loadList();
}

/** Переносит выбранные заявки и оставляет в выборе строки с ошибками. */
async function changeArchive(): Promise<void> {
  if (!canArchive.value || archivePending.value || !selectedIds.value.length)
    return;

  const ids = [...selectedIds.value];
  const archive = !archived.value;
  archivePending.value = true;
  archiveError.value = '';

  try {
    const results = await Promise.allSettled(
      ids.map(id => setMaterialPurchaseRequestArchived(id, archive))
    );
    const completed = new Set(
      ids.filter((_, index) => results[index].status === 'fulfilled')
    );
    selectedIds.value = selectedIds.value.filter(id => !completed.has(id));

    const failed = ids.filter(id => !completed.has(id));
    if (failed.length) {
      const requestNumbers = failed.map(id => `№${id}`).join(', ');
      archiveError.value = archive
        ? `Не удалось отправить в архив заявки ${requestNumbers}.`
        : `Не удалось восстановить заявки ${requestNumbers}.`;
    }

    await loadList();
  } finally {
    archivePending.value = false;
  }
}

/** Применяет поиск по Enter или при выборе значения из истории. */
function applySearch(value: string): void {
  searchInput.value = value;
  const nextQuery = value.trim().slice(0, 160);
  if (query.value === nextQuery) return;

  query.value = nextQuery;
  selectedIds.value = [];
  void loadList();
}

/** Сразу сбрасывает применённый поиск, когда строка очищена. */
function handleSearchInput(value: string): void {
  if (!value) applySearch('');
}

/** Обновляет список по дате создания заявки. */
function changeRange(value: Date | IRangeForDatePicker | null): void {
  if (value instanceof Date) return;

  range.value = value ?? { start: null, end: null };
  selectedIds.value = [];
  void loadList();
}

/** Сбрасывает поиск и период одним запросом. */
function resetFilters(): void {
  searchInput.value = '';
  query.value = '';
  range.value = { start: null, end: null };
  archiveError.value = '';
  selectedIds.value = [];
  void loadList();
}

/** Начинает редактирование заявки, сохраняя экземпляр модального окна. */
function openEditor(id: number | null): void {
  if (editorOpen.value || deliveryOpen.value) return;

  requestId.value = id;
  editorSession.value += 1;
  editorOpen.value = true;
}

/** Обновляет выбор заявок для заказа. */
function toggleSelection(id: number, checked: boolean): void {
  selectedIds.value = checked
    ? [...new Set([...selectedIds.value, id])]
    : selectedIds.value.filter(selected => selected !== id);
}

/** Открывает заказ с заявками, выбранными в таблице. */
function openDelivery(): void {
  if (
    archived.value ||
    archivePending.value ||
    editorOpen.value ||
    deliveryOpen.value ||
    !selectedIds.value.length
  )
    return;

  orderRequestIds.value = [...selectedIds.value];
  createdOrders.value = [];
  deliveryOpen.value = true;
}

/** Показывает ссылку на каждый подтверждённый заказ. */
function handleDeliveryCreated(delivery: ModelDeliveries): void {
  selectedIds.value = [];
  createdOrders.value.push(delivery.number_order);
}

/** Обновляет список после архивации из окна прикрепления. */
function handleRequestArchived(id: number): void {
  toggleSelection(id, false);
  void loadList();
}

onMounted((): void => {
  void loadList();
});
</script>

<style scoped>
.material-purchase-requests__created-order {
  margin-inline-start: 6px;
}
.material-purchase-requests :deep(.base-page__title) {
  padding-bottom: 14px;
}

.material-purchase-requests__main,
.material-purchase-requests__table-wrapper {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.material-purchase-requests__main {
  gap: 15px;
  max-width: 1458px;
}

.material-purchase-requests__filters,
.material-purchase-requests__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.material-purchase-requests__reset {
  flex: none;
  min-width: 93px;
  height: 40px;
  border-radius: 5px;
}

.material-purchase-requests__archive-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.material-purchase-requests__actions {
  justify-content: flex-end;
}

.material-purchase-requests__actions :deep(.button-yui-kit) {
  min-height: 40px;
}

.material-purchase-requests__create {
  min-width: 159px;
}

.material-purchase-requests__create-order {
  min-width: 257px;
}

.material-purchase-requests__archive {
  min-width: 94px;
}

.material-purchase-requests__table-wrapper {
  padding: 9px 9px 10px;
  border: 0.5px solid var(--border-table);
  border-radius: 10px;
  background-color: var(--surface-overlay);
}

.material-purchase-requests__table-wrapper:has(
    .scroll-wrapper__track_vertical
  ) {
  padding-right: 0;
}

.material-purchase-requests__table {
  height: max(240px, calc(100dvh - 320px));
}

.material-purchase-requests__table :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}

.material-purchase-requests__table :deep(table) {
  min-width: 760px;
}

:deep(.material-purchase-requests__calendar button button) {
  padding: 0;
  min-height: auto;
}

.material-purchase-requests__search {
  max-width: 470px;
  height: 40px;
}

th.material-purchase-requests__th {
  --th-horizontal-padding: 2px;
  height: 66px;
}

.material-purchase-requests__th_number {
  width: 140px;
}

.material-purchase-requests__th_select {
  width: 45px;
}

.material-purchase-requests__cell-action {
  display: flex;
  align-items: center;
  justify-content: center;
}

.material-purchase-requests__th_date {
  width: 13.93%;
}

.material-purchase-requests__th_creator {
  width: 15.32%;
}

.material-purchase-requests__td,
.material-purchase-requests__empty {
  height: 46px;
}

.material-purchase-requests__td {
  --td-horizontal-padding: 5px;

  hyphens: auto;
  overflow-wrap: anywhere;
}

.material-purchase-requests__empty {
  color: var(--text-secondary);
  text-align: center;
}

.material-purchase-requests__skeleton {
  min-height: 1lh;
}

.material-purchase-requests__row {
  cursor: pointer;
}

.material-purchase-requests__row:first-child > td {
  height: 60px;
}

.material-purchase-requests__td_name {
  --td-horizontal-padding: 19px;
}

.material-purchase-requests__link.link {
  height: auto;
  min-height: 0;
  padding: 0;
  color: var(--text-link);
  text-align: left;
  text-underline-offset: 3px;
  white-space: normal;
  overflow-wrap: anywhere;
}

@media (max-width: 768px) {
  .material-purchase-requests__archive-filter {
    margin-left: 0;
  }

  .material-purchase-requests__create-order {
    min-width: 0;
    white-space: normal;
  }
}
</style>
