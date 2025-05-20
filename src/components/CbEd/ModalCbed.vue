<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
  >
    <section class="short-information" v-if="state.selectedCbEd">
      <h3 class="short-information__headings">
        Краткая информация о Cборочной единице
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">Наименование: </span>
        <div class="short-information__information-text">
          <span>{{ state.selectedCbEd.name }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.selectedCbEd.name" />
          </YTooltip>
        </div>
      </div>

      <div class="short-information__information">
        <span class="short-information__information-title"> Обозначение: </span>
        <div class="short-information__information-text">
          <span> {{ state.selectedCbEd.designation }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.selectedCbEd.designation" />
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
          <YCheckbox disabled v-model="state.selectedCbEd.discontinued" />
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.selectedCbEd"
          type="outline"
          @click="openInNewTabHandle"
        >
          Полная информация
        </YButton>
        <YButton
          @click="showTechProcess"
          type="outline"
          v-if="state.selectedCbEd?.techProcesses"
        >
          Технологический процесс
        </YButton>
        <YButton v-else type="outline" @click="createTechProcess">
          Добавить технологический процесс
        </YButton>
        <YButton
          type="outline"
          class="short-information__btns-icon"
          @click="openDrafts"
        >
          <YIcon name="external-link" />
        </YButton>
      </div>
      <MediaSlider
        :data="state.selectedCbEd.documents || []"
        class="short-information__slider"
        ref="mediaSliderRef"
      />
      <TableDocument
        :documents="state.selectedCbEd.documents"
        :key="state.selectedCbEd.id"
        class="short-information__document"
        :change-slide="changeSlide"
      />
      <Specification
        title="Спецификация"
        class="short-information__specification"
        :is-short-information="true"
        :key="state.selectedCbEd.id"
        :table-specification="state.tableSpecification"
        :izd="state.selectedCbEd"
        :type="IzdType.cbed"
      />
      <div class="short-information__category">
        <h4 class="short-information__category-title">Характеристики</h4>
        <div class="short-information__characteristic-border">
          <div
            class="short-information__characteristic short-information__characteristic_har"
            v-for="har in state.selectedCbEd.characteristic"
            :key="har"
          >
            <span class="short-information__characteristic-title">
              {{ har?.name }}({{ har.ez }})
            </span>
            <span class="short-information__characteristic-items"
              >{{ har?.znach }}
            </span>
          </div>
        </div>
      </div>
      <div
        v-if="state.selectedCbEd.parametrs"
        class="short-information__category"
      >
        <h4 class="short-information__category-title">Параметры</h4>
        <div class="short-information__characteristic-border">
          <div
            class="short-information__characteristic"
            v-for="par in state.selectedCbEd.parametrs"
            :key="par"
          >
            <span class="short-information__characteristic-title"
              >{{ par?.name }} ({{ par?.ez }})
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
          v-model="state.selectedCbEd.description"
        />
      </div>
      <Accessory
        :items="state.getAccessoryFields"
        v-if="checkIsArrayExist(Object.values(state.getAccessoryFields))"
      />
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
    v-if="state.techProcessIsShow"
    :key="state.techProcessKey"
    :tech-process-id="state.selectedCbEd?.techProcesses?.id"
    :entity-id="state.selectedCbEd?.id"
    :entity-type="IzdType.cbed"
    :documents="state.selectedCbEd.documents"
    @unmount="unmount_tech_process"
    :data-testid="`ModalCbed-ModalTechProcess${state.selectedCbEd?.id}`"
  />
  <Loader v-if="state.loader" data-testid="ModalCbed-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на столбец "Наименование на ячейку с именем сборочной единицы"
 */

import { isEmpty, random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import Specification from '@/components/Specification/Specification';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { onMounted, reactive, ref, watchEffect } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import {
  IzdType,
  ModuleInclude,
  openInNewTab
} from '@sep-erp-server/zod-shared';
import { IModalCbedProps } from '@/components/CbEd/interfaces/interfaces';
import Accessory from '@/components/Accessory/Accessory';
import { checkIsArrayExist } from '@/utils';

const cbedStore = useCbedStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalCbedProps>(), {});

const state = reactive({
  loader: false,
  inputs: '',
  showProviders: false,
  keyProvidersModal: random(1, 999),
  openModal: false,
  selectedCbEd: null,
  getAccessoryFields: null,
  show_node_modal: false,
  key_node_modal: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  tableSpecification: []
});

const mediaSliderRef = ref(null);

const openInNewTabHandle = () => {
  openInNewTab(`/cbed/edit/false/${state.selectedCbEd.id}`);
};
const unmount_tech_process = tp => {
  if (!tp?.id) return false;

  state.selectedCbEd.techProcesses = tp;
  state.selectedCbEd.techProcesses.operations = tp.opers;
};

const createTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const openDrafts = async () => {
  state.loader = true;
  const result = await cbedStore.openDraftsCbed(state.selectedCbEd.id);
  if (result) {
    window.open(`http://localhost:8082/draft/${result}`);
  }
  state.loader = false;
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

watchEffect(() => {
  if (!state.selectedCbEd) return;
  const { cbed, products } = state.selectedCbEd;
  state.getAccessoryFields = { cbeds: cbed, products };
});

onMounted(async () => {
  if (!props.id) return (state.openModal = false);

  state.openModal = true;
  state.loader = true;
  state.selectedCbEd = await cbedStore.getOneCbEdById({
    id: props.id,
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });
  const { techProcesses } = await cbedStore.getOneCbedTechProcess(props.id);
  if (techProcesses) state.selectedCbEd.techProcesses = techProcesses;

  state.loader = false;
  if (isEmpty(state.selectedCbEd)) return (state.openModal = false);

  if (state.selectedCbEd.materialList)
    state.materialList = state.selectedCbEd.materialList;
  if (state.selectedCbEd.listPokDet)
    state.listPokDet = state.selectedCbEd.listPokDet;
  if (state.selectedCbEd.listDetal)
    state.listDetal = state.selectedCbEd.listDetal;
  if (state.selectedCbEd.listCbed) state.listCbed = state.selectedCbEd.listCbed;
});

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__characteristic_har:last-child {
  border-bottom: 0;
}
</style>
