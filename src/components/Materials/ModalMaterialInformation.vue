<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    :loader="state.loader"
    @unmount-close="closeModal"
  >
    <section class="short-information">
      <h3 class="short-information__headings">
        Краткая информация о материале
      </h3>
      <div class="short-information__information">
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
          <summary class="short-information__aliases-summary">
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

      <div class="short-information__information">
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
      <div class="short-information__information">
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
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div v-if="state.getOneMaterial" class="short-information__btns">
        <YButton type="outline" @click="handleClickFullInformation">
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        ref="mediaSliderRef"
        class="short-information__slider"
        :data="state.getOneMaterial.documents || []"
      />
      <TableDocument
        v-if="state.getOneMaterial.documents?.length"
        class="short-information__document"
        :change-slide="changeSlide"
        :documents="state.getOneMaterial.documents"
        permission-resource="files.attachments.material"
      />
      <div
        v-if="state.getOneMaterial.companies?.length"
        class="short-information__category"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider :all-provider="state.getOneMaterial.companies" />
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          v-model="state.getOneMaterial.description"
          class="short-information__textarea"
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
import { useMaterialStore } from '@/stores/material';
import Accessory from '@/components/Accessory/Accessory.vue';
import type {
  IModalMaterialInformationProps,
  IModalMaterialInformationEmits
} from '@/components/Materials/interfaces/interfaces';
import type { IMaterialAlias } from '@/api/interface/interface';
import { checkIsArrayExist } from '@/utils';
import { ActionEntityTypes, openInNewTab } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';

const materialStore = useMaterialStore();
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

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.id) return closeModal();

      state.loader = true;
      state.materialAliases = [];

      const material = await materialStore.fetchGetOneMaterial({
        id: props.id,
        light: false
      });

      if (material) {
        const { documents } = await materialStore.getIncludeForMaterial({
          id: props.id,
          includes: ['documents']
        });
        const materialAliases =
          (await materialStore.fetchMaterialAliases(props.id)) || [];

        state.getOneMaterial = material;
        state.getOneMaterial.documents = documents ? documents : [];
        state.materialAliases = materialAliases;
      } else {
        closeModal();
      }
      state.loader = false;
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__information_aliases {
  display: block;
  margin-top: -10px;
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
