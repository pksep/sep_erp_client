<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
          <YScroll :style="{height: '100vh' }">
          <section class="short-information" v-if="state.selectedProduct">
            <h3 class="short-information__headings">
              Краткая информация о изделии
            </h3>
            <div class="short-information__information">
              <span class="short-information__information-title"
                >Наименование:
              </span>
              <span>{{ state.selectedProduct.name }}</span>
            </div>
            <div class="short-information__information">
              <span class="short-information__information-title"
                >Артикул:
              </span>
              <span>{{ state.selectedProduct.articl }}</span>
            </div>
            <h4
              v-if="state.selectedProduct.documents.length"
              class="short-information__category-title short-information__media"
            >
              Медиа файлы
            </h4>
            <MediaSlider
              v-if="state.selectedProduct.documents.length"
              :data="state.selectedProduct.documents"
              :key="state.selectedProduct.documents"
            />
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
              <YButton type="outline">
                <YIcon name="external-link" />
              </YButton>
            </div>
            <Specification
              title="Спецификация Изделия"
              :isShortInformation="true"
              :key="state.selectedProduct.id"
              :tableSpecification="state.tableSpecification"
              :izd="state.selectedProduct"
              type-izd="izd"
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
                    >{{ par?.name }}({{ par?.ez }}):
                  </span>
                  <span class="short-information__characteristic-items"
                    >{{ par?.znach }}
                  </span>
                </div>
              </div>
            </div>
            <TableDocument
              title="Документы"
              :documents="state.selectedProduct.documents"
              :key="state.selectedProduct.id"
              class="short-information__document"
            />

            <!--
          <NodeParent
            v-if="state.selectedProduct && state.nodeModalActive"
            :izd="state.selectedProduct"
            :key="state.keyNodeModal"
            :no_show_det="'true'"
            :no_show_cb="'true'"
            :css="'full'"
            :title="' '"
          />
          -->

            <div class="short-information__category">
              <h4 class="short-information__category-title">
                Описание / Примечание
              </h4>
              <YTextarea
                class="short-information__textarea"
                maxlength="250"
                title="Описание"
                placeholder="Введите примечание"
                :value="state.selectedProduct.description"
              />
            </div>
            <div class="short-information__btns-last">
              <YButton size="small" type="outline" @click="showModalNode"
                >Принадлежность
              </YButton>
              <YButton size="small" type="outline">Себестоимость</YButton>
            </div>
          </section>
        </YScroll>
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
//import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import Specification from '@/components/Specification/Specification';
import { onMounted, reactive, watch } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useProductStore } from '@/stores/product';
import { ModuleInclude } from '@/utils/enums/common';
import { openInNewTab } from '@/utils/methods';
import { IModalProductProps } from '@/components/BaseProduct/interfaces/interfaces';
import { IzdType } from '../BaseDetal/interfaces/interfaces';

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
  nodeModalActive: false,
  keyNodeModal: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],
  tableSpecification: [],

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

watch(
  () => [state.listCbed, state.listDetal, state.listPokDet, state.materialList],
  () => {
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: state.listCbed,
        detal: state.listDetal,
        pokDet: state.listPokDet,
        material: state.materialList
      }
    });
  }
);
</script>

<style scoped>
.short-information {
  display: grid;
  padding: 30px;
  overflow: scroll;
  gap: 20px;
  overflow-x: hidden;
}

.short-information__headings {
  font-size: 20px;
  margin: 0;
  margin-bottom: 5px;
  font-weight: bold;
}

.short-information__information {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;
  margin-top: -10px;
  & span {
    font-size: 18px;
  }
  & .short-information__information-title {
    color: var(--text-blue);
  }
}

.short-information__category {
  display: grid;
  gap: 15px;
}

.short-information__category-title {
  font-size: 18px;
  margin: 0;
  font-weight: 400;
}

.short-information__media {
    margin-bottom: -5px;
}

.short-information__characteristic-border {
  border: 0.5px solid var(--grey3);
  border-radius: 15px;
}

.short-information__characteristic_har {
  &:first-child {
    border-bottom: 0.5px solid var(--grey3);
  }
}

.short-information__characteristic {
  display: grid;
  grid-template-columns: 0.5fr 0.5fr;
  align-items: center;
  &:first-child .short-information__characteristic-title {
    border-top-left-radius: 15px;
  }
  &:last-child .short-information__characteristic-title {
    border-bottom-left-radius: 15px;
  }
  & .short-information__characteristic-title {
    padding: 8px 11.5px;
    background: var(--blue9);
    font-size: 14px;
    border-right: 0.5px solid var(--grey3);
    font-weight: bold;
    color: #1d2433;
  }
  & .short-information__characteristic-items {
    justify-self: center;
  }
}

.short-information__btns {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: auto auto min-content;
  gap: 10px;
  margin-top: -5px;
  .button-yui-kit {
    justify-content: center;
  }
}

.short-information__btns-last {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min-content auto;
  column-gap: 10px;
  margin-top: -5px;
  justify-items: start;
}

.short-information__textarea {
  --white: #f8f9fd;
}
</style>
