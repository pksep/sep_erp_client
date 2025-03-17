<template>
  <div class="right-menu-modal" data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalComplect-LeftOverlay"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalComplect-RightContent">
      <div :style="hiddens" data-testid="ModalComplect-Hiddens">
        <div
          class="table_block"
          v-if="!state.loader && state.entity"
          data-testid="ModalComplect-TableBlock"
        >
          <div id="spec_table" data-testid="ModalComplect-SpecTable">
            <div class="head_block" data-testid="ModalComplect-HeadBlock">
              <div
                class="img_main_bloc"
                data-testid="ModalComplect-ImgMainBloc"
              >
                <img
                  class="img_main"
                  v-if="state.entity?.ava_path"
                  :src="PATH_TO_FILE_CDN + state.entity?.ava_path"
                  data-testid="ModalComplect-ImgMain"
                />
                <img
                  class="img_main"
                  v-else
                  src="@/assets/img/not_fount_img.jpg"
                  data-testid="ModalComplect-ImgMainNotFound"
                />
              </div>
              <div
                class="description_main_bloc"
                data-testid="ModalComplect-DescriptionMainBloc"
              >
                <div data-testid="ModalComplect-DescriptionMain">
                  <h3 data-testid="ModalComplect-ProductName">
                    Наименование:
                    <strong npo-copy>{{ state.entity.name }}</strong>
                  </h3>
                  <h3 data-testid="ModalComplect-ProductDesignation">
                    Обозначение:
                    <strong npo-copy>{{ state.entity.designation }}</strong>
                  </h3>
                </div>
                <button
                  style="width: 100%"
                  class="btn"
                  id="button"
                  @click="printPage"
                  data-testid="ModalComplect-PrintButton"
                >
                  На печать
                </button>
              </div>
            </div>
            <hr />

            <h3 class="center" data-testid="ModalComplect-CbedsTitle">
              Сборочная единицы ({{ state.cbeds.length }})
            </h3>
            <table data-testid="ModalComplect-CbedsTable">
              <thead data-testid="ModalComplect-CbedsTableHead">
                <tr>
                  <th data-testid="ModalComplect-CbedsTableHead-Number">№</th>
                  <th data-testid="ModalComplect-CbedsTableHead-Photo">Фото</th>
                  <th data-testid="ModalComplect-CbedsTableHead-Designation">
                    Обозначение
                  </th>
                  <th data-testid="ModalComplect-CbedsTableHead-Name">
                    Наименование СБ
                  </th>
                  <th data-testid="ModalComplect-CbedsTableHead-Count">
                    Кол-во
                  </th>
                  <th data-testid="ModalComplect-CbedsTableHead-Needs">
                    Потребность
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalComplect-CbedsTableBody">
                <tr
                  v-for="(cbed, inx) of state.cbeds"
                  :key="cbed.id"
                  class="td-row"
                  :data-testid="`ModalComplect-CbedsTableRow${cbed.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalComplect-CbedsTableBody-Number${cbed.id}`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-CbedsTableBody-Photo${cbed.id}`"
                  >
                    <img
                      class="img_preload"
                      v-if="isImage(cbed?.ava_path)"
                      :src="PATH_TO_FILE_CDN + cbed.ava_path"
                      :data-testid="`ModalComplect-CbedsTableBody-PhotoImage${cbed.id}`"
                    />
                    <img
                      class="img_preload"
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                      :data-testid="`ModalComplect-CbedsTableBody-PhotoNotFound${cbed.id}`"
                    />
                  </td>
                  <td
                    :data-testid="`ModalComplect-CbedsTableBody-Designation${cbed.id}`"
                  >
                    {{ cbed.designation }}
                  </td>
                  <td
                    @click="showInformIzdel(cbed.id, IzdType.cbed)"
                    :data-testid="`ModalComplect-CbedsTableBody-Name${cbed.id}`"
                  >
                    {{ cbed.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-CbedsTableBody-CountNeeds${cbed.id}`"
                  >
                    {{ cbed.count_to_needs }}
                  </td>
                  <td
                    class="center"
                    v-show="cbed?.rowColumn"
                    :rowspan="cbed?.rowColumn"
                    :data-testid="`ModalComplect-CbedsTableBody-commonNeeds${cbed.id}`"
                  >
                    {{ cbed.commonNeeds }}
                  </td>
                  <!-- Потребность -->
                </tr>
              </tbody>
            </table>

            <h3 class="center" data-testid="ModalComplect-DetalsTitle">
              Детали ({{ state.detals.length }})
            </h3>
            <table data-testid="ModalComplect-DetalsTable">
              <thead data-testid="ModalComplect-DetalsTableHead">
                <tr>
                  <th data-testid="ModalComplect-DetalsTableHead-Number">№</th>
                  <th data-testid="ModalComplect-DetalsTableHead-CbedPhoto">
                    Фото СБ
                  </th>
                  <th
                    data-testid="ModalComplect-DetalsTableHead-CbedDesignation"
                  >
                    Обозначение СБ
                  </th>
                  <th data-testid="ModalComplect-DetalsTableHead-Photo">
                    Фото
                  </th>
                  <th data-testid="ModalComplect-DetalsTableHead-Designation">
                    Обозначение
                  </th>
                  <th data-testid="ModalComplect-DetalsTableHead-Name">
                    Наименование
                  </th>
                  <th
                    class="min_width-120"
                    data-testid="ModalComplect-DetalsTableHead-Zag"
                  >
                    Заготовка
                  </th>
                  <th
                    data-testid="ModalComplect-DetalsTableHead-WorkpieceCharacterization"
                  >
                    Размер заготовки
                  </th>
                  <th data-testid="ModalComplect-DetalsTableHead-Count">
                    Кол-во
                  </th>
                  <th data-testid="ModalComplect-DetalsTableHead-Need">
                    Потребность
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalComplect-DetalsTableBody">
                <tr
                  v-for="(detal, inx) of state.detals"
                  :key="detal.id"
                  class="td-row"
                  @click="showInformIzdel(detal.id, IzdType.detal)"
                  :data-testid="`ModalComplect-DetalsTableRow${detal.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetalsTableBody-Number${detal.id}`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetalsTableBody-CbedPhoto${detal.id}`"
                  >
                    <img
                      class="img_preload"
                      v-if="isImage(detal?.parent_ava)"
                      :src="PATH_TO_FILE_CDN + detal.parent_ava"
                      :data-testid="`ModalComplect-DetalsTableBody-CbedPhotoImage${detal.id}`"
                    />
                    <img
                      class="img_preload"
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                      :data-testid="`ModalComplect-DetalsTableBody-CbedPhotoNotFound${detal.id}`"
                    />
                  </td>
                  <td
                    :data-testid="`ModalComplect-DetalsTableBody-CbedDesignation${detal.id}`"
                  >
                    {{ detal?.parent_designation || 'нет' }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetalsTableBody-Photo${detal.id}`"
                  >
                    <img
                      class="img_preload"
                      v-if="isImage(detal?.ava_path)"
                      :src="PATH_TO_FILE_CDN + detal.ava_path"
                      :data-testid="`ModalComplect-DetalsTableBody-PhotoImage${detal.id}`"
                    />
                    <img
                      class="img_preload"
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                      :data-testid="`ModalComplect-DetalsTableBody-PhotoNotFound${detal.id}`"
                    />
                  </td>
                  <td
                    class="min_width-120"
                    :data-testid="`ModalComplect-DetalsTableBody-Designation${detal.id}`"
                  >
                    {{ detal.designation }}
                  </td>
                  <td
                    class="min_width-120"
                    :data-testid="`ModalComplect-DetalsTableBody-Name${detal.id}`"
                  >
                    {{ detal.name }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-DetalsTableBody-Zag${detal.id}`"
                  >
                    {{ detal?.zag?.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetalsTableBody-WorkpieceCharacterization${detal.id}`"
                  >
                    <TableZag
                      :characteristics="detal?.workpiece_characterization"
                      :key="detal.id"
                      :data-testid="`ModalComplect-DetalsTableBody-WorkpieceCharacterizationTable${detal.id}`"
                    />
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetalsTableBody-Count${detal.id}`"
                  >
                    {{ detal.count_to_needs }}
                  </td>
                  <td
                    class="center"
                    v-show="detal?.rowColumn"
                    :rowspan="detal?.rowColumn"
                    :data-testid="`ModalComplect-DetalsTableBody-CommonNeeds${detal.id}`"
                  >
                    {{ detal.commonNeeds }}
                  </td>
                  <!-- Потребность -->
                </tr>
              </tbody>
            </table>

            <h3 class="center" data-testid="ModalComplect-BuyMaterialsTitle">
              Покупные материалы ({{ state.materials.two.length }})
            </h3>
            <table data-testid="ModalComplect-BuyMaterialsTable">
              <thead data-testid="ModalComplect-BuyMaterialsTableHead">
                <tr>
                  <th data-testid="ModalComplect-BuyMaterialsTableHead-Number">
                    №
                  </th>
                  <th
                    data-testid="ModalComplect-BuyMaterialsTableHead-Relative-Designation"
                  >
                    Обозначение родителя
                  </th>
                  <th
                    data-testid="ModalComplect-BuyMaterialsTableHead-Relative-Type"
                  >
                    Тип родителя
                  </th>
                  <th data-testid="ModalComplect-BuyMaterialsTableHead-Name">
                    Наименование
                  </th>
                  <th data-testid="ModalComplect-BuyMaterialsTableHead-Count">
                    Кол-во
                  </th>
                </tr>
              </thead>
              <tbody
                v-for="(material, inx) of state.materials.two"
                :key="material.id"
                @click="openMaterial(material.id)"
                class="td-row"
                :data-testid="`ModalComplect-BuyMaterialsTableBody${material.id}`"
              >
                <tr>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-BuyMaterialsTableBody-Number${material.id}`"
                  >
                    {{ inx + 1 }}
                  </td>

                  <td
                    :data-testid="`ModalComplect-BuyMaterialsTableBody-Relative-Designation${material.id}`"
                  >
                    {{ material?.parent_designation }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-BuyMaterialsTableBody-Name-Relative-Type${material.id}`"
                  >
                    {{ $tt(`entityNames.${material.parent_type}`) }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-BuyMaterialsTableBody-Name${material.id}`"
                  >
                    {{ material?.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-BuyMaterialsTableBody-Count${material.id}`"
                  >
                    {{ material.count_to_needs }}
                  </td>
                </tr>
              </tbody>
            </table>

            <h3 class="center" data-testid="ModalComplect-DetailMaterialsTitle">
              Материалы для деталей ({{ state.materials.one.length }})
            </h3>
            <table data-testid="ModalComplect-DetailMaterialsTable">
              <thead data-testid="ModalComplect-DetailMaterialsTableHead">
                <tr>
                  <th
                    data-testid="ModalComplect-DetailMaterialsTableHead-Number"
                  >
                    №
                  </th>
                  <th
                    data-testid="ModalComplect-DetailMaterialsTableHead-Relative-Designation"
                  >
                    Обозначение родителя
                  </th>
                  <th
                    data-testid="ModalComplect-DetailMaterialsTableHead-Relative-Type"
                  >
                    Тип родителя
                  </th>
                  <th data-testid="ModalComplect-DetailMaterialsTableHead-Name">
                    Наименование
                  </th>
                  <th data-testid="ModalComplect-DetailMaterialsTableHead-Mass">
                    кг
                  </th>
                  <th
                    data-testid="ModalComplect-DetailMaterialsTableHead-Length"
                  >
                    м
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalComplect-DetailMaterialsTableBody">
                <tr
                  v-for="(material, inx) of state.materials.one"
                  :key="material.id"
                  @click="openMaterial(material.id)"
                  class="td-row"
                  :data-testid="`ModalComplect-DetailMaterialsTableRow${material.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetailMaterialsTableBody-Number${material.id}`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-BuyMaterialsTableBody-Relative-Designation${material.id}`"
                  >
                    {{ material?.parent_designation }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-BuyMaterialsTableBody-Name-Relative-Type${material.id}`"
                  >
                    {{ $tt(`entityNames.${material.parent_type}`) }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-DetailMaterialsTableBody-Name${material.id}`"
                  >
                    {{ material?.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetailMaterialsTableBody-Mass${material.id}`"
                  >
                    {{ material?.mass || 0 }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-DetailMaterialsTableBody-Length${material.id}`"
                  >
                    {{ material?.len || 0 }}
                  </td>
                </tr>
              </tbody>
            </table>
            <h3
              class="center"
              data-testid="ModalComplect-ConsumableMaterialsTitle"
            >
              Расходные материалы ({{ state.materials.three.length }})
            </h3>
            <table data-testid="ModalComplect-ConsumableMaterialsTable">
              <thead data-testid="ModalComplect-ConsumableMaterialsTableHead">
                <tr>
                  <th
                    data-testid="ModalComplect-ConsumableMaterialsTableHead-Number"
                  >
                    №
                  </th>
                  <th
                    data-testid="ModalComplect-ConsumableMaterialsTableHead-Relative-Designation"
                  >
                    Обозначение родителя
                  </th>
                  <th
                    data-testid="ModalComplect-ConsumableMaterialsTableHead-Relative-Type"
                  >
                    Тип родителя
                  </th>
                  <th
                    data-testid="ModalComplect-ConsumableMaterialsTableHead-Name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalComplect-ConsumableMaterialsTableHead-Count"
                  >
                    Кол-во
                  </th>
                </tr>
              </thead>
              <tbody
                v-for="(material, inx) of state.materials.three"
                :key="material.id"
                @click="openMaterial(material.id)"
                class="td-row"
                :data-testid="`ModalComplect-ConsumableMaterials-TableBody${material.id}`"
              >
                <tr
                  :data-testid="`ModalComplect-ConsumableMaterials-TableRow${material.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalComplect-ConsumableMaterialsTableBody-Number${material.id}`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-ConsumableMaterialsTableBody-Relative-Designation${material.id}`"
                  >
                    {{ material?.parent_designation }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-ConsumableMaterialsTableBody-Name-Relative-Type${material.id}`"
                  >
                    {{ $tt(`entityNames.${material.parent_type}`) }}
                  </td>
                  <td
                    :data-testid="`ModalComplect-ConsumableMaterialsTableBody-Name${material.id}`"
                  >
                    {{ material?.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplect-ConsumableMaterialsTableBody-Count${material.id}`"
                  >
                    {{ material.count_to_needs }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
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
    <Loader v-if="state.loader" data-testid="ModalComplect-Loader" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация"
 */

import print from 'print-js';
import { showMessage } from '@/utils';
import _, { isEmpty, random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import TableZag from '@/components/Metalloworking/TableZag';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';
import { reactive, defineAsyncComponent, onBeforeMount } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';
import { isImage, IzdType } from '@sep-erp-server/zod-shared';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const emits = defineEmits(['unmount']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalComplectProps>(), {});

const state = reactive({
  loader: false,
  parametrsCbed: null,
  cbedModalKey: random(1, 999),
  parametrsDetal: null,
  detalModalKey: random(1, 999),
  materialKey: random(1, 999),
  materialId: null,

  materials: {
    one: [],
    two: [],
    three: []
  },
  cbeds: [],
  detals: [],

  entity: null
});

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);

const printPage = (): void => {
  print({
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['button'],
    documentTitle:
      'Комплектация для "' + props.parametrs?.obj?.name + '"' || '-',
    font_size: '10pt'
  });
};

const showInformIzdel = (id: number, type: IzdType): void => {
  if (!id) return;
  if (type === IzdType.cbed) {
    state.parametrsCbed = id;
    state.cbedModalKey = random(1, 999);
  }

  if (type === IzdType.detal) {
    state.parametrsDetal = id;
    state.detalModalKey = random(1, 999);
  }
};

const openMaterial = (id: number): void => {
  state.materialKey = random(1, 999);
  state.materialId = id;
};

const appendNeeds = (goalArray: any[], targetArray: any[]) => {
  for (const item of goalArray) {
    const find = targetArray.find(entity => entity.id === item.id);
    if (!find) continue;

    find.rowColumn = targetArray.reduce(
      (count, item) => (item.id === find.id ? count + 1 : count),
      0
    );
    find.commonNeeds = item.needs;
  }
};

onBeforeMount(async () => {
  if (isEmpty(props.parametrs)) return destroyModalF('unmount');
  const { obj, type } = props.parametrs;
  if (!obj || !type)
    return showMessage('', 'Не правильно переданы параметры', 'w');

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

  state.loader = true;

  const deepSpetification =
    type === IzdType.cbed
      ? await cbedStore.getAllChildrensListCbedGraph({
          cbed_id: obj.id,
          ...incldes
        })
      : await productStore.getAllChildrensListProductGraph({
          product_id: obj.id,
          ...incldes
        });

  state.loader = false;

  if (!deepSpetification) return showMessage('', 'Произошла ошибка', 'w');

  state.entity = deepSpetification;

  state.cbeds = deepSpetification.cbedGraph;
  state.detals = deepSpetification.detalsGraph.map(detal => {
    const findMaterial = deepSpetification.materialGraph.find(
      material => material.id === detal.mat_zag
    );
    if (findMaterial) {
      detal.zag = findMaterial;
      const { workpiece_characterization } = detal;
      findMaterial.mass =
        (findMaterial?.mass || 0) + workpiece_characterization.mass / 100;
      findMaterial.mass = _.round(findMaterial.mass, 2);

      findMaterial.len = findMaterial.len =
        (findMaterial?.len || 0) + workpiece_characterization.length / 100;

      findMaterial.len = _.round(findMaterial.len, 2);
    }

    const findParent = deepSpetification.cbedGraph.find(
      cbed => cbed.id === detal.parent_id
    );
    if (findParent) detal.parent_ava = findParent.ava_path;

    return detal;
  });

  appendNeeds(deepSpetification.unicalDetalNeeds, state.detals);
  appendNeeds(deepSpetification.unicalCbedNeeds, state.cbeds);

  state.materials.one = deepSpetification.materialGraph.filter(
    material => material.instance_type == 1
  );
  state.materials.two = deepSpetification.materialGraph.filter(
    material => material.instance_type == 2
  );
  state.materials.three = deepSpetification.materialGraph.filter(
    material => material.instance_type == 3
  );
});
</script>

<style scoped>
.head_block {
  height: 300px;
  display: flex;
  width: 100%;
  flex-direction: row;
}
.img_main_bloc {
  width: 50%;
}
.description_main_bloc {
  width: 45%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  z-index: 1;
  margin-left: 50px;
  justify-content: space-between;
  margin-bottom: 4px;
}
.description_main_bloc h3 {
  font-size: 18px;
  background: white;
  padding: 1px;
}
.img_main {
  height: 300px;
  position: absolute;
  top: 0;
  left: 0;
}
table,
.table_block {
  width: 99%;
}
.table_block {
  flex-direction: column;
}
.img_preload {
  max-width: 100px;
  max-height: 100px;
  border-radius: 2px;
  margin-right: 10px;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 60%;
}
.left-block-modal {
  width: 40%;
  height: 10000px;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1%;
  }
  to {
    width: 60%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 40%;
  }
}

.flex {
  align-items: center;
}
</style>
