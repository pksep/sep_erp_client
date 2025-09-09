<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
    :data-testid="props.dataTestid"
  >
    <ModalLoader v-if="state.loader" data-testid="ModalCbed-Loader" />
    <section
      class="short-information"
      v-else-if="state.selectedCbEd"
      :data-testid="`${props.dataTestid}-Section`"
    >
      <h3
        class="short-information__headings"
        :data-testid="`${props.dataTestid}-Section-Title`"
      >
        Краткая информация о Cборочной единице
      </h3>
      <div
        class="short-information__information"
        :data-testid="`${props.dataTestid}-Section-Information`"
      >
        <span
          class="short-information__information-title"
          :data-testid="`${props.dataTestid}-Information-Title`"
          >Наименование:
        </span>
        <div
          class="short-information__information-text"
          :data-testid="`${props.dataTestid}-Information-Name`"
        >
          <span :data-testid="`${props.dataTestid}-Name-Title`">{{
            state.selectedCbEd.name
          }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
            :data-testid="`${props.dataTestid}-Name-CopyIconTooltip`"
          >
            <YCopyIcon
              :content="state.selectedCbEd.name"
              :data-testid="`${props.dataTestid}-Name-CopyIcon`"
            />
          </YTooltip>
        </div>
      </div>

      <div
        class="short-information__information"
        :data-testid="`${props.dataTestid}-Information-Designation`"
      >
        <span
          class="short-information__information-title"
          :data-testid="`${props.dataTestid}-Designation-Title`"
        >
          Обозначение:
        </span>
        <div
          class="short-information__information-text"
          :data-testid="`${props.dataTestid}-Designation-Text`"
        >
          <span> {{ state.selectedCbEd.designation }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
            :data-testid="`${props.dataTestid}-Designation-CopyIconTooltip`"
          >
            <YCopyIcon
              :content="state.selectedCbEd.designation"
              :data-testid="`${props.dataTestid}-Designation-CopyIcon`"
            />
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
      <h4
        class="short-information__category-title short-information__media"
        :data-testid="`${props.dataTestid}-MediaTitle`"
      >
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          :data-testid="`${props.dataTestid}-FullInfoButton`"
          v-if="state.selectedCbEd"
          type="outline"
          @click="openInNewTabHandle"
        >
          Полная информация
        </YButton>
        <YButton
          :data-testid="`${props.dataTestid}-TechProcessButton`"
          @click="showTechProcess"
          type="outline"
          v-if="state.selectedCbEd?.techProcesses"
        >
          Технологический процесс
        </YButton>
        <YButton
          v-else
          type="outline"
          @click="createTechProcess"
          :data-testid="`${props.dataTestid}-AddTechProcessButton`"
        >
          Технологический процесс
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
        :data-testid="`${props.dataTestid}-MediaSlider`"
        :data="state.selectedCbEd.documents || []"
        class="short-information__slider"
        ref="mediaSliderRef"
      />
      <TableDocument
        :data-testid="`${props.dataTestid}-TableDocument`"
        :documents="state.selectedCbEd.documents"
        :key="state.selectedCbEd.id"
        class="short-information__document"
        :change-slide="changeSlide"
      />
      <Specification
        :data-testid="`${props.dataTestid}-Specification`"
        title="Спецификация"
        disabled
        class="short-information__specification"
        :is-short-information="true"
        :key="state.selectedCbEd.id"
        :table-specification="state.tableSpecification"
        :izd="state.selectedCbEd"
        :type="ActionEntityTypes.cbed"
      />
      <div
        class="short-information__category"
        :data-testid="`${props.dataTestid}-Category`"
      >
        <h4
          class="short-information__category-title"
          :data-testid="`${props.dataTestid}-CategoryCharactestic-Title`"
        >
          Характеристики
        </h4>
        <div
          class="short-information__characteristic-border"
          :data-testid="`${props.dataTestid}-CategoryCharactestic-Border`"
        >
          <div
            class="short-information__characteristic short-information__characteristic_har"
            v-for="har in state.selectedCbEd.characteristic"
            :key="har"
            :data-testid="`${props.dataTestid}-Characteristic-Table`"
          >
            <span
              class="short-information__characteristic-title"
              :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
            >
              {{ har?.name }}({{ har.ez }})
            </span>
            <span
              class="short-information__characteristic-items"
              :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
              >{{ har?.znach }}
            </span>
          </div>
        </div>
      </div>
      <div
        v-if="state.selectedCbEd.parametrs"
        class="short-information__category"
        :data-testid="`${props.dataTestid}-Parameters-Category`"
      >
        <h4
          class="short-information__category-title"
          :data-testid="`${props.dataTestid}-Parameters-Title`"
        >
          Параметры
        </h4>
        <div
          class="short-information__characteristic-border"
          :data-testid="`${props.dataTestid}-Parameters-Border`"
        >
          <div
            class="short-information__characteristic"
            v-for="par in state.selectedCbEd.parametrs"
            :key="par"
            :data-testid="`${props.dataTestid}-Parameters-Table`"
          >
            <span
              class="short-information__characteristic-title"
              :data-testid="`${props.dataTestid}-ParametersTable-Title`"
              >{{ par?.name }} ({{ par?.ez }})
            </span>
            <span
              class="short-information__characteristic-items"
              :data-testid="`${props.dataTestid}-ParametersTable-Items`"
              >{{ par?.znach }}
            </span>
          </div>
        </div>
      </div>
      <div
        class="short-information__category"
        :data-testid="`${props.dataTestid}-Description-Category`"
      >
        <h4
          class="short-information__category-title"
          :data-testid="`${props.dataTestid}-DescriptionCategory-Title`"
        >
          Описание / Примечание
        </h4>
        <YTextarea
          :data-testid="`${props.dataTestid}-DescriptionTextarea`"
          maxlength="250"
          readonly
          title="Описание"
          placeholder="Отсутствует"
          v-model="state.selectedCbEd.description"
        />
      </div>
      <Accessory
        :data-testid="`${props.dataTestid}-Accessory`"
        :items="state.getAccessoryFields"
        v-if="checkIsArrayExist(Object.values(state.getAccessoryFields))"
      />
      <YButton
        :data-testid="`${props.dataTestid}-CostButton`"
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
import Specification from '@/components/Specification/Specification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { onMounted, reactive, ref, watchEffect, watch } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import {
  ActionEntityTypes,
  IzdType,
  ModuleInclude,
  openInNewTab
} from '@sep-erp-server/zod-shared';
import { IModalCbedProps } from '@/components/CbEd/interfaces/interfaces';
import Accessory from '@/components/Accessory/Accessory';
import { checkIsArrayExist } from '@/utils';
import ModalLoader from '@/UI/ModalLoader.vue';
import { useRouter } from 'vue-router';

const cbedStore = useCbedStore();
const router = useRouter();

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
  const route = router.resolve({
    name: 'cbed-edit',
    params: {
      copy: 'false',
      id: state.selectedCbEd.id
    }
  });
  openInNewTab(route.fullPath);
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

const updateCbedForModal = async (): Promise<void> => {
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
};

watch(
  () => props.open,
  async () => {
    if (!props.id) return (state.openModal = false);
    state.openModal = props.open;
    await updateCbedForModal();
  }
);

watchEffect(() => {
  if (!state.selectedCbEd) return;
  const { cbed, products } = state.selectedCbEd;
  state.getAccessoryFields = { cbeds: cbed, products };
});

onMounted(async () => {
  if (!props.id) return (state.openModal = false);

  if (!props.open) {
    state.openModal = true;
  }
  await updateCbedForModal();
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
