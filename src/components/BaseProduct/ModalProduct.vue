<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
  >
    <section class="short-information" v-if="state.selectedProduct">
      <h3 class="short-information__headings">Краткая информация о изделии</h3>
      <div class="short-information__information">
        <span class="short-information__information-title">Наименование: </span>
        <div class="short-information__information-text">
          <span>{{ state.selectedProduct.name }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.selectedProduct.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title">Артикул: </span>
        <div class="short-information__information-text">
          <span>{{ state.selectedProduct.articl }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.selectedProduct.articl" />
          </YTooltip>
        </div>
      </div>
      <div
        class="short-information__information"
        :data-testid="`${props.dataTestid}-SectionInformation-Designation`"
      >
        <span
          class="short-information__information-title"
          :data-testid="`${props.dataTestid}-discontinued-Title`"
        >
          Снято с производства:
        </span>
        <div
          class="short-information__information-text"
          :data-testid="`${props.dataTestid}-DiscontinuedInformation-Text`"
        >
          <YCheckbox disabled v-model="state.selectedProduct.discontinued" />
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.selectedProduct"
          type="outline"
          @click="openInNewTabHandle"
        >
          Полная информация
        </YButton>
        <YButton
          @click="showTechProcess"
          type="outline"
          v-if="state.selectedProduct?.techProcesses"
        >
          Технологический процесс
        </YButton>
        <YButton v-else type="outline" @click="createTechProcess">
          Добавить технологический процесс
        </YButton>
        <YButton type="outline" class="short-information__btns-icon">
          <YIcon name="external-link" />
        </YButton>
      </div>
      <MediaSlider
        :data="state.selectedProduct.documents || []"
        class="short-information__slider"
        ref="mediaSliderRef"
      />
      <TableDocument
        :documents="state.selectedProduct.documents"
        class="short-information__document"
        :change-slide="changeSlide"
      />
      <Specification
        title="Спецификация"
        class="short-information__specification"
        :is-short-information="true"
        :key="state.selectedProduct.id"
        :table-specification="state.tableSpecification"
        :izd="state.selectedProduct"
        :type="IzdType.product"
      />
      <div class="short-information__category">
        <h4 class="short-information__category-title">Характеристики</h4>
        <div class="short-information__characteristic-border">
          <div
            class="short-information__characteristic short-information__characteristic_har"
            v-for="har in state.selectedProduct.characteristic"
            :key="har"
          >
            <span class="short-information__characteristic-title">
              {{ har?.name }}
            </span>
            <span class="short-information__characteristic-items"
              >{{ har?.znach }}
            </span>
          </div>
        </div>
      </div>
      <div
        v-if="state.selectedProduct.parametrs"
        class="short-information__category"
      >
        <h4 class="short-information__category-title">Параметры</h4>
        <div class="short-information__characteristic-border">
          <div
            class="short-information__characteristic"
            v-for="par in state.selectedProduct.parametrs"
            :key="par"
          >
            <span class="short-information__characteristic-title"
              >{{ par?.name }}
            </span>
            <span class="short-information__characteristic-items"
              >{{ par?.znach }}
            </span>
          </div>
        </div>
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          maxlength="250"
          readonly
          title="Описание"
          placeholder="Отсутствует"
          v-model="state.selectedProduct.description"
        />
      </div>
      <YButton
        class="short-information__btn-last"
        size="small"
        type="outline"
        disabled
        >Себестоимость</YButton
      >
    </section>
  </YModal>
  <ModalTechProcess
    v-if="state.techProcessKey"
    :key="state.techProcessKey"
    :entity-id="state.selectedProduct.id"
    :entity-type="IzdType.product"
    :documents="state.selectedProduct.documents"
    @unmount="unmount_tech_process"
    :tech-process-id="state.selectedProduct?.techProcesses?.id"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на ячейку с товаром в колонке сборок с типом Изд.
 */

import { random, isEmpty } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import Specification from '@/components/Specification/Specification';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { onMounted, reactive, ref, watchEffect } from 'vue';
import { useProductStore } from '@/stores/product';
import {
  IzdType,
  ModuleInclude,
  openInNewTab
} from '@sep-erp-server/zod-shared';

import { IModalProductProps } from '@/components/BaseProduct/interfaces/interfaces';

const productStore = useProductStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalProductProps>(), {});

const state = reactive({
  inputs: '',
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedProduct: null,
  nodeModalActive: false,
  keyNodeModal: random(1, 999),
  openModal: false,

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],
  tableSpecification: [],

  techProcessKey: null,
  techProcessID: null
});

const mediaSliderRef = ref(null);

const unmount_tech_process = tp => {
  if (!tp?.id) return false;

  state.selectedProduct.techProcesses = tp;
  state.selectedProduct.techProcesses.operations = tp.opers;
};
const openInNewTabHandle = () => {
  openInNewTab(`/product/edit/false/${state.selectedProduct.id}`);
};

const createTechProcess = () => {
  state.techProcessKey = random(1, 999);
};

const showTechProcess = () => {
  state.techProcessKey = random(1, 999);
};

const closeModal = (): void => {
  state.openModal = false;
  emits('unmount');
};

watchEffect(() => {
  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: state.listCbed,
      detal: state.listDetal,
      pokDet: state.listPokDet,
      material: state.materialList
    }
  });
});

onMounted(async () => {
  if (!props.id) {
    return (state.openModal = false);
  }

  state.openModal = true;
  state.selectedProduct = await productStore.getAllProductById({
    id: props.id,
    modelsInclude: [ModuleInclude.document]
  });

  const { techProcesses } = await productStore.getOneProductTechProcess(
    props.id
  );
  if (techProcesses) {
    state.selectedProduct.techProcesses = techProcesses;
  }

  if (isEmpty(state.selectedProduct)) return (state.openModal = false);

  if (state.selectedProduct.materialList)
    state.materialList = state.selectedProduct.materialList;
  if (state.selectedProduct.listPokDet)
    state.listPokDet = state.selectedProduct.listPokDet;
  if (state.selectedProduct.listDetal)
    state.listDetal = state.selectedProduct.listDetal;
  if (state.selectedProduct.listCbed)
    state.listCbed = state.selectedProduct.listCbed;
});

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
