<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    :data-tour-id="props.open ? 'ModalMaterialInformation-Main' : undefined"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :on-unmount-support="startThisTour"
    @unmount-close="closeModal"
    @unmount-refresh="loadMaterial"
  >
    <template #title> Краткая информация о материале </template>

    <section class="short-information">
      <div class="short-information__informations">
        <div
          class="short-information__information"
          data-tour-id="ModalMaterialInformation-Name"
        >
          <span class="short-information__information-title">
            Наименование:
          </span>
          <div class="short-information__information-text">
            <span>
              {{ state.getOneMaterial.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.getOneMaterial.name" />
            </YTooltip>
          </div>
        </div>
        <div
          v-if="state.materialAliases.length"
          class="short-information__information short-information__information_aliases"
        >
          <details class="short-information__aliases">
            <summary
              class="short-information__aliases-summary"
              data-tour-id="ModalMaterialInformation-Aliases"
            >
              <span class="short-information__information-title">Алиасы:</span>
              <span class="short-information__aliases-count">
                {{ state.materialAliases.length }} шт
              </span>
              <YIcon
                class="short-information__aliases-icon"
                color="var(--text-light-color)"
                height="24"
                name="chevron-right"
                width="24"
              />
            </summary>
            <div class="short-information__aliases-list">
              <div
                v-for="materialAlias in state.materialAliases"
                :key="materialAlias.id"
                class="short-information__aliases-item"
              >
                <span class="short-information__aliases-text">
                  {{ materialAlias.alias }}
                </span>
                <YTooltip
                  height="24px"
                  hint="Копировать"
                  position="top-right"
                  size="small"
                  type="black"
                >
                  <YCopyIcon :content="materialAlias.alias" />
                </YTooltip>
              </div>
            </div>
          </details>
        </div>

        <div
          class="short-information__information"
          data-tour-id="ModalMaterialInformation-Type"
        >
          <span class="short-information__information-title"> Тип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.getOneMaterial.typeMaterial.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.getOneMaterial.typeMaterial.name" />
            </YTooltip>
          </div>
        </div>
        <div
          class="short-information__information"
          data-tour-id="ModalMaterialInformation-Subtype"
        >
          <span class="short-information__information-title"> Подтип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.getOneMaterial.subtypeMaterial.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.getOneMaterial.subtypeMaterial.name" />
            </YTooltip>
          </div>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__media-content">
        <div v-if="state.getOneMaterial" class="short-information__btns">
          <YButton
            data-tour-id="ModalMaterialInformation-Button-PolnayaInformaciya-1"
            type="outline"
            @click="handleClickFullInformation"
          >
            Полная информация
          </YButton>
        </div>
        <MediaSlider
          ref="mediaSliderRef"
          class="short-information__slider"
          data-tour-id="ModalMaterialInformation-MediaSlider"
          :data="state.getOneMaterial.documents || []"
        />
      </div>
      <TableDocument
        v-if="state.getOneMaterial.documents?.length"
        class="short-information__document"
        data-tour-id="ModalMaterialInformation-Documents"
        permission-resource="files.attachments.material"
        :change-slide="changeSlide"
        :documents="state.getOneMaterial.documents"
      />
      <div
        v-if="state.getOneMaterial.companies?.length"
        class="short-information__category"
        data-tour-id="ModalMaterialInformation-Providers"
      >
        <h4
          class="short-information__category-title"
          data-tour-id="ModalMaterialInformation-ProvidersTitle"
        >
          Поставщики
        </h4>
        <GeneralTableProvider :all-provider="state.getOneMaterial.companies" />
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          v-model="state.getOneMaterial.description"
          class="short-information__textarea"
          data-tour-id="ModalMaterialInformation-Field-Otsutstvuet-1"
          maxlength="250"
          placeholder="Отсутствует"
          title="Описание"
          readonly
        />
      </div>
      <Accessory
        v-if="checkIsArrayExist(Object.values(state.getAccessoryFields))"
        :items="state.getAccessoryFields"
      />

      <YButton
        class="w-full center_block"
        data-tour-id="ModalMaterialInformation-Button-IstoriyaIzmenenii-2"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-HistoryButton`"
        @click="state.historyShow = true"
        >История изменений</YButton
      >
    </section>

    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state?.getOneMaterial?.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.material"
      @unmount-close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalMaterialInformationTour } from './modal-material-information.tour';
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация" - "Наименование в Материалы для деталей"
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { computed, reactive, ref, watch, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import useMaterials from '@/api/materials';
import Accessory from '@/components/Accessory/Accessory.vue';
import type {
  IModalMaterialInformationProps,
  IModalMaterialInformationEmits
} from '@/components/Materials/interfaces/interfaces';
import type { IMaterialAlias } from '@/api/interface/interface';
import { checkIsArrayExist, isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { ActionEntityTypes, openInNewTab } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';

const { fetchMaterialById, fetchMaterialIncludes, fetchMaterialAliases } =
  useMaterials();
const router = useRouter();

const emits = defineEmits<IModalMaterialInformationEmits>();

const props = withDefaults(defineProps<IModalMaterialInformationProps>(), {});

const state = reactive({
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  getOneMaterial: null,
  materialAliases: [] as IMaterialAlias[],
  getAccessoryFields: null,
  loader: false,
  isFetchError: false,
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Материал'
    }
  ])
});

const mediaSliderRef = ref(null);

watchEffect(() => {
  if (!state.getOneMaterial) return;
  const { cbeds, detals, products } = state.getOneMaterial;
  state.getAccessoryFields = { cbeds, detals, products };
});

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const handleClickFullInformation = (): void => {
  const route = router.resolve({
    name: 'material-edit',
    params: { copy: 'false', id: state.getOneMaterial.id }
  });

  openInNewTab(route.fullPath);
};

const closeModal = (): void => {
  emits('unmount-close');
};

/** Загружает основную информацию о материале и связанные данные. */
const loadMaterial = async (): Promise<void> => {
  // Не выполняем запрос без идентификатора материала.
  if (!props.id) return closeModal();
  // Сохраняем текущие данные для восстановления после ошибки обновления.
  const previousMaterial = state.getOneMaterial;
  const previousAliases = state.materialAliases;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  state.loader = true;
  try {
    // Выполняем основной запрос модального окна.
    const material = await fetchMaterialById(props.id, false);
    if (!material) {
      state.isFetchError = true;
      return;
    }

    // Связанные данные применяем только к успешно загруженной сущности.
    const { documents } = await fetchMaterialIncludes({
      id: props.id,
      includes: ['documents']
    });
    const materialAliases = (await fetchMaterialAliases(props.id)) || [];

    state.getOneMaterial = material;
    state.getOneMaterial.documents = documents ? documents : [];
    state.materialAliases = materialAliases;
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.getOneMaterial = previousMaterial;
    state.materialAliases = previousAliases;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Всегда завершаем состояние загрузки.
    state.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      // При открытии загружаем основную сущность.
      await loadMaterial();
    } else {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
    }
  },
  {
    immediate: true
  }
);

const { startThisTour } = useTour(
  'modal-material-information-tour',
  modalMaterialInformationTour
);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__information_aliases {
  display: block;
}

.short-information__aliases {
  width: 100%;
}

.short-information__aliases-summary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  list-style: none;
}

.short-information__aliases-summary::-webkit-details-marker {
  display: none;
}

.short-information__aliases-count {
  font-size: 18px;
}

.short-information__aliases-icon {
  transition: transform 0.2s ease;
}

.short-information__aliases[open] .short-information__aliases-icon {
  transform: rotate(90deg);
}

.short-information__aliases-list {
  display: grid;
  gap: 10px;
  padding-top: 10px;
}

.short-information__aliases-item {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-start;
  overflow-wrap: anywhere;
}

.short-information__aliases-text {
  overflow-wrap: anywhere;
  hyphens: auto;
}

.short-information__aliases-item :deep(svg) {
  flex-shrink: 0;
  margin-top: 2px;
}
</style>
