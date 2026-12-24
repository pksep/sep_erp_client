<template>
  <ModalRight
    class="purchase-request-picker"
    data-testid="SupplierOrder-PurchaseRequestPicker"
    position="right"
    width="min(800px, 100vw)"
    :data-tour-id="props.open ? 'PurchaseRequestPicker-Main' : undefined"
    :display-close-btn="!isLocked"
    :no-close="isLocked"
    :on-unmount-support="startThisTour"
    :open="props.open"
    @unmount-close="emit('cancel')"
  >
    <template #title>Прикрепить заявку</template>

    <YTable
      class="purchase-request-picker__table"
      data-tour-id="PurchaseRequestPicker-Table"
      :aria-busy="loading"
      :is-error="error"
      @error-handler="load()"
    >
      <template #head>
        <YHeadTableRow>
          <YTableTh
            aria-label="Выбор заявок"
            class="purchase-request-picker__th purchase-request-picker__th_selection"
            data-tour-id="PurchaseRequestPicker-Selection"
          />
          <YTableTh
            class="purchase-request-picker__th purchase-request-picker__th_number"
            data-tour-id="PurchaseRequestPicker-Number"
          >
            № заявки
          </YTableTh>
          <YTableTh
            class="purchase-request-picker__th"
            data-tour-id="PurchaseRequestPicker-Name"
          >
            Наименование
          </YTableTh>
          <YTableTh
            class="purchase-request-picker__th purchase-request-picker__th_creator"
            data-tour-id="PurchaseRequestPicker-Creator"
          >
            Создатель заявки
          </YTableTh>
          <YTableTh
            aria-label="Действия с заявками"
            class="purchase-request-picker__th purchase-request-picker__th_archive"
            data-tour-id="PurchaseRequestPicker-Archive"
          />
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="search"
          class="purchase-request-picker__search"
          data-tour-id="PurchaseRequestPicker-Search"
          height="40px"
          placeholder="Поиск по наименованию"
          show-history
          @choosed="searchRequests"
          @enter="searchRequests"
          @update:model-value="clearSearch"
        />
      </template>

      <template #body>
        <template v-if="loading && !items.length">
          <YTableRow v-for="row in 2" :key="row">
            <YTableTd
              v-for="column in 5"
              :key="column"
              class="purchase-request-picker__td"
            >
              <YSkeleton class="purchase-request-picker__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>
        <YTableRow v-else-if="!items.length && !error">
          <YTableTd class="purchase-request-picker__td center" :colspan="5">
            {{
              query
                ? 'Заявки по заданному условию не найдены.'
                : 'Сохранённых заявок пока нет.'
            }}
          </YTableTd>
        </YTableRow>
        <YTableRow v-for="request in items" :key="request.id">
          <YTableTd class="purchase-request-picker__td center">
            <div class="purchase-request-picker__cell-action">
              <YCheckbox
                size="small"
                :aria-label="`Выбрать заявку №${request.id}`"
                :disabled="isLocked || props.attachedIds.includes(request.id)"
                :model-value="
                  props.attachedIds.includes(request.id) ||
                  selected.has(request.id)
                "
                @update:model-value="toggle(request.id, Boolean($event))"
              />
            </div>
          </YTableTd>
          <YTableTd class="purchase-request-picker__td center">
            {{ request.id }}
          </YTableTd>
          <YTableTd class="purchase-request-picker__td">
            <YButton
              class="purchase-request-picker__link link"
              size="small"
              type="link"
              :disabled="isLocked"
              @click="openRequest(request.id)"
            >
              {{ request.name }}
            </YButton>
          </YTableTd>
          <YTableTd class="purchase-request-picker__td">
            {{ creatorName }}
          </YTableTd>
          <YTableTd class="purchase-request-picker__td">
            <div class="purchase-request-picker__cell-action">
              <YTooltip hint="В архив" position="top-center">
                <YButton
                  class="purchase-request-picker__archive"
                  size="small"
                  type="ghost"
                  :aria-label="`Отправить заявку №${request.id} в архив`"
                  :disabled="
                    isLocked ||
                    !canArchive ||
                    props.attachedIds.includes(request.id)
                  "
                  @click="archiveCandidate = request"
                >
                  <YIcon
                    class="purchase-request-picker__trash"
                    height="20"
                    name="trash-small"
                    width="20"
                  />
                </YButton>
              </YTooltip>
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <YButton
      v-if="hasMore && !error"
      class="purchase-request-picker__more"
      data-tour-id="PurchaseRequestPicker-LoadMore"
      size="small"
      type="ghost"
      :disabled="loading || isLocked"
      @click="load(true)"
    >
      Показать ещё
    </YButton>

    <p
      v-if="props.attachmentError || archiveError"
      class="purchase-request-picker__error"
      role="alert"
    >
      {{ props.attachmentError || archiveError }}
    </p>

    <template #bottom>
      <div class="purchase-request-picker__actions">
        <YButton
          class="purchase-request-picker__close"
          data-tour-id="PurchaseRequestPicker-Close"
          type="outline"
          :disabled="isLocked"
          @click="emit('cancel')"
        >
          Закрыть
        </YButton>
        <YButton
          class="purchase-request-picker__attach"
          data-tour-id="PurchaseRequestPicker-Attach"
          :disabled="!selected.size || isLocked"
          @click="emit('attach', [...selected])"
        >
          {{ props.busy ? 'Прикрепление…' : 'Прикрепить заявку' }}
        </YButton>
      </div>
    </template>
  </ModalRight>

  <ModalMaterialPurchaseRequest
    :open="requestId !== null"
    :request-id="requestId"
    :session-id="requestSession"
    @close="requestId = null"
    @saved="load()"
  />

  <ModalConfirm
    data-testid="PurchaseRequestPicker-ArchiveConfirm"
    position="right"
    width="min(492px, 100vw)"
    :open="archiveCandidate !== null"
    @unmount-close="archiveCandidate = null"
    @unmount-confirm="archiveRequest"
  >
    <template #title>Архив</template>
    Переместить заявку №{{ archiveCandidate?.id }} в архив?
  </ModalConfirm>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { IMaterialPurchaseRequestSummary } from '@/api/interface/material-purchase-request.interface';
import {
  listMaterialPurchaseRequests,
  setMaterialPurchaseRequestArchived
} from '@/api/material-purchase-requests';
import { useTour } from '@/extensions/use-tour';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import ModalMaterialPurchaseRequest from './ModalMaterialPurchaseRequest.vue';
import type {
  IPurchaseRequestPickerEmit,
  IPurchaseRequestPickerProps
} from './interfaces/picker';
import { materialPurchaseRequestPickerTour } from './material-purchase-request-picker.tour';

const props = defineProps<IPurchaseRequestPickerProps>();
const emit = defineEmits<IPurchaseRequestPickerEmit>();
const { startThisTour } = useTour(
  'material-purchase-request-picker',
  materialPurchaseRequestPickerTour
);

const authStore = useAuthStore();
const permissions = usePermissionsStore();
// API возвращает заявки только владельца текущей сессии.
const creatorName = computed(() => authStore.getAuth?.login || '—');
const canArchive = computed(() =>
  permissions.canRequirement(WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.archive)
);

const items = ref<IMaterialPurchaseRequestSummary[]>([]);
const selected = ref(new Set<number>());
const search = ref('');
const query = ref('');
const hasMore = ref(false);
const loading = ref(false);
const error = ref(false);
const archiveCandidate = ref<IMaterialPurchaseRequestSummary | null>(null);
const archivePending = ref(false);
const archiveError = ref('');
const isLocked = computed(() => props.busy || archivePending.value);
const requestId = ref<number | null>(null);
const requestSession = ref(0);
let revision = 0;

/** Загружает страницу личных заявок с учётом поиска. */
async function load(next = false): Promise<void> {
  if (!props.open || (next && (loading.value || !hasMore.value))) return;
  const current = ++revision;
  error.value = false;
  loading.value = true;

  try {
    const rows = await listMaterialPurchaseRequests(
      next ? items.value.at(-1)?.id : undefined,
      { q: query.value }
    );
    if (revision !== current) return;
    items.value = next ? [...items.value, ...rows] : rows;
    hasMore.value = rows.length === 30;
  } catch {
    if (revision === current) error.value = true;
  } finally {
    if (revision === current) loading.value = false;
  }
}

/** Применяет поиск, сохраняя уже выбранные заявки. */
function searchRequests(value: string): void {
  search.value = value;
  const nextQuery = value.trim().slice(0, 160);
  if (nextQuery === query.value) return;
  query.value = nextQuery;
  void load();
}

/** Возвращает полный список после очистки строки поиска. */
function clearSearch(value: string): void {
  if (!value) searchRequests('');
}

/** Отмечает доступную заявку для прикрепления. */
function toggle(id: number, checked: boolean): void {
  if (isLocked.value || props.attachedIds.includes(id)) return;
  if (checked) selected.value.add(id);
  else selected.value.delete(id);
}

/** Открывает карточку из списка с сохранением выбора. */
function openRequest(id: number): void {
  requestSession.value += 1;
  requestId.value = id;
}

/** Переносит заявку в архив после подтверждения. */
async function archiveRequest(): Promise<void> {
  const request = archiveCandidate.value;
  if (
    !request ||
    isLocked.value ||
    !canArchive.value ||
    props.attachedIds.includes(request.id)
  )
    return;

  archivePending.value = true;
  archiveError.value = '';
  try {
    await setMaterialPurchaseRequestArchived(request.id, true);
    selected.value.delete(request.id);
    items.value = items.value.filter(item => item.id !== request.id);
    emit('archived', request.id);
    await load();
  } catch {
    archiveError.value = `Не удалось отправить заявку №${request.id} в архив.`;
  } finally {
    archivePending.value = false;
  }
}

watch(
  () => props.open,
  open => {
    revision += 1;
    requestId.value = null;
    archiveCandidate.value = null;
    if (!open) return;
    selected.value.clear();
    items.value = [];
    search.value = '';
    query.value = '';
    hasMore.value = false;
    archiveError.value = '';
    void load();
  },
  { immediate: true }
);
</script>

<style scoped>
.purchase-request-picker.modal-yui-kit_right {
  grid-template-columns: minmax(0, 1fr);
  width: min(800px, 100%);
  max-width: 100%;
}

.purchase-request-picker :deep(.modal-yui-kit__modal-content) {
  width: 100%;
  max-width: 100%;
}

.purchase-request-picker :deep(.modal-right__header) {
  min-height: 24px;
}

.purchase-request-picker :deep(.modal-right__title h3) {
  font-weight: 700;
}

.purchase-request-picker :deep(.modal-right__button) {
  width: 24px;
  min-width: 24px;
  height: 24px;
  min-height: 24px;
  padding: 0;
}

.purchase-request-picker :deep(.modal-right__main_with-bottom) {
  min-width: 0;
  padding-bottom: 0;
}

.purchase-request-picker :deep(.modal-right__bottom) {
  padding: 14px;
}

.purchase-request-picker__table {
  min-height: 114px;
  max-height: max(160px, calc(100dvh - 185px));
}

.purchase-request-picker__table:has(:deep(.table__error-wrapper)) {
  min-height: 260px;
}

.purchase-request-picker__table :deep(table) {
  min-width: 460px;
}

.purchase-request-picker__table :deep(.purchase-request-picker__search) {
  max-width: calc(100% - 5px);
  margin-inline: auto;
}

th.purchase-request-picker__th {
  --th-horizontal-padding: 5px;

  height: 66px;
}

.purchase-request-picker__th_selection {
  width: 45px;
}

.purchase-request-picker__th_number {
  width: 100px;
}

.purchase-request-picker__th_creator {
  width: 24.36%;
}

.purchase-request-picker__th_archive {
  width: 50px;
}

.purchase-request-picker__td {
  --td-horizontal-padding: 5px;
  --td-vertical-padding: 4px;

  height: 44px;
  overflow-wrap: anywhere;
}

.purchase-request-picker__skeleton {
  min-height: 1lh;
}

.purchase-request-picker__cell-action,
.purchase-request-picker__actions {
  display: flex;
  align-items: center;
  justify-content: center;
}

.purchase-request-picker__link.link {
  height: auto;
  min-height: 0;
  padding: 0;
  color: var(--text-link);
  text-align: left;
  text-underline-offset: 3px;
  white-space: normal;
  overflow-wrap: anywhere;
}

.purchase-request-picker__archive.button-yui-kit {
  justify-content: center;
  width: 30px;
  min-width: 30px;
  height: 30px;
  min-height: 30px;
  padding: 0;
}

.purchase-request-picker__trash {
  flex-shrink: 0;
}

.purchase-request-picker__archive:enabled .purchase-request-picker__trash,
.purchase-request-picker__error {
  color: var(--status-error);
}

.purchase-request-picker__error {
  margin: 0;
}

.purchase-request-picker__more {
  align-self: flex-end;
}

.purchase-request-picker__actions {
  flex-wrap: wrap;
  gap: 20px;
}

.purchase-request-picker__actions :deep(button) {
  height: 50px;
  min-height: 50px;
  padding-block: 0;
}

.purchase-request-picker__close {
  min-width: 85px;
}

.purchase-request-picker__attach {
  min-width: 159px;
}

@media (max-width: 768px) {
  .purchase-request-picker.modal-yui-kit_right {
    --modal-right-vertical-padding: 15px;
    --modal-right-horizontal-padding: 15px;
  }
}
</style>
