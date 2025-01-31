<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="table_block" v-if="!state.loader && state.entity">
          <div id="spec_table">
            <div class="head_block">
              <div class="img_main_bloc">
                <img
                  class="img_main"
                  v-if="state.entity?.ava_path"
                  :src="PATH_TO_FILE_CDN + state.entity?.ava_path"
                />
                <img
                  class="img_main"
                  v-else
                  src="@/assets/img/not_fount_img.jpg"
                />
              </div>
              <div class="description_main_bloc">
                <div>
                  <h3>
                    Наименование:
                    <strong npo-copy>{{ state.entity.name }}</strong>
                  </h3>
                  <h3>
                    Обозначение:
                    <strong npo-copy>{{ state.entity.designation }}</strong>
                  </h3>
                </div>
                <button
                  style="width: 100%"
                  class="btn"
                  id="button"
                  @click="printPage"
                >
                  На печать
                </button>
              </div>
            </div>
            <hr />

            <h3 class="center">Сборочная единицы ({{ state.cbeds.length }})</h3>
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Фото</th>
                  <th>Обозначение</th>
                  <th>Наименование СБ</th>
                  <th>Кол-во</th>
                  <th>Потребность</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(cbed, inx) of state.cbeds"
                  :key="cbed.id"
                  class="td-row"
                >
                  <td class="center">{{ inx + 1 }}</td>
                  <td class="center">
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
                  </td>
                  <td>{{ cbed.designation }}</td>
                  <td @click="showInformIzdel(cbed.id, IzdType.cbed)">
                    {{ cbed.name }}
                  </td>
                  <td class="center">{{ cbed.count_to_needs }}</td>
                  <td
                    class="center"
                    v-show="cbed?.rowColumn"
                    :rowspan="cbed?.rowColumn"
                  >
                    {{ cbed.commonNeeds }}
                  </td>
                  <!-- Потребность -->
                </tr>
              </tbody>
            </table>

            <h3 class="center">Детали ({{ state.detals.length }})</h3>
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Фото СБ</th>
                  <th>Обозначение СБ</th>
                  <th>Фото</th>
                  <th>Обозначение</th>
                  <th>Наименование</th>
                  <th class="min_width-120">Заготовка</th>
                  <th>Размер заготовки</th>
                  <th>Кол-во</th>
                  <th>Потребность</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(detal, inx) of state.detals"
                  :key="detal.id"
                  class="td-row"
                  @click="showInformIzdel(detal.id, IzdType.detal)"
                >
                  <td class="center">{{ inx + 1 }}</td>
                  <td class="center">
                    <img
                      class="img_preload"
                      v-if="isImage(detal?.parent_ava)"
                      :src="PATH_TO_FILE_CDN + detal.parent_ava"
                    />
                    <img
                      class="img_preload"
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                    />
                  </td>
                  <td>{{ detal?.parent_designation || 'нет' }}</td>
                  <td class="center">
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
                  </td>
                  <td class="min_width-120">{{ detal.designation }}</td>
                  <td class="min_width-120">{{ detal.name }}</td>
                  <td>{{ detal?.zag?.name }}</td>
                  <td class="center">
                    <TableZag
                      :characteristics="detal?.workpiece_characterization"
                      :key="detal.id"
                    />
                  </td>
                  <td class="center">{{ detal.count_to_needs }}</td>
                  <td
                    class="center"
                    v-show="detal?.rowColumn"
                    :rowspan="detal?.rowColumn"
                  >
                    {{ detal.commonNeeds }}
                  </td>
                  <!-- Потребность -->
                </tr>
              </tbody>
            </table>

            <h3 class="center">
              Покупные материалы ({{ state.materials.two.length }})
            </h3>
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Наименование</th>
                  <th>Кол-во</th>
                </tr>
              </thead>
              <tbody
                v-for="(material, inx) of state.materials.two"
                :key="material.id"
                @click="openMaterial(material.id)"
                class="td-row"
              >
                <tr>
                  <td class="center">{{ inx + 1 }}</td>
                  <td>{{ material?.name }}</td>
                  <td class="center">{{ material.count_to_needs }}</td>
                </tr>
              </tbody>
            </table>

            <h3 class="center">
              Материалы для деталей ({{ state.materials.one.length }})
            </h3>
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Наименование</th>
                  <th>кг</th>
                  <th>м</th>
                </tr>
              </thead>
              <tbody
                v-for="(material, inx) of state.materials.one"
                :key="material.id"
                @click="openMaterial(material.id)"
                class="td-row"
              >
                <tr>
                  <td class="center">{{ inx + 1 }}</td>
                  <td>{{ material?.name }}</td>
                  <td class="center">{{ material?.mass || 0 }}</td>
                  <td class="center">{{ material?.len || 0 }}</td>
                </tr>
              </tbody>
            </table>

            <h3 class="center">
              Расходные материалы ({{ state.materials.three.length }})
            </h3>
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Наименование</th>
                  <th>Кол-во</th>
                </tr>
              </thead>
              <tbody
                v-for="(material, inx) of state.materials.three"
                :key="material.id"
                @click="openMaterial(material.id)"
                class="td-row"
              >
                <tr>
                  <td class="center">{{ inx + 1 }}</td>
                  <td>{{ material?.name }}</td>
                  <td class="center">{{ material.count_to_needs }}</td>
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
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      v-if="state.parametrsCbed"
      :is="ModalCbed"
    />
    <ModalMaterialInformation
      :key="state.materialKey"
      v-if="state.materialId"
      :id="state.materialId"
    />
    <Loader v-if="state.loader" />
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
    find.commonNeeds = item.count_to_needs;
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
      ? await cbedStore.getAllChildrensListCbed({
          cbed_id: obj.id,
          ...incldes
        })
      : await productStore.getAllChildrensListProduct({
          product_id: obj.id,
          ...incldes
        });

  state.loader = false;

  if (!deepSpetification) return showMessage('', 'Произошла ошибка', 'w');

  state.entity = deepSpetification;

  state.cbeds = deepSpetification.cbeds;
  state.detals = deepSpetification.detals.map(detal => {
    const findMaterial = deepSpetification.materials.find(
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

    const findParent = deepSpetification.cbeds.find(
      cbed => cbed.id === detal.parent_id
    );
    if (findParent) detal.parent_ava = findParent.ava_path;

    return detal;
  });

  appendNeeds(deepSpetification.unicalDetalNeeds, state.detals);
  appendNeeds(deepSpetification.unicalCbedNeeds, state.cbeds);

  state.materials.one = deepSpetification.materials.filter(
    material => material.instance_type == 1
  );
  state.materials.two = deepSpetification.materials.filter(
    material => material.instance_type == 2
  );
  state.materials.three = deepSpetification.materials.filter(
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
