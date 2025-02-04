<template>
  <div
    class="right-menu-modal informat"
    data-testid="ModalProduct-RightMenuModal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalProduct-LeftOverlay"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalProduct-RightContent">
      <div :style="hiddens" data-testid="ModalProduct-Hiddens">
        <div
          class="right_info_block"
          v-if="state.selectedProduct"
          data-testid="ModalProduct-RightInfoBlock"
        >
          <h3 data-testid="ModalProduct-ShortInfoTitle">
            Краткая Информация о Изделии
          </h3>
          <div
            class="block"
            v-if="state.selectedProduct"
            data-testid="ModalProduct-InfoBlock"
          >
            <p data-testid="ModalProduct-ProductName">
              <strong
                data-testid="ModalProduct-ProductName-Title"
                class="title_span"
                >Наименование: </strong
              ><span
                npo-copy
                npo-copy-content
                data-testid="ModalProduct-ProductNameSpan"
                >{{ state.selectedProduct.name }}</span
              >
            </p>
            <p data-testid="ModalProduct-Article">
              <strong
                data-testid="ModalProduct-ProductName-Title"
                class="title_span"
                >Артикул: </strong
              ><span
                npo-copy
                npo-copy-content
                data-testid="ModalProduct-ArticleSpan"
                >{{ state.selectedProduct.articl }}</span
              >
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.selectedProduct.documents.length"
              :data="state.selectedProduct.documents"
              :key="state.selectedProduct.documents"
              data-testid="ModalProduct-MediaSlider"
            />
            <button
              style="width: 98%"
              v-if="state.selectedProduct"
              @click="openInNewTabHandle"
              class="btn"
              data-testid="ModalProduct-FullInfoButton"
            >
              Полная информация
            </button>
            <div data-testid="ModalProduct-SpecificationBlock">
              <h3 data-testid="ModalProduct-SpecificationTitle">
                Спецификация Изделия
              </h3>
              <TableSpetification
                :key="state.selectedProduct.id"
                :listCbed="state.listCbed"
                :listDetal="state.listDetal"
                :listPokDet="state.listPokDet"
                :materialList="state.materialList"
                :izd="state.selectedProduct"
                :type_izd="'izd'"
                data-testid="ModalProduct-TableSpetification"
              />
            </div>
            <div data-testid="ModalProduct-CharacteristicsBlock">
              <h3 data-testid="ModalProduct-CharacteristicsTitle">
                Характеристики
              </h3>
              <div data-testid="ModalProduct-CharacteristicsList">
                <p
                  v-for="har in state.selectedProduct.characteristic"
                  :key="har"
                  data-testid="ModalProduct-CharacteristicItem"
                >
                  <span npo-copy data-testid="ModalProduct-CharacteristicName"
                    >{{ har?.name }}({{ har?.ez }}):
                  </span>
                  <span
                    style="font-weight: bold"
                    data-testid="ModalProduct-CharacteristicValue"
                    >{{ har?.znach }}
                  </span>
                </p>
              </div>
            </div>
            <div
              v-if="state.selectedProduct.parametrs"
              data-testid="ModalProduct-ParametersBlock"
            >
              <h3 data-testid="ModalProduct-ParametersTitle">Параметры</h3>
              <p
                v-for="par in state.selectedProduct.parametrs"
                :key="par"
                data-testid="ModalProduct-ParameterItem"
              >
                <span npo-copy data-testid="ModalProduct-ParameterName"
                  >{{ par?.name }}({{ par?.ez }}):
                </span>
                <span
                  style="font-weight: bold"
                  data-testid="ModalProduct-ParameterValue"
                  >{{ par?.znach }}
                </span>
              </p>
            </div>
            <div data-testid="ModalProduct-DescriptionBlock">
              <h3 data-testid="ModalProduct-DescriptionTitle">
                Описание / Примечание
              </h3>
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                :value="state.selectedProduct.description"
                data-testid="ModalProduct-DescriptionTextarea"
              >
              </textarea>
            </div>

            <TableDocument
              :title="'Документы'"
              :documents="state.selectedProduct.documents"
              :key="state.selectedProduct.id"
              data-testid="ModalProduct-TableDocument"
            />

            <h3
              class="link_h3"
              @click="showTechProcess"
              v-if="state.selectedProduct?.techProcesses"
              data-testid="ModalProduct-TechProcessLink"
            >
              Технологический процес
              <span
                style="font-size: 12px"
                data-testid="ModalProduct-TechProcessOperationsCount"
              >
                ({{
                  state.selectedProduct?.techProcesses?.operations?.length
                    ? state.selectedProduct.techProcesses.operations.length
                    : 0
                }}
                операции)</span
              >
            </h3>
            <h3
              v-else
              class="link_h3"
              @click="createTechProcess"
              data-testid="ModalProduct-AddTechProcessLink"
            >
              Добавить технологический процесс
            </h3>
            <h3
              class="link_h3"
              @click="showModalNode"
              data-testid="ModalProduct-BelongingLink"
            >
              Принадлежность
            </h3>
            <NodeParent
              v-if="state.selectedProduct && state.show_node_modal"
              :izd="state.selectedProduct"
              :key="state.key_node_modal"
              :no_show_det="'true'"
              :no_show_cb="'true'"
              :css="'full'"
              :title="' '"
              data-testid="ModalProduct-NodeParent"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalTechProcess
    v-if="state.techProcessKey"
    :key="state.techProcessKey"
    :entity-id="state.selectedProduct.id"
    :entity-type="IzdType.product"
    :documents="state.selectedProduct.documents"
    @unmount="unmount_tech_process"
    :techProcessID="state.selectedProduct?.techProcesses?.id"
    :data-testid="`ModalProduct-ModalTechProcess-${state.selectedProduct?.techProcesses?.id}`"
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
import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import TableSpetification from '@/components/CbEd/TableSptification';
import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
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
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  inputs: '',
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedProduct: null,
  show_node_modal: false,
  key_node_modal: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  techProcessKey: null,
  techProcessID: null
});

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

const showModalNode = () => {
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const showTechProcess = () => {
  state.techProcessKey = random(1, 999);
};

onMounted(async () => {
  if (!props.id) {
    return destroyModalF();
  }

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

  if (isEmpty(state.selectedProduct)) return destroyModalF();

  if (state.selectedProduct.materialList)
    state.materialList = state.selectedProduct.materialList;
  if (state.selectedProduct.listPokDet)
    state.listPokDet = state.selectedProduct.listPokDet;
  if (state.selectedProduct.listDetal)
    state.listDetal = state.selectedProduct.listDetal;
  if (state.selectedProduct.listCbed)
    state.listCbed = state.selectedProduct.listCbed;
});
</script>

<style scoped>
.informat {
  z-index: 10;
}
.right-menu-p > input {
  width: 70%;
}
.input_znach {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-direction: column;
}
.input_znach p {
  display: flex;
  justify-content: space-between;
  margin-right: 5px;
  margin-left: 5px;
  margin: 0;
  width: 100%;
}
.select-small {
  font-size: 14px;
  padding: 5px;
  font-weight: bolder;
}
.block p * {
  margin-left: 10px;
}
.block p {
  display: flex;
  justify-content: flex-start;
}
.block p input {
  width: 76%;
}
.select-small {
  width: 100%;
  height: 100%;
  margin: 0;
  border: none;
}
.p-types {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.p-types span:first-child {
  font-weight: bold;
}
</style>
