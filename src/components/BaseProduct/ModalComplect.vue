<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="table_block">
          <div id="spec_table">
            <div class="head_block">
              <div class="img_main_bloc">
                <img
                  class="img_main"
                  v-if="state.ava_path"
                  :src="state.ava_path"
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
                    <strong>{{ props.parametrs.obj.name }}</strong>
                  </h3>
                  <h3>
                    Артикул: <strong>{{ props.parametrs.obj.articl }}</strong>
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

            <h3 class="center">Сборочная единицы</h3>
            <table>
              <tr>
                <th>№</th>
                <th>Фото</th>
                <th>Артикул</th>
                <th>Наименование СБ</th>
                <th>Кол-во</th>
              </tr>
              <tr
                v-for="(obj, inx) of state.izd_cbed_arr"
                :key="obj"
                class="td-row"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td class="center">
                  <img
                    class="img_preload"
                    v-if="isImage(obj?.CB?.ava_path)"
                    :src="obj.ava_path"
                  />
                  <img
                    class="img_preload"
                    v-else
                    src="@/assets/img/not_fount_img.jpg"
                  />
                </td>
                <td>{{ obj.obj.articl }}</td>
                <td @click="showInformIzdel(obj.obj.id, obj.type)">
                  {{ obj.obj.name }}
                </td>
                <td class="center">{{ obj.kol }}</td>
              </tr>
            </table>

            <h3 class="center">Детали</h3>
            <table>
              <tr>
                <th>№</th>
                <th>Изображение СБ</th>
                <th>Артикул СБ</th>
                <th>Фото</th>
                <th>Артикул</th>
                <th class="min_width-120">Наименование Детали</th>
                <th class="min_width-120">Материал Заготовки</th>
                <th>Размер заготовки</th>
                <th>Кол-во</th>
              </tr>
              <tr
                v-for="(obj, inx) of state.detals"
                :key="obj"
                class="td-row"
                @click="showInformIzdel(obj.obj.id, obj.type)"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td class="center">
                  <img
                    class="img_preload"
                    v-if="isImage(obj?.CB?.ava_path)"
                    :src="obj.CB.ava_path"
                  />
                  <img
                    class="img_preload"
                    v-else
                    src="@/assets/img/not_fount_img.jpg"
                  />
                </td>
                <td>{{ obj?.CB?.articl || 'нет' }}</td>
                <td class="center">
                  <img
                    class="img_preload"
                    v-if="isImage(obj?.CB?.ava_path)"
                    :src="obj.ava_path"
                  />
                  <img
                    class="img_preload"
                    v-else
                    src="@/assets/img/not_fount_img.jpg"
                  />
                </td>
                <td class="min_width-120">{{ obj.obj.articl }}</td>
                <td class="min_width-120">{{ obj.obj.name }}</td>
                <td>{{ obj?.obj?.zag?.name }}</td>
                <td class="center">
                  <TableZag
                    :characteristics="obj.obj?.workpiece_characterization"
                    :key="obj.obj.id"
                  />
                </td>
                <td class="center">{{ obj.kol }}</td>
              </tr>
            </table>

            <h3 class="center">Материалы для деталей</h3>
            <table>
              <tr>
                <th>Наименование</th>
                <th>кг</th>
                <th>м</th>
              </tr>
              <tbody v-for="obj of state.material_arr.one" :key="obj">
                <th colspan="4">{{ obj?.name }}</th>
                <tr
                  v-for="mat of obj.material"
                  :key="mat"
                  class="td-row"
                  @click="openMaterial(mat.obj.id)"
                >
                  <td>{{ mat.obj?.name }}</td>
                  <td class="center">{{ mat?.obj?.MASS?.toFixed(3) }}</td>
                  <td class="center">{{ mat?.obj?.LEN?.toFixed(3) }}</td>
                </tr>
              </tbody>
            </table>
            <h3 class="center">Покупные материалы</h3>
            <table>
              <tr>
                <th>Наименование</th>
                <th>Кол-во</th>
              </tr>
              <tbody v-for="obj of state.material_arr.two" :key="obj">
                <th colspan="4">{{ obj?.name }}</th>
                <tr
                  v-for="mat of obj.material"
                  :key="mat"
                  class="td-row"
                  @click="openMaterial(mat.obj.id)"
                >
                  <td>{{ mat.obj?.name }}</td>
                  <td class="center">{{ mat?.kol }}</td>
                </tr>
              </tbody>
            </table>
            <h3 class="center">Расходные материалы</h3>
            <table>
              <tr>
                <th>Наименование</th>
                <th>Кол-во</th>
              </tr>
              <tbody v-for="obj of state.material_arr.free" :key="obj">
                <th colspan="4">{{ obj?.name }}</th>
                <tr
                  v-for="mat of obj.material"
                  :key="mat"
                  class="td-row"
                  @click="openMaterial(mat.obj.id)"
                >
                  <td>{{ mat.obj?.name }}</td>
                  <td class="center">{{ mat?.kol }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :is="ModalDetal"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :is="ModalCbed"
    />
    <ModalMaterialInformation
      :key="state.material_key"
      v-if="state.material_id"
      :id="state.material_id"
    />
    <Loader v-if="state.loader" :key="state.loader_key" />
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
import { showMessage, isImage } from '@/js';
import { isEmpty, random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/js/path';
import TableZag from '@/components/Metalloworking/TableZag';
import { checkedJsonList } from '@/components/IssueShipment/js/index';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';
import { onMounted, reactive, defineAsyncComponent, watch } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const emits = defineEmits(['unmount']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalComplectProps>(), {
  parametrs: null
});

const state = reactive({
  list_cbed_detal: [],
  list_material: [],
  loader: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  material_key: random(1, 999),
  material_id: null,

  material_arr: {
    one: [],
    two: [],
    free: []
  },
  izd_cbed_arr: [],
  izd_detal_arr: [],
  detals: [],
  loader_key: random(1, 999),

  ava_path: ''
});

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);

watch(
  () => state.list_cbed_detal.length,
  () => {
    concatArrs();
  }
);

const printPage = () => {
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

const concatArrs = () => {
  state.izd_cbed_arr = state.list_cbed_detal.filter(el => el.type == 'cbed');
  state.izd_detal_arr = state.list_cbed_detal.filter(el => el.type == 'detal');
  funConcatMaterial();
};

const funConcatMaterial = () => {
  state.material_arr.one = [];
  state.material_arr.two = [];
  state.material_arr.free = [];

  for (const item of state.list_cbed_detal) {
    if (item.type != 'material') continue;
    switch (item?.obj?.typeMaterial?.instance_type || 3) {
      case 1:
        pushAndCheck(state.material_arr.one, item);
        break;
      case 2:
        pushAndCheck(state.material_arr.two, item);
        break;
      case 3:
        pushAndCheck(state.material_arr.free, item);
        break;
    }
  }
};

const pushAndCheck = (arr, item) => {
  let check = true;
  for (const item of arr) {
    if (item.name == item?.obj?.material?.name || '') {
      item.material.push(item);
      check = false;
    }
  }
  if (check) {
    arr.push({
      name: item?.obj?.material?.name || '',
      material: [item]
    });
  } else check = true;
};

const showInformIzdel = (id, type) => {
  if (type == 'cbed') {
    if (id) {
      state.parametrs_cbed = id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == 'detal') {
    if (id) {
      state.parametrs_detal = id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const openMaterial = id => {
  state.material_key = random(1, 999);
  state.material_id = id;
};

const sortDetals = () => {
  state.detals = [];

  try {
    // Пробегаемся по всем сборкам
    for (const item of state.izd_cbed_arr) {
      // Парсим список деталей у борок чтобы добавить к неайденым фото сборки
      const pars = item?.obj?.listDetal || [];
      for (const det of state.izd_detal_arr) {
        /**
         * pars = [{
         *  kol: Number,
         *  det: {name: String, id: Number},
         *  articl: String,
         *  ez: Number,
         * }]
         */
        for (const parsDetal of pars) {
          if (parsDetal.id == det.obj.id) {
            det.CB = {
              ava_path: item.ava_path,
              articl: item.obj.articl
            };
            det.kol = Number(parsDetal.quantity) * Number(item.kol);
          }
        }

        const find = state.detals.find(el => el.obj.id === det.obj.id);
        if (!find) state.detals.push(det);
      }
    }

    if (!state.izd_cbed_arr.length) state.detals = state.izd_detal_arr;

    // Ищем детали для открытого Продукта/Сборки
    const pars = props?.parametrs?.obj?.listDetal || [];
    for (const item of state.detals) {
      const find = pars.find(el => el.id == item.obj.id);

      if (find) {
        item.CB = {
          ava_path: state.ava_path,
          articl: props.parametrs.obj.articl
        };
      }
    }
  } catch (err) {
    console.error(err);
  }
};

onMounted(async () => {
  if (isEmpty(props.parametrs)) return destroyModalF('unmount');
  const obj = props.parametrs.obj;

  const ava =
    props.parametrs.type == 'cbed'
      ? await cbedStore.fetchCbedAva(obj.id)
      : await productStore.fetchProductAva(obj.id);

  if (ava?.path) state.ava_path = PATH_TO_FILE_CDN + ava.path;
  state.loader = true;

  if (
    (obj && props.parametrs.type == 'izd') ||
    props.parametrs.type == 'cbed'
  ) {
    if (props.parametrs.type == 'cbed') {
      // Получаем сборку
      let izd_detals = await cbedStore.getOneCbEdField({
        fields: 'detals',
        id: obj.id
      });
      !izd_detals ? (izd_detals = []) : (izd_detals = izd_detals.detals);
      let izd_materials = await cbedStore.getOneCbEdField({
        fields: 'materials',
        id: obj.id
      });
      !izd_materials
        ? (izd_materials = [])
        : (izd_materials = izd_materials.materials);
      obj.detals = [...izd_detals];
      obj.materials = [...izd_materials];
      await checkedJsonList(obj, state);
    } else await checkedJsonList(obj, state);
  }

  showMessage('', 'Загрузка фотографий...', 'i');
  setTimeout(() => {
    sortDetals();
    state.loader = false;
  }, 3000);

  state.loader_key = random(1, 999);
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
