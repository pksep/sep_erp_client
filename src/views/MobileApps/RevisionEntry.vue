<template>
  <RevisionObjectPicker
    v-if="!objectId"
    :initial-type="revisionType(route.params.entityType)"
  />
  <SectionBlock v-else>
    <span v-if="loading" role="status">Загрузка…</span>
    <template v-else-if="item">
      <div class="revision-entry__heading">
        <BaseTitle>{{ item.name }}</BaseTitle>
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
      </div>
      <img
        v-if="item.photo && !photoFailed"
        class="revision-entry__photo"
        :alt="item.name"
        :src="getFileReadUrl(item.photo)"
        @error="photoFailed = true"
      />
      <span v-if="item.aliases.length">{{ item.aliases.join(', ') }}</span>
      <span v-if="classification">{{ classification }}</span>
      <span
        >На складе <b>{{ item.quantity }} {{ unit }}</b></span
      >
      <span v-if="item.reserved"
        >Доступно для списания <b>{{ available }} {{ unit }}</b></span
      >
      <YSwitch
        class="revision-entry__switch"
        :default-value="direction"
        :disabled="saving"
        :items="directions"
        @change="setDirection"
      />
      <YInputNumber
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
      <YButton :disabled="!valid || saving" @click="submit">Провести</YButton>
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
import { v4 as uuid } from 'uuid';
import { isHttpError } from '@pksep/reqi';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import RevisionObjectPicker from './RevisionObjectPicker.vue';
import { revisionType } from './revision-types';
import { getFileReadUrl } from '@/utils/file-source';
import { $tt } from '@/utils/translate';
import useSclad from '@/api/sclad';
import type { IRevisionMaterial } from '@/api/interface/sclad.interface';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const { getRevisionObject, adjustObject } = useSclad();
const objectId = Number(route.params.materialId);
const entityType =
  revisionType(route.params.entityType) ?? RevisionEntityTypes.material;
const directions = ['Списать', 'Увеличить'];
const direction = ref(directions[0]);
const item = ref<IRevisionMaterial | null>(null);
const amount = ref(0);
const loading = ref(Boolean(objectId));
const saving = ref(false);
const photoFailed = ref(false);

const unit = computed(() =>
  item.value?.baseUnit
    ? entityType === RevisionEntityTypes.material
      ? $tt('unitDefignation', item.value.baseUnit)
      : item.value.baseUnit
    : ''
);
const classification = computed(() =>
  [item.value?.type, item.value?.subtype].filter(Boolean).join(' / ')
);
const available = computed(() =>
  Math.max(0, (item.value?.quantity ?? 0) - (item.value?.reserved ?? 0))
);
const writeOff = computed(() => direction.value === directions[0]);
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
  direction.value = directions[value.index];
  amount.value = Math.min(amount.value, maximum.value);
}

/** Карандаш возвращает к выбору объекта того же типа. */
async function changeObject(): Promise<void> {
  await router.replace({
    name: 'mobile-revision-entry',
    params: { materialId: '', entityType }
  });
}

/** Повтор после потери связи проводит одну операцию даже при повторном нажатии. */
async function submit(): Promise<void> {
  if (!item.value || !valid.value || saving.value) return;

  saving.value = true;
  const delta = (writeOff.value ? -1 : 1) * amount.value;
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
    await router.replace({ name: 'mobile-revision' });
  } catch (error) {
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось провести ревизию',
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
.revision-entry__heading button {
  flex: none;
}
.revision-entry__photo {
  width: 100%;
  max-height: 160px;
  object-fit: contain;
}
.revision-entry__switch {
  align-self: flex-start;
}
</style>
