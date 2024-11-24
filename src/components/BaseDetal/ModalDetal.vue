<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <section
          class="short-information"
          v-if="!isEmptyF(state.getOneSelectDetal)"
        >
          <h3 class="short-information__headings">
            Краткая Информация о детали
          </h3>
          <div class="short-information__information">
            <span class="short-information__information-title"
              >Наименование:
            </span>
            <span>{{ state.getOneSelectDetal.name }}</span>
            <YCopyIcon :content="state.getOneSelectDetal.name" />
          </div>
          <div class="short-information__information">
            <span class="short-information__information-title">
              Обозначение:
            </span>
            <span> {{ state.getOneSelectDetal.designation }}</span>
            <YCopyIcon :content="state.getOneSelectDetal.designation" />
          </div>
          <h4
            v-if="state.getOneSelectDetal.documents.length"
            class="short-information__category-title short-information__media"
          >
            Медиа файлы
          </h4>
          <MediaSlider
            v-if="
              state.getOneSelectDetal.documents &&
              state.getOneSelectDetal.documents.length
            "
            :data="state.getOneSelectDetal.documents"
            :key="state.getOneSelectDetal.documents"
            ref="mediaSliderRef"
          />
          <TableDocument
            title="Документы"
            :documents="state.getOneSelectDetal.documents"
            :key="state.getOneSelectDetal.id"
            class="short-information__document"
            :changeSlide="changeSlide"
          />
          <div class="short-information__btns">
            <YButton
              v-if="state.getOneSelectDetal"
              type="outline"
              @click="openInNewTabHandle"
            >
              Полная информация
            </YButton>
            <YButton
              @click="showTechProcess"
              type="outline"
              v-if="state.getOneSelectDetal?.techProcesses"
            >
              Технологический процесс
            </YButton>
            <YButton v-else type="outline" @click="createTechProcess">
              Добавить технологический процесс
            </YButton>
            <YButton
              type="outline"
              class="short-information__btns-icon"
              @click="open3dGNodes"
            >
              <YIcon name="external-link" />
            </YButton>
          </div>
          <div class="short-information__category">
            <h4 class="short-information__category-title">Характеристики</h4>
            <div class="short-information__characteristic-border">
              <div
                class="short-information__characteristic short-information__characteristic_har"
              >
                <span class="short-information__characteristic-title"
                  >Масса(кг):</span
                >
                <span class="short-information__characteristic-items">
                  {{ state.getOneSelectDetal.characteristic[0].znach }}
                </span>
              </div>
              <div
                class="short-information__characteristic short-information__characteristic_har"
              >
                <span class="short-information__characteristic-title">
                  Материал:
                </span>
                <span class="short-information__characteristic-items">
                  {{ state.mat_zag ? state.mat_zag.name : '' }}
                </span>
              </div>
              <div
                class="short-information__characteristic short-information__characteristic_har"
              >
                <span class="short-information__characteristic-title">
                  Масса заготовки(кг):</span
                >
                <span class="short-information__characteristic-items">
                  {{ state.getCharacteristics.mass }}
                </span>
              </div>
              <div
                class="short-information__characteristic short-information__characteristic_har"
                v-if="state.getCharacteristics"
              >
                <div
                  class="short-information__characteristic-title short-information__characteristic-title_table"
                >
                  Характеристики заготовки:
                </div>
                <div class="short-information__characteristic-table">
                  <TableZag :characteristics="state.getCharacteristics" />
                </div>
              </div>
              <div
                class="short-information__characteristic short-information__characteristic_har"
              >
                <span class="short-information__characteristic-title">
                  Норма времени изготовления общая(н.ч.):</span
                >
                <span class="short-information__characteristic-items">
                  {{ state.generateTime }}</span
                >
              </div>
            </div>
          </div>
          <div class="short-information__category">
            <h4 class="short-information__category-title">
              Описание / Примечание
            </h4>
            <YTextarea
              class="initial"
              maxlength="250"
              disabled
              title="Описание"
              placeholder="Введите примечание"
              v-model="state.getOneSelectDetal.description"
            />
          </div>
          <Accessory :items="state.getOneSelectDetal" />
          <YButton
            class="short-information__btn-last"
            size="small"
            type="outline"
            disabled
            >Себестоимость</YButton
          >
        </section>
      </div>
    </div>
  </div>
  <ModalTechProcess
    v-if="state.techProcessIsShow"
    :key="state.techProcessKey"
    :entity-id="state.getOneSelectDetal.id"
    :entity-type="IzdType.detal"
    :documents="state.getOneSelectDetal.documents"
    @unmount="unmount_tech_process"
    :techProcessID="state.techProcess?.id"
  />
  <D3Nodes
    :key="state.d3_key"
    :id_object="props.id"
    :type_object="IzdType.detal"
    v-if="state.d3_key"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать" выбрал изделие и далее дважды кликнул на ячейку с типом "Д" в столбце "Наименование СБ или детали"
 */

import { isEmpty, random } from 'lodash';
import D3Nodes from '@/components/D3Nodes';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import TableZag from '@/components/Metalloworking/TableZag';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import { computed, onMounted, reactive, ref } from 'vue';
import { useModal } from '@/extensions/use-modal';
import {
  IzdType,
  ModuleInclude,
  openInNewTab
} from '@sep-erp-server/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { IModalDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import Accessory from '@/components/Accessory/Accessory.vue';

const detalStore = useDetalStore();

const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalDetalProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  mat_zag: null,
  generateTime: null,

  show_node_modal: false,
  key_node_modal: random(1, 999),

  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  techProcess: null,
  loader: false,
  materialList: [],
  listDetal: [],
  listCbed: [],

  d3_key: null,
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  getCharacteristics: computed(
    () => detalStore.getOneSelectDetal.workpiece_characterization
  )
});

const mediaSliderRef = ref(null);

const unmount_tech_process = async tp => {
  if (!tp?.id) return false;

  await setDetal(props.id);
  if (tp && tp.id) {
    state.techProcess = tp;
    state.techProcess.operations = tp.opers;
  }

  if (!tp.id || !tp.opers.length) return false;
  tp.opers.forEach(op => {
    state.generateTime =
      Number(op.preTime) + Number(op.helperTime) + Number(op.mainTime);
  });
};

const openInNewTabHandle = () => {
  openInNewTab(`/detal/edit/false/${state.getOneSelectDetal?.id}`);
};

const createTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const showModalNode = () => {
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const isEmptyF = obj => {
  return isEmpty(obj);
};

const open3dGNodes = () => {
  state.d3_key = random(1, 999);
};

const setDetal = async _id => {
  const getDetal = await detalStore.getOneDetal({
    id: _id,
    modelsInclude: [
      ModuleInclude.material,
      ModuleInclude.document,
      ModuleInclude.cbed,
      ModuleInclude.product
    ]
  });
  if (isEmpty(getDetal)) return destroyModalF();
  detalStore.addOneSelectDetal(getDetal);

  state.loader = false;
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

onMounted(async () => {
  if (!props.id) return destroyModalF();
  await setDetal(props.id);

  state.getOneSelectDetal.materials.forEach(element => {
    if (element.id == state.getOneSelectDetal.mat_zag) state.mat_zag = element;
  });
  const prs = state.getOneSelectDetal.parametrs;
  state.generateTime =
    Number(prs.preTime.znach) +
    Number(prs.helperTime.znach) +
    Number(prs.mainTime.znach);

  state.loader = true;

  const { techProcesses } = await detalStore.getOneDetalTechProcess(props.id);
  if (techProcesses) state.techProcess = techProcesses;

  state.loader = false;
});

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__characteristic_har:not(:last-child) {
  border-bottom: 0.5px solid var(--grey3);
}

.short-information__characteristic-title {
  display: grid;
  align-content: center;
  height: 100%;
}

.short-information__characteristic-items {
  word-break: break-all;
  padding: 8px 11.5px;
}

.short-information__characteristic-table {
  padding: 8px 20px;
}
</style>
