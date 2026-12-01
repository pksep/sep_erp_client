<template>
  <article
    class="photo-object mobile-apps-actions-space"
    :class="{ 'photo-object--back-only': !canRevise || !object }"
  >
    <SectionBlock>
      <p v-if="loading" role="status">Загрузка…</p>
      <p v-else-if="error" role="status">{{ error }}</p>
      <template v-else-if="object">
        <MediaSlider
          v-if="object.documents.length"
          data-testid="PhotoSearchObject-Media"
          :data="object.documents"
        />
        <div class="photo-object__summary">
          <dl class="photo-object__info">
            <div v-if="object.designation">
              <dt>Обозначение</dt>
              <dd>{{ object.designation }}</dd>
            </div>
            <div>
              <dt>Наименование</dt>
              <dd>
                <BaseTitle>{{ object.name }}</BaseTitle>
              </dd>
            </div>
            <div v-if="description">
              <dt>Описание</dt>
              <dd class="photo-object__description">{{ description }}</dd>
            </div>
            <div v-if="object.responsible">
              <dt>Ответственный</dt>
              <dd>
                <strong>{{ object.responsible }}</strong>
              </dd>
            </div>
          </dl>
          <CatalogEditorButton
            v-if="objectType"
            :object-id="object.id"
            :object-type="objectType"
          />
        </div>
      </template>
    </SectionBlock>

    <template v-if="object">
      <Accordion
        v-if="producedType"
        data-testid="PhotoSearchObject-Specification"
        title="Спецификация"
        @unmount-toggle="loadSpecification"
      >
        <p v-if="loadingSpecification" role="status">Загрузка…</p>
        <p v-else-if="specificationError" role="status">
          Не удалось загрузить спецификацию
        </p>
        <YTable
          v-else-if="specification?.length"
          aria-label="Спецификация"
          :column-count="3"
        >
          <template #colspan>
            <col class="photo-object__designation-column" />
            <col />
            <col class="photo-object__quantity-column" />
          </template>
          <template #head>
            <YHeadTableRow class="photo-object__specification-head">
              <YTableTh scope="col">Обозначение</YTableTh>
              <YTableTh scope="col">Наименование</YTableTh>
              <YTableTh scope="col">Кол-во</YTableTh>
            </YHeadTableRow>
          </template>
          <template #body>
            <YTableRow
              v-for="item in specification"
              :key="`${item.type}:${item.id}`"
            >
              <YTableTd>{{ item.designation }}</YTableTd>
              <YTableTd>{{ item.name }}</YTableTd>
              <YTableTd class="center">{{ item.quantityPerAssembly }}</YTableTd>
            </YTableRow>
          </template>
        </YTable>
        <p v-else>Спецификация пуста</p>
      </Accordion>

      <Accordion
        data-testid="PhotoSearchObject-Characteristics"
        title="Характеристики"
      >
        <dl v-if="characteristics.length" class="photo-object__characteristics">
          <div v-for="(item, index) in characteristics" :key="index">
            <dt>{{ item.name }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>
        <p v-else>Характеристики отсутствуют</p>
      </Accordion>

      <Accordion
        v-if="producedType"
        data-testid="PhotoSearchObject-Operations"
        title="Техпроцесс"
        @unmount-toggle="loadOperations"
      >
        <p v-if="loadingOperations" role="status">Загрузка…</p>
        <p v-else-if="operationsError" role="status">
          Не удалось загрузить техпроцесс
        </p>
        <ol v-else-if="operations?.length" class="photo-object__operations">
          <li v-for="operation in operations" :key="operation.id">
            <strong>{{ operation.full_name }}</strong>
            <small v-if="operation.mainTime">
              {{ operation.mainTime }} мин / шт
            </small>
          </li>
        </ol>
        <p v-else>Операции отсутствуют</p>
      </Accordion>
    </template>

    <footer class="mobile-apps-actions">
      <YButton
        class="mobile-apps-actions__secondary"
        size="small"
        type="outline"
        @click="goBack"
      >
        Назад
      </YButton>
      <YButton
        v-if="canRevise && object"
        class="mobile-apps-actions__primary"
        size="medium"
        @click="openRevision"
      >
        В ревизию
      </YButton>
    </footer>
  </article>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { isForbiddenError, isHttpError } from '@pksep/reqi';
import {
  IzdType,
  type FirstLevelChildResponse,
  type ModelOperation
} from '@pksep/zod-shared';
import useCbed from '@/api/cbed';
import useDetal from '@/api/detal';
import useProduct from '@/api/product';
import useSpecification from '@/api/specification';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { getAppRouteNames } from '@/router/routes/apps';
import { usePermissionsStore } from '@/stores/permissions';
import Accordion from '@/UI/Accordion/Accordion.vue';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import serverApi from '@/utils/api/server-api';
import CatalogEditorButton from './CatalogEditorButton.vue';
import { isPhotoObjectType, photoSearchTypes } from './photo-search-types';
import type {
  PhotoSearchCharacteristic,
  PhotoSearchObject
} from './interface/photo-search';

const route = useRoute();
const router = useRouter();
const routeNames = getAppRouteNames(route.meta);
const permissions = usePermissionsStore();
const objectType = isPhotoObjectType(route.params.entityType)
  ? route.params.entityType
  : undefined;
const objectId = Number(route.params.objectId);
const searchId = Number(route.query.search);
const productionTypes = {
  detal: IzdType.detal,
  cbed: IzdType.cbed,
  product: IzdType.product
} as const;
const producedType =
  objectType && objectType !== 'material'
    ? productionTypes[objectType]
    : undefined;

const { fetchGetFirstLevelChildren } = useSpecification();
const { fetchGetOneDetalTechProcess } = useDetal();
const { fetchGetOneCbedTechProcess } = useCbed();
const { fetchProductTechProcess } = useProduct();
const object = ref<PhotoSearchObject>();
const error = ref('');
const loading = ref(true);
const loadingSpecification = ref(false);
const specificationError = ref(false);
const specification = ref<FirstLevelChildResponse[]>();
const loadingOperations = ref(false);
const operationsError = ref(false);
const operations = ref<ModelOperation[]>();
const canRevise = computed(
  () =>
    permissions.can('apps.revision', 'view') &&
    permissions.can('apps.revision', 'update')
);

const materialLabels: Record<string, string> = {
  length: 'Длина',
  width: 'Ширина',
  height: 'Высота',
  wallThickness: 'Толщина стенки',
  outsideDiameter: 'Наружный диаметр',
  thickness: 'Толщина',
  areaCrossSectional: 'Площадь сечения',
  acrossFlats: 'Размер под ключ',
  massPerMeter: 'Масса погонного метра',
  density: 'Плотность'
};

const description = computed(() => {
  const text = object.value?.description;

  return text
    ? new DOMParser()
        .parseFromString(text, 'text/html')
        .body.textContent?.trim()
    : '';
});

const characteristics = computed<PhotoSearchCharacteristic[]>(() => {
  const value = object.value?.characteristics;
  if (!value || typeof value !== 'object') return [];

  return Object.entries(value).flatMap(([key, entry]: [string, unknown]) => {
    if (!entry || typeof entry !== 'object' || !('znach' in entry)) return [];
    if ('used' in entry && entry.used === false) return [];
    if (typeof entry.znach !== 'number' && typeof entry.znach !== 'string')
      return [];

    const name =
      'name' in entry && typeof entry.name === 'string'
        ? entry.name
        : materialLabels[key] ??
          ('shortName' in entry && typeof entry.shortName === 'string'
            ? entry.shortName
            : '');
    const unit = 'ez' in entry && typeof entry.ez === 'string' ? entry.ez : '';
    if (!name || entry.znach === '') return [];

    return [
      {
        name,
        value: unit ? `${entry.znach} ${unit}` : String(entry.znach)
      }
    ];
  });
});

/** Запрашивает только карточку из разрешённого справочника. */
async function loadObject(): Promise<void> {
  try {
    if (!objectType || !Number.isSafeInteger(objectId) || objectId <= 0) {
      error.value = 'Объект не найден';
      return;
    }
    if (
      !permissions.can(
        `catalog.${photoSearchTypes[objectType].catalog}`,
        'view'
      ) ||
      !permissions.can(`files.attachments.${objectType}`, 'view')
    ) {
      error.value = 'Нет доступа к объекту';
      return;
    }

    object.value = await serverApi.get(
      `/photo-search/objects/${objectType}/${objectId}`,
      {
        parsed: true
      }
    );
  } catch (cause) {
    if (isForbiddenError(cause)) error.value = 'Нет доступа к объекту';
    else if (isHttpError(cause) && cause.status === 404)
      error.value = 'Объект не найден';
    else error.value = 'Не удалось открыть карточку';
  } finally {
    loading.value = false;
  }
}

/** Показывает непосредственный состав, разрешённый для просмотра. */
async function loadSpecification(opened: boolean): Promise<void> {
  if (
    !opened ||
    !object.value ||
    !producedType ||
    specification.value ||
    loadingSpecification.value
  )
    return;

  loadingSpecification.value = true;
  specificationError.value = false;
  try {
    const rows = await fetchGetFirstLevelChildren({
      itemId: objectId,
      itemType: producedType
    });
    specification.value = Object.values(rows)
      .flat()
      .filter(item => {
        const type = item.type === 'pokDet' ? 'material' : item.type;
        return (
          isPhotoObjectType(type) &&
          permissions.can(`catalog.${photoSearchTypes[type].catalog}`, 'view')
        );
      });
  } catch {
    specificationError.value = true;
  } finally {
    loadingSpecification.value = false;
  }
}

/** Подгружает операции через штатный запрос своего справочника. */
async function loadOperations(opened: boolean): Promise<void> {
  if (
    !opened ||
    !object.value ||
    !producedType ||
    operations.value ||
    loadingOperations.value
  )
    return;

  const fetchProcess = {
    [IzdType.detal]: fetchGetOneDetalTechProcess,
    [IzdType.cbed]: fetchGetOneCbedTechProcess,
    [IzdType.product]: fetchProductTechProcess
  };
  loadingOperations.value = true;
  operationsError.value = false;
  try {
    const result = await fetchProcess[producedType](objectId);
    operations.value = result?.techProcesses?.operations ?? [];
  } catch {
    operationsError.value = true;
  } finally {
    loadingOperations.value = false;
  }
}

/** Возвращает к той же выдаче, из которой открыли карточку. */
function goBack(): void {
  if (Number.isSafeInteger(searchId) && searchId > 0) {
    void router.push({
      name: routeNames.photoSearchResult,
      params: { id: searchId }
    });
    return;
  }

  void router.push({ name: routeNames.photoSearch });
}

/** Открывает штатную форму с уже выбранным видом и объектом. */
function openRevision(): void {
  if (!canRevise.value || !object.value || !objectType) return;

  void router.push({
    name: routeNames.entry,
    params: { entityType: objectType, materialId: objectId }
  });
}

onMounted(loadObject);
</script>

<style scoped>
.photo-object {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
  overflow-wrap: anywhere;
}

.photo-object--back-only {
  --mobile-apps-primary-height: 0px;
  --mobile-apps-actions-gap: 0px;
}

.photo-object__summary {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.photo-object__info {
  display: grid;
  flex: 1;
  min-width: 0;
  gap: 8px;
  margin: 0;
}

.photo-object__info > div {
  display: grid;
  gap: 4px;
}

.photo-object__info dt {
  color: var(--text-brand);
}

.photo-object__info dd {
  margin: 0;
}

.photo-object__description {
  white-space: pre-line;
}

.photo-object__specification-head :deep(th) {
  height: 40px;
}

.photo-object__designation-column {
  width: 140px;
}

.photo-object__quantity-column {
  width: 56px;
}

@media (max-width: 400px) {
  .photo-object__designation-column {
    width: 96px;
  }
}

.photo-object__operations small {
  display: block;
  color: var(--text-secondary);
}

.photo-object__characteristics {
  display: grid;
  gap: 8px;
  margin: 0;
}

.photo-object__characteristics > div {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
}

.photo-object__characteristics dd {
  margin: 0;
  font-weight: 600;
}

.photo-object__operations {
  display: grid;
  gap: 8px;
  margin: 0;
  padding-inline-start: 24px;
}
</style>
