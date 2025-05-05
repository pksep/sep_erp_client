<template>
  <YModal
    :open="state.openModal"
    class="modal right-menu-modal"
    @close="closeModal"
  >
    <ModalLoader v-if="state.loader" />
    <div v-else>
      <div id="modal_complect">
        <h3 class="modal-complect__title">Полная спецификация</h3>

        <div class="head_block">
          <img
            class="img_main"
            v-if="state.deepSpetification?.ava_path"
            :src="PATH_TO_FILE_CDN + state.deepSpetification?.ava_path"
          />
          <img class="img_main" v-else src="@/assets/img/no-content.png" />
          <div class="description_main_block">
            <div>
              <span class="short-information__information-title"
                >Наименование:
              </span>
              <h3>
                <span>{{ state.deepSpetification.name }}</span>
                <YTooltip
                  size="small"
                  type="black"
                  position="top-right"
                  hint="Копировать"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification.name"
                    :content="state.deepSpetification.name"
                    class="no-print"
                  />
                </YTooltip>
              </h3>
            </div>

            <div v-if="!!state.deepSpetification.designation">
              <span class="short-information__information-title">
                Обозначение:
              </span>
              <h3>
                <span> {{ state.deepSpetification.designation }}</span>
                <YTooltip
                  size="small"
                  type="black"
                  position="top-right"
                  hint="Копировать"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification.designation"
                    :content="state.deepSpetification.designation"
                    class="no-print"
                  />
                </YTooltip>
              </h3>
            </div>

            <YButton
              @click="handlePrint"
              type="primary"
              class="no-print print-button"
            >
              <template #left-icon>
                <YIcon width="16" height="16" name="printer" />
              </template>
              Печать
            </YButton>
          </div>
        </div>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.cbeds.length
          }"
        >
          <template v-slot:summary>
            <h3>Сборочная единица ({{ state.cbeds.length }})</h3>
          </template>

          <div class="modal_complect_accordion__content">
            <table class="table-yui-kit">
              <thead class="table-yui-kit__thead">
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th colored" width="66px">№</th>
                  <th class="table-yui-kit__th colored" width="85px">
                    Тип родителя
                  </th>
                  <th class="table-yui-kit__th colored" width="170px">
                    Изображение родителя
                  </th>
                  <th class="table-yui-kit__th colored" width="140px">
                    Обозначение родителя
                  </th>
                  <th class="table-yui-kit__th colored" width="85px">
                    Кол-во по родителю
                  </th>
                  <th class="table-yui-kit__th colored" width="325px">Фото</th>
                  <th class="table-yui-kit__th colored" width="240px">
                    Обозначение
                  </th>
                  <th class="table-yui-kit__th colored" width="475px">
                    Наименование СБ
                  </th>

                  <th class="table-yui-kit__th colored">Потребность</th>
                </tr>
              </thead>
              <tbody class="table-yui-kit__tbody">
                <template v-for="(cbed, inx) of state.cbeds" :key="cbed.id">
                  <tr
                    v-for="(parent, parentIndex) in cbed.parents"
                    :key="parent.id"
                    class="table-yui-kit__tr"
                    @click="showInformIzdel(cbed.id, ActionEntityTypes.cbed)"
                    :data-testid="`ModalComplect-CbedsTableRow${cbed.id}-${parentIndex}`"
                  >
                    <td
                      v-if="parentIndex === 0"
                      :rowspan="cbed.parents.length"
                      class="table-yui-kit__td"
                    >
                      {{ inx + 1 }}
                    </td>

                    <td class="table-yui-kit__td center extra-small-padding">
                      {{ $tt(`entityNames.${parent.parent_type}`) }}
                    </td>

                    <td class="table-yui-kit__td center extra-small-padding">
                      <div>
                        <img
                          class="img_preload"
                          v-if="isImage(parent?.parent_ava)"
                          :src="PATH_TO_FILE_CDN + parent.parent_ava"
                        />
                        <img
                          class="img_preload"
                          v-else
                          src="@/assets/img/no-content-middle.png"
                        />
                      </div>
                    </td>

                    <td class="table-yui-kit__td left">
                      {{ parent?.parent_designation || 'нет' }}
                    </td>

                    <td class="table-yui-kit__td center">
                      {{ parent.needsByParent }}
                    </td>

                    <template v-if="parentIndex === 0">
                      <td
                        class="table-yui-kit__td extra-small-padding"
                        :rowspan="cbed.parents.length"
                      >
                        <div>
                          <img
                            class="img_preload"
                            v-if="isImage(cbed?.ava_path)"
                            :src="PATH_TO_FILE_CDN + cbed.ava_path"
                          />
                          <img
                            class="img_preload"
                            v-else
                            src="@/assets/img/not_fount_img.jpg"
                          />
                        </div>
                      </td>

                      <td
                        class="table-yui-kit__td left"
                        :rowspan="cbed.parents.length"
                      >
                        {{ cbed.designation }}
                      </td>

                      <td
                        class="table-yui-kit__td left"
                        :rowspan="cbed.parents.length"
                      >
                        {{ cbed.name }}
                      </td>

                      <td
                        class="table-yui-kit__td center"
                        :rowspan="cbed?.rowColumn"
                        :data-testid="`ModalComplect-CbedsTableBody-commonNeeds${cbed.id}`"
                      >
                        {{ cbed.commonNeeds }}
                      </td>
                    </template>

                    <template v-else>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.detals.length
          }"
        >
          <template v-slot:summary>
            <h3>Детали ({{ state.detals.length }})</h3>
          </template>

          <div class="modal_complect_accordion__content">
            <table class="table-yui-kit">
              <thead class="table-yui-kit__thead">
                <tr>
                  <th class="table-yui-kit__th colored" width="66px">№</th>
                  <th class="table-yui-kit__th colored" width="85px">
                    Тип родителя
                  </th>
                  <th class="table-yui-kit__th colored" width="170px">
                    Изображение родителя
                  </th>
                  <th class="table-yui-kit__th colored" width="140px">
                    Обозначение родителя
                  </th>
                  <th class="table-yui-kit__th colored" width="85px">
                    Кол-во по родителю
                  </th>
                  <th class="table-yui-kit__th colored" width="170px">Фото</th>
                  <th class="table-yui-kit__th colored" width="120px">
                    Обозначение
                  </th>
                  <th class="table-yui-kit__th colored" width="205px">
                    Наименование детали
                  </th>
                  <th class="table-yui-kit__th colored" width="220px">
                    Материал заготовки
                  </th>
                  <th
                    class="table-yui-kit__th colored table-in-column"
                    width="270px"
                  >
                    Размер заготовки
                  </th>

                  <th class="table-yui-kit__th colored" width="105px">
                    Потребность
                  </th>
                </tr>
              </thead>

              <tbody class="table-yui-kit__tbody">
                <template v-for="(detal, inx) of state.detals" :key="detal.id">
                  <tr
                    v-for="(parent, parentIndex) in detal.parents"
                    :key="parent.id"
                    class="table-yui-kit__tr"
                    @click="showInformIzdel(detal.id, ActionEntityTypes.detal)"
                    :data-testid="`ModalComplect-DetalsTableRow${detal.id}-${parentIndex}`"
                  >
                    <td
                      v-if="parentIndex === 0"
                      :rowspan="detal.parents.length"
                      class="table-yui-kit__td"
                    >
                      {{ inx + 1 }}
                    </td>
                    <td class="table-yui-kit__td center extra-small-padding">
                      {{ $tt(`entityNames.${parent.parent_type}`) }}
                    </td>

                    <td class="table-yui-kit__td center extra-small-padding">
                      <div>
                        <img
                          class="img_preload"
                          v-if="isImage(parent?.parent_ava)"
                          :src="PATH_TO_FILE_CDN + parent.parent_ava"
                        />
                        <img
                          class="img_preload"
                          v-else
                          src="@/assets/img/no-content-middle.png"
                        />
                      </div>
                    </td>
                    <td class="table-yui-kit__td left">
                      {{ parent?.parent_designation || 'нет' }}
                    </td>
                    <td class="table-yui-kit__td center">
                      {{ parent.needsByParent }}
                    </td>

                    <template v-if="parentIndex === 0">
                      <td
                        class="table-yui-kit__td extra-small-padding"
                        :rowspan="detal.parents.length"
                      >
                        <div>
                          <img
                            class="img_preload"
                            v-if="isImage(detal?.ava_path)"
                            :src="PATH_TO_FILE_CDN + detal.ava_path"
                          />
                          <img
                            class="img_preload"
                            v-else
                            src="@/assets/img/not_fount_img.jpg"
                          />
                        </div>
                      </td>
                      <td
                        :rowspan="detal.parents.length"
                        class="table-yui-kit__td left"
                      >
                        {{ detal.designation }}
                      </td>
                      <td
                        :rowspan="detal.parents.length"
                        class="table-yui-kit__td left"
                      >
                        {{ detal.name }}
                      </td>
                      <td
                        :rowspan="detal.parents.length"
                        class="table-yui-kit__td left"
                      >
                        {{ detal?.zag?.name }}
                      </td>
                      <td
                        :rowspan="detal.parents.length"
                        class="table-yui-kit__td center small-padding"
                      >
                        <TableZag
                          :characteristics="detal?.workpiece_characterization"
                          :key="detal.id"
                          :data-testid="`ModalComplect-DetalsTableBody-WorkpieceCharacterizationTable${detal.id}`"
                        />
                      </td>
                      <td
                        :rowspan="detal.parents.length"
                        class="table-yui-kit__td center"
                      >
                        {{ detal.commonNeeds || 1 }}
                      </td>
                    </template>
                    <template v-else>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                      <td style="display: none"></td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.two.length
          }"
        >
          <template v-slot:summary>
            <h3>Покупные материалы ({{ state.materials.two.length }})</h3>
          </template>

          <div class="modal_complect_accordion__content">
            <table class="table-yui-kit">
              <thead class="table-yui-kit__thead">
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th colored" width="66px">№</th>
                  <th class="table-yui-kit__th colored" width="1118px">
                    Наименование
                  </th>
                  <th class="table-yui-kit__th colored" width="260px">
                    Кол-во
                  </th>
                </tr>
              </thead>

              <tbody class="table-yui-kit__tbody">
                <tr
                  class="table-yui-kit__tr"
                  v-for="(material, inx) of state.materials.two"
                  :key="material.id"
                  @click="openMaterial(material.id)"
                >
                  <td class="table-yui-kit__td">{{ inx + 1 }}</td>
                  <td class="table-yui-kit__td left">{{ material?.name }}</td>
                  <td class="table-yui-kit__td">{{ material.count_to_obj }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.one.length
          }"
        >
          <template v-slot:summary>
            <h3>Материалы для деталей ({{ state.materials.one.length }})</h3>
          </template>

          <div class="modal_complect_accordion__content">
            <table class="table-yui-kit">
              <thead class="table-yui-kit__thead">
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th colored" width="66px">№</th>
                  <th class="table-yui-kit__th colored" width="1118px">
                    Наименование
                  </th>
                  <th class="table-yui-kit__th colored" width="130px">кг</th>
                  <th class="table-yui-kit__th colored" width="130px">м</th>
                </tr>
              </thead>

              <tbody class="table-yui-kit__tbody">
                <tr
                  class="table-yui-kit__tr"
                  v-for="(material, inx) of state.materials.one"
                  :key="material.id"
                  @click="openMaterial(material.id)"
                >
                  <td class="table-yui-kit__td">{{ inx + 1 }}</td>
                  <td class="table-yui-kit__td left">{{ material?.name }}</td>
                  <td class="table-yui-kit__td">{{ material?.mass || 0 }}</td>
                  <td
                    class="table-yui-kit__td"
                    @click="
                      showInformIzdel(material.id, ActionEntityTypes.cbed)
                    "
                  >
                    {{ material?.len || 0 }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.three.length
          }"
        >
          <template v-slot:summary>
            <h3>Расходные материалы ({{ state.materials.three.length }})</h3>
          </template>

          <div class="modal_complect_accordion__content">
            <table class="table-yui-kit">
              <thead class="table-yui-kit__thead">
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th colored" width="66px">№</th>
                  <th class="table-yui-kit__th colored" width="1118px">
                    Наименование
                  </th>
                  <th class="table-yui-kit__th colored" width="260px">
                    Кол-во
                  </th>
                </tr>
              </thead>

              <tbody class="table-yui-kit__tbody">
                <tr
                  class="table-yui-kit__tr"
                  v-for="(material, inx) of state.materials.three"
                  :key="material.id"
                  @click="openMaterial(material.id)"
                >
                  <td class="table-yui-kit__td">{{ inx + 1 }}</td>
                  <td class="table-yui-kit__td left">{{ material?.name }}</td>
                  <td class="table-yui-kit__td">{{ material.count_to_obj }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </YAccordion>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
      :is="ModalDetal"
      :data-testid="`ModalComplect-ModalDetal${state.parametrsDetal}`"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      v-if="state.parametrsCbed"
      :is="ModalCbed"
      :data-testid="`ModalComplect-ModalCbed${state.parametrsCbed}`"
    />
    <ModalMaterialInformation
      :key="state.materialKey"
      v-if="state.materialId"
      :id="state.materialId"
      :data-testid="`ModalComplect-ModalMaterialInformation${state.materialId}`"
    />
    <Loader v-if="state.loader" />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация"
 */

import { showMessage } from '@/utils';
import _, { random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import TableZag from '@/components/Metalloworking/TableZag';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';
import { reactive, onMounted } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';
import {
  isImage,
  ActionEntityTypes,
  IzdType
} from '@sep-erp-server/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalCbed from '@/components/CbEd/ModalCbed';
import { printPage } from '@/utils/print';
import ModalLoader from '@/UI/ModalLoader.vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const emit = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalComplectProps>(), {});

const state = reactive({
  openModal: false,
  loader: false,
  parametrsCbed: null,
  cbedModalKey: random(1, 999),
  parametrsDetal: null,
  detalModalKey: random(1, 999),
  materialKey: random(1, 999),
  materialId: null,
  deepSpetification: null,

  materials: {
    one: [],
    two: [],
    three: []
  },
  cbeds: [],
  detals: [],

  entity: null
});

const handlePrint = (): void => {
  printPage('#modal_complect');
};

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => {
    emit('unmount');
  }, 100);
};

const showInformIzdel = (id: number, type: ActionEntityTypes): void => {
  if (!id) return;
  if (type === ActionEntityTypes.cbed) {
    state.parametrsCbed = id;
    state.cbedModalKey = random(1, 999);
  }

  if (type === ActionEntityTypes.detal) {
    state.parametrsDetal = id;
    state.detalModalKey = random(1, 999);
  }
};

const openMaterial = (id: number): void => {
  state.materialKey = random(1, 999);
  state.materialId = id;
};

const appendNeeds = (goalArray: any[], targetArray: any[]) => {
  const resultArray = [];
  const idArray = new Set();
  for (const item of targetArray) {
    if (idArray.has(item.id)) continue;
    const updatedItem = Object.assign({}, item);
    idArray.add(updatedItem.id);

    const duplicateItems = targetArray.filter(
      targetArrayItem => targetArrayItem.id === updatedItem.id
    );

    const relativesIds = new Set();
    const filteredItems = [];

    for (const duplicateItem of duplicateItems) {
      const compositeKey = `${duplicateItem.parent_id}_${duplicateItem.parent_type}`;

      if (relativesIds.has(compositeKey)) {
        const addedDuplicateItemIndex = filteredItems.findIndex(
          filteredItemsItem =>
            filteredItemsItem.parent_id === duplicateItem.parent_id &&
            filteredItemsItem.parent_type === duplicateItem.parent_type
        );

        filteredItems.splice(addedDuplicateItemIndex, 1, {
          ...filteredItems[addedDuplicateItemIndex],
          needs:
            filteredItems[addedDuplicateItemIndex].needs + duplicateItem.needs
        });
      } else {
        relativesIds.add(compositeKey);
        filteredItems.push(duplicateItem);
      }
    }

    updatedItem.rowColumn = filteredItems.length;
    updatedItem.commonNeeds = filteredItems.reduce((prev, current) => {
      return prev + current.needs;
    }, 0);
    updatedItem.parents = filteredItems.map(currentItem => ({
      parent_ava: currentItem.parent_ava,
      needsByParent: currentItem.needs,
      parent_designation: currentItem.parent_designation,
      parent_name: currentItem.parent_name,
      parent_type: currentItem.parent_type,
      parent_id: currentItem.parent_id
    }));
    resultArray.push(updatedItem);
  }
  return resultArray;
};

const filterMaterials = (
  deepSpetification: any,
  instanceType: number
): any[] => {
  const resultMaterials = [];
  const filteredMaterial = deepSpetification.materialGraph.filter(
    material => material.instance_type == instanceType
  );

  for (const material of filteredMaterial) {
    const materialIndex = resultMaterials.findIndex(
      item => item.id === material.id
    );
    if (materialIndex === -1) {
      resultMaterials.push(material);
    } else {
      resultMaterials[materialIndex].needs += material.needs;
    }
  }

  return resultMaterials;
};

onMounted(async () => {
  if (!props.id || !props.type) {
    return showMessage('', 'Не правильно переданы параметры', 'w');
  }

  const incldes = {
    is_appended_materials: true,
    includes_detals: ['materials'],
    attributes: ['id', 'name', 'designation', 'ava_path'],
    attributes_cbeds: ['id', 'name', 'designation', 'ava_path'],
    attributes_detals: [
      'id',
      'name',
      'designation',
      'ava_path',
      'mat_zag',
      'workpiece_characterization'
    ],
    attributes_materials: ['id', 'name', 'instance_type'],
    is_appended_parent_attr: true
  };

  state.openModal = true;

  state.loader = true;

  state.deepSpetification =
    props.type === ActionEntityTypes.cbed
      ? await cbedStore.getAllChildrensListCbed({
          cbed_id: props.id,
          ...incldes
        })
      : await productStore.getAllChildrensListProduct({
          product_id: props.id,
          ...incldes
        });

  if (!state.deepSpetification) {
    state.openModal = false;
    state.loader = false;
    return showMessage('', 'Произошла ошибка', 'w');
  }

  state.cbeds = state.deepSpetification.cbedGraph.map(cbed => {
    if (cbed.parent_type === IzdType.product)
      cbed.parent_ava = state.deepSpetification.ava_path;
    else {
      const findParent = state.deepSpetification.cbedGraph.find(
        cbed => cbed.id === cbed.parent_id
      );
      if (findParent) cbed.parent_ava = findParent.ava_path;
    }

    return cbed;
  });
  state.detals = state.deepSpetification.detalsGraph.map(detal => {
    const findMaterial = state.deepSpetification.materialGraph.find(
      material => material.id === detal.mat_zag
    );
    if (findMaterial) {
      detal.zag = findMaterial;
      const { workpiece_characterization } = detal;
      findMaterial.mass =
        (findMaterial?.mass || 0) + workpiece_characterization?.mass || 0 / 100;
      findMaterial.mass = _.round(findMaterial?.mass || 0, 2);

      findMaterial.len = findMaterial.len =
        (findMaterial?.len || 0) + workpiece_characterization?.length ||
        0 / 100;

      findMaterial.len = _.round(findMaterial.len, 2);
    }

    if (detal.parent_type === IzdType.product)
      detal.parent_ava = state.deepSpetification.ava_path;
    else {
      const findParent = state.deepSpetification.cbedGraph.find(
        cbed => cbed.id === detal.parent_id
      );
      if (findParent) detal.parent_ava = findParent.ava_path;
    }

    return detal;
  });

  state.detals = appendNeeds(
    state.deepSpetification.unicalDetalNeeds,
    state.detals
  );
  state.cbeds = appendNeeds(
    state.deepSpetification.unicalCbedNeeds,
    state.cbeds
  );

  state.materials.one = filterMaterials(state.deepSpetification, 1);
  state.materials.two = filterMaterials(state.deepSpetification, 2);
  state.materials.three = filterMaterials(state.deepSpetification, 3);

  state.loader = false;
});
</script>

<style scoped>
.modal {
  width: 100%;
  height: 100%;
  max-width: 80%;
}

#modal_complect {
  width: 100%;
  padding: 30px;
}

.modal-complect__title {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
}

.head_block {
  margin-top: 20px;
  display: flex;
  gap: 30px;

  & .print-button {
    height: 40px;
  }
}

.description_main_block {
  & > div {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;

    & > span {
      color: var(--text-blue);
    }

    & h3 {
      margin: 0;

      & svg {
        vertical-align: middle;
        margin-left: 10px;
      }
    }

    & span {
      font-size: 18px;
    }
  }

  & :deep(.button-yui-kit) {
    gap: 10px;
  }
}

.modal_complect_accordion {
  background-color: #f8f9fd !important;
  margin-top: 20px;
  &.disabled {
    pointer-events: none;
    padding-bottom: 0 !important;
    & .modal_complect_accordion__content {
      display: none;
    }
  }

  & :deep(.accordion-yui-kit__summary) {
    grid-template-columns: auto;

    & svg {
      position: absolute;
    }
  }

  & :deep(.accordion-yui-kit__summary, .modal_complect_accordion__content) {
    background-color: #f8f9fd;
  }

  h3 {
    margin: 0;
    text-align: center;
    font-size: 16px;
    font-weight: 700;
    line-height: 19.36px;
  }

  .modal_complect_accordion__content {
    width: 100%;
    padding: 0 15px;

    & table {
      width: 100%;
      overflow: hidden;

      & thead {
        position: static;

        & th {
          font-size: 14px;
          height: 66px;
        }
      }

      & tr {
        background: var(--white);

        td {
          &.small-padding {
            padding: 8px;
          }

          &.extra-small-padding {
            padding: 3.9px;
          }

          & > div {
            display: flex;
            justify-content: center;
            align-items: center;
          }
        }

        & > td.left {
          text-align: left;
        }

        & :deep(.table-yui-kit__th) {
          border-radius: 0;
        }

        &:hover {
          background: var(--blue11);

          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr td) {
            background-color: var(--white);
          }
        }
      }
    }
  }
}

.img_main {
  width: 266px;
  height: 220px;
  border-radius: 15px;
  object-fit: contain;
}

.img_preload {
  max-width: 100px;
  max-height: 100px;
  border-radius: 2px;
}

@media print {
  .no-print {
    display: none !important;
  }

  .table-in-column {
    min-width: 250px;
  }
}
</style>
