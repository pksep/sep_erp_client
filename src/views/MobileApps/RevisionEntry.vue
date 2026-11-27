<template>
  <RevisionMaterialPrint
    v-if="isPrint && item"
    :material-name="item.name"
    :photo-url="item.mainPhoto ? getFileReadUrl(item.mainPhoto) : undefined"
    :value="operationUrl"
  />
  <RevisionObjectPicker
    v-else-if="!objectId"
    :initial-type="revisionType(route.params.entityType)"
  />
  <SectionBlock
    v-else
    class="revision-entry"
    :class="{ 'mobile-apps-actions-space': item && !loading }"
  >
    <span v-if="loading" role="status">Загрузка…</span>
    <template v-else-if="item">
      <div class="revision-entry__heading">
        <div class="revision-entry__name">
          <span class="revision-entry__label">Наименование:</span>
          <BaseTitle>{{ item.name }}</BaseTitle>
        </div>
        <div class="revision-entry__tools">
          <YTooltip
            v-if="entityType === RevisionEntityTypes.material"
            hint="Сформировать QR-код на материал"
            position="bottom-right"
          >
            <YButton
              aria-label="Сформировать QR-код на материал"
              size="small"
              type="ghost"
              @click="openPrint"
            >
              <YIcon name="qr-code" :height="18" :width="18" />
            </YButton>
          </YTooltip>
          <YButton
            aria-label="Изменить выбранный объект"
            size="small"
            title="Изменить"
            type="ghost"
            :disabled="saving"
            @click="changeObject"
          >
            <YIcon name="editing" :height="18" :width="18" />
          </YButton>
          <CatalogEditorButton
            compact
            :object-id="objectId"
            :object-type="entityType"
          />
        </div>
      </div>
      <img
        v-if="item.photo && !photoFailed"
        class="revision-entry__photo"
        :alt="item.name"
        :src="getFileReadUrl(item.photo)"
        @error="photoFailed = true"
      />
      <details v-if="visibleAliases.length" class="revision-entry__aliases">
        <summary class="revision-entry__aliases-toggle">
          <span class="revision-entry__label">Алиасы:</span>
          <span>{{ visibleAliases.length }} шт</span>
          <YIcon
            aria-hidden="true"
            class="revision-entry__aliases-arrow"
            name="chevron-right"
            :height="24"
            :width="24"
          />
        </summary>
        <ul class="revision-entry__aliases-list">
          <li v-for="alias in visibleAliases" :key="alias">{{ alias }}</li>
        </ul>
      </details>
      <div
        v-if="item.type || item.subtype"
        class="revision-entry__classification"
      >
        <div v-if="item.type" class="revision-entry__attribute">
          <span class="revision-entry__label">{{
            entityType === RevisionEntityTypes.material
              ? 'Тип:'
              : 'Обозначение:'
          }}</span>
          <span>{{ item.type }}</span>
        </div>
        <div v-if="item.subtype" class="revision-entry__attribute">
          <span class="revision-entry__label">Подтип:</span>
          <span>{{ item.subtype }}</span>
        </div>
      </div>
      <span
        >На складе <b>{{ item.quantity }} {{ unit }}</b></span
      >
      <span v-if="item.reserved"
        >Доступно для списания <b>{{ available }} {{ unit }}</b></span
      >
      <YSwitch
        class="revision-entry__switch"
        :default-value="revisionActions[action]"
        :disabled="saving"
        :items="directions"
        @change="setDirection"
      />
      <YInputNumber
        class="revision-entry__amount"
        data-testid="RevisionAmount"
        is-integer
        :disabled="saving || maximum === 0"
        :input-message="unit ? 'Количество, ' + unit : 'Количество'"
        :max="maximum"
        :min="0"
        :model-value="amount"
        @keyup.enter="submit"
        @update:model-value="value => (amount = Number(value))"
      />
      <footer class="mobile-apps-actions">
        <YButton
          class="mobile-apps-actions__secondary"
          size="small"
          type="outline"
          :disabled="saving"
          @click="cancel"
          >Отмена</YButton
        >
        <YButton
          class="mobile-apps-actions__primary"
          size="medium"
          :disabled="!valid || saving"
          @click="submit"
          >Провести</YButton
        >
      </footer>
    </template>
    <template v-else>
      <YButton type="secondary" @click="load">Повторить загрузку</YButton>
      <YButton type="ghost" @click="changeObject"
        >Выбрать другой объект</YButton
      >
    </template>
  </SectionBlock>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { appRouteNames, getAppRouteNames } from '@/router/routes/apps';
import { v4 as uuid } from 'uuid';
import { isForbiddenError, isHttpError } from '@pksep/reqi';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import CatalogEditorButton from './CatalogEditorButton.vue';
import RevisionMaterialPrint from './RevisionMaterialPrint.vue';
import RevisionObjectPicker from './RevisionObjectPicker.vue';
import {
  revisionAction,
  revisionActions,
  revisionType
} from './revision-types';
import { getFileReadUrl } from '@/utils/file-source';
import { $tt } from '@/utils/translate';
import useSclad from '@/api/sclad';
import type { IRevisionMaterial } from '@/api/interface/sclad.interface';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';

const route = useRoute();
const router = useRouter();
const routeNames = getAppRouteNames(route.meta);
const auth = useAuthStore();
const { getRevisionObject, adjustObject } = useSclad();
const objectId = Number(route.params.materialId);
const isPrint = route.name === routeNames.print;
const entityType =
  revisionType(route.params.entityType) ?? RevisionEntityTypes.material;
const directions = Object.values(revisionActions);
const action = ref(revisionAction(route.query.action));
const item = ref<IRevisionMaterial | null>(null);
const amount = ref(0);
const loading = ref(Boolean(objectId));
const saving = ref(false);
const photoFailed = ref(false);

/** В QR попадает ссылка на карточку с действием и текущим адресом ERP. */
const operationUrl = computed<string>(() => {
  const { href } = router.resolve({
    name: appRouteNames.mobile.entry,
    params: { materialId: objectId },
    query: { action: action.value }
  });

  return new URL(href, window.location.origin).href;
});

const unit = computed(() =>
  item.value?.baseUnit
    ? entityType === RevisionEntityTypes.material
      ? $tt('unitDefignation', item.value.baseUnit)
      : item.value.baseUnit
    : ''
);

/** Отображает уникальные алиасы отдельно от основного наименования. */
const visibleAliases = computed<string[]>(() => {
  if (!item.value) return [];

  const seen = new Set([item.value.name.trim().toLocaleLowerCase('ru-RU')]);
  const aliases: string[] = [];

  for (const value of item.value.aliases) {
    const alias = value.trim();
    const key = alias.toLocaleLowerCase('ru-RU');
    if (!alias || seen.has(key)) continue;

    seen.add(key);
    aliases.push(alias);
  }

  return aliases;
});

const available = computed(() =>
  Math.max(0, (item.value?.quantity ?? 0) - (item.value?.reserved ?? 0))
);
const writeOff = computed(() => action.value === 'write-off');
const maximum = computed(() =>
  writeOff.value ? available.value : 2147483647 - (item.value?.quantity ?? 0)
);
const valid = computed(
  () =>
    Number.isInteger(amount.value) &&
    amount.value > 0 &&
    amount.value <= maximum.value
);

/** Открытие карточки всегда запрашивает текущий остаток, в том числе из истории. */
async function load(): Promise<void> {
  loading.value = true;
  try {
    item.value = await getRevisionObject(entityType, objectId);
    amount.value = Math.min(amount.value, maximum.value);
  } catch (error) {
    item.value = null;
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось открыть объект',
      'e'
    );
  } finally {
    loading.value = false;
  }
}

/** При смене направления сумма остаётся в пределах доступного количества. */
function setDirection(value: { index: number }): void {
  action.value = value.index === 1 ? 'increase' : 'write-off';
  amount.value = Math.min(amount.value, maximum.value);
}

/** Отдельная вкладка сохраняет введённое количество в открытой форме. */
function openPrint(): void {
  const { href } = router.resolve({
    name: routeNames.print,
    params: { materialId: objectId },
    query: { action: action.value }
  });

  window.open(href, '_blank', 'noopener');
}

/** Карандаш возвращает к выбору объекта того же типа. */
async function changeObject(): Promise<void> {
  await router.replace({
    name: routeNames.entry,
    params: { materialId: '', entityType }
  });
}

/** Закрывает редактор без проведения операции. */
async function cancel(): Promise<void> {
  await router.replace({ name: routeNames.history });
}

/** Повтор после потери связи проводит одну операцию даже при повторном нажатии. */
async function submit(): Promise<void> {
  if (!item.value || !valid.value || saving.value) return;

  saving.value = true;
  const delta = (writeOff.value ? -1 : 1) * amount.value;
  const quantity = `${delta < 0 ? '−' : '+'}${Math.abs(delta)}${unit.value ? ` ${unit.value}` : ''}`;
  const operation = `${item.value.name} (${quantity})`;
  // Сохраняем совместимость с незавершёнными запросами предыдущей версии для материалов.
  const keyId =
    entityType === RevisionEntityTypes.material
      ? objectId
      : `${entityType}:${objectId}`;
  const key = `mobile-revision:${auth.getAuth.id}:${keyId}:${delta}`;
  try {
    const requestId = sessionStorage.getItem(key) || uuid();
    sessionStorage.setItem(key, requestId);
    const revisionId = await adjustObject({
      entityId: objectId,
      entityType,
      delta,
      requestId
    });
    if (!Number.isInteger(revisionId) || revisionId <= 0)
      throw new Error('Не удалось подтвердить проведение ревизии');

    sessionStorage.removeItem(key);
    showMessage(
      delta < 0 ? 'Списание проведено' : 'Остаток увеличен',
      operation,
      's'
    );
    await router.replace({ name: routeNames.history });
  } catch (error) {
    // Отказ в доступе уже отображает общий обработчик СЭП.
    if (isForbiddenError(error)) return;

    showMessage(
      delta < 0 ? 'Не удалось списать' : 'Не удалось увеличить остаток',
      error instanceof Error ? error.message : 'Попробуйте провести ещё раз',
      'e'
    );
    // При одновременном списании показываем остаток, который уже учитывает другое движение.
    if (isHttpError(error) && error.status === 409) await load();
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  if (objectId) void load();
});
</script>

<style scoped>
.revision-entry__heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  overflow-wrap: anywhere;
}
.revision-entry__tools {
  display: flex;
  align-items: center;
  flex: none;
}

.revision-entry__name,
.revision-entry__classification {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.revision-entry__label {
  color: var(--text-brand);
}

.revision-entry__attribute,
.revision-entry__aliases-toggle {
  display: flex;
  align-items: baseline;
  gap: 8px;
  overflow-wrap: anywhere;
}

.revision-entry__aliases-toggle {
  align-items: center;
  width: fit-content;
  cursor: pointer;
  list-style: none;
}

.revision-entry__aliases-toggle::-webkit-details-marker {
  display: none;
}

.revision-entry__aliases-arrow {
  color: var(--text-secondary);
}

.revision-entry__aliases[open] .revision-entry__aliases-arrow {
  transform: rotate(90deg);
}

.revision-entry__aliases-list {
  display: grid;
  gap: 8px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
}

.revision-entry__photo {
  width: 100%;
  max-height: 160px;
  object-fit: contain;
}
.revision-entry__switch:not(.switch-yui-kit-list_disabled) {
  background-color: var(--text-white);
}

.revision-entry__switch {
  box-sizing: border-box;
  border: 1px solid var(--border-table);
}

.revision-entry__amount,
.revision-entry__amount :deep(.input-yui-kit__input) {
  min-inline-size: 0;
}

:is([data-theme='light'], .theme-light) .revision-entry__amount {
  --surface-input-primary: var(--table-surface-header);
}

.revision-entry__switch :deep(.switch-yui-kit-item) {
  flex: 1;
  width: auto;
  min-height: 40px;
}

.revision-entry__switch
  :deep(
    .switch-yui-kit-item:not(
        .switch-yui-kit-active,
        .switch-yui-kit-item_disabled
      )
  ) {
  color: #181818;
}
</style>
