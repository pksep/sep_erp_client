<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
  >
    <ModalLoader v-if="state.loader" />
    <section
      class="short-information"
      v-else-if="state.getOneMaterial && state.getOneMaterial?.name"
    >
      <h3 class="short-information__headings">
        Краткая информация об материале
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
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.getOneMaterial.name" />
          </YTooltip>
        </div>
      </div>

      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneMaterial.typeMaterial.name }}
          </span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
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
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.getOneMaterial.subtypeMaterial.name" />
          </YTooltip>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns" v-if="state.getOneMaterial">
        <YButton
          @click="
            router.push({
              path: `/material/edit/false/${state.getOneMaterial.id}`
            })
          "
          type="outline"
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        class="short-information__slider"
        :data="state.getOneMaterial.documents || []"
        ref="mediaSliderRef"
      />
      <TableDocument
        v-if="state.getOneMaterial.documents?.length"
        :documents="state.getOneMaterial.documents"
        :change-slide="changeSlide"
        class="short-information__document"
      />
      <div
        class="short-information__category"
        v-if="state.getOneMaterial.companies?.length"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider :all-provider="state.getOneMaterial.companies" />
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          maxlength="250"
          title="Описание"
          readonly
          placeholder="Отсутствует"
          v-model="state.getOneMaterial.description"
        />
      </div>
      <Accessory
        :items="state.getAccessoryFields"
        v-if="checkIsArrayExist(Object.values(state.getAccessoryFields))"
      />
      <ModalOpenFile
        :parametrs="state.itemFiles"
        v-if="state.showFile"
        :key="state.keyWhenModalGenerateFileOpen"
      />
    </section>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация" - "Наименование в Материалы для деталей"
 */

import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { onMounted, reactive, ref, watchEffect, watch, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import Accessory from '@/components/Accessory/Accessory.vue';
import type {
  IModalMaterialInformationProps,
  IModalMaterialInformationEmits
} from '@/components/Materials/interfaces/interfaces';
import { checkIsArrayExist } from '@/utils';
import ModalLoader from '@/UI/ModalLoader.vue';

const materialStore = useMaterialStore();
const router = useRouter();

const emits = defineEmits<IModalMaterialInformationEmits>();

const props = withDefaults(defineProps<IModalMaterialInformationProps>(), {});

const state = reactive({
  itemFiles: null,
  showFile: false,
  openModal: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  getOneMaterial: null,
  getAccessoryFields: null,
  loader: false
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

const closeModal = (): void => {
  state.openModal = false;

  emits('close');
};

const getMaterialData = async (): Promise<void> => {
    console.log(props.id);
  if (!props.id) {
    closeModal();
    return;
  }
  state.loader = true;

  const material = await materialStore.fetchGetOneMaterial({
    id: props.id,
    light: false
  });

  if (material) {
    const { documents } = await materialStore.getIncludeForMaterial({
      id: props.id,
      includes: ['documents']
    });

    state.getOneMaterial = material;
    state.getOneMaterial.documents = documents ? documents : [];
  } else {
    closeModal();
  }
  state.loader = false;

  state.openModal = props.openModal || true;
};

watch(
  () => props.openModal,
  async () => await getMaterialData()
);

onMounted(getMaterialData);

onUnmounted(() => {
  state.getOneMaterial = null;
});
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
