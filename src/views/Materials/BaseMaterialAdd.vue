<template>
  <div class="main-block" data-testid="BaseMaterialAdd-MainBlock">
    <div
      class="content-left"
      data-testid="BaseMaterialAdd-EquipmentDetails-ContentLeft"
    >
      <h3 data-testid="BaseMaterialAdd-EquipmentDetails-Title">
        {{
          route.params.type == 'create'
            ? 'Создать'
            : 'Редактировать' || 'Создать с копированием'
        }}
        материал
      </h3>
      <div
        class="block"
        data-testid="BaseMaterialAdd-EquipmentDetails-Container"
      >
        <div data-testid="BaseMaterialAdd-EquipmentDetails-InputsContainer">
          <span
            class="span-title"
            data-testid="BaseMaterialAdd-EquipmentDetails-NameLabel"
            >Наименование:</span
          >
          <input
            type="text"
            v-model.trim="state.obj.name"
            @blur="checkNameUniq"
            data-testid="BaseMaterialAdd-EquipmentDetails-NameInput"
          />
          <span
            class="span-title"
            data-testid="BaseMaterialAdd-EquipmentDetails-MaterialLabel"
            >Материал:</span
          >
          <span
            v-if="state.getLinkId == 0"
            data-testid="BaseMaterialAdd-EquipmentDetails-AllMaterialsLabel"
            >Все типы</span
          >
          <span
            v-if="state.getLinkId == 1"
            data-testid="BaseMaterialAdd-EquipmentDetails-PartsMaterialsLabel"
            >Материалы для деталей</span
          >
          <span
            v-if="state.getLinkId == 2"
            data-testid="BaseMaterialAdd-EquipmentDetails-PurchasedPartsLabel"
            >Покупные детали</span
          >
          <span
            v-if="state.getLinkId == 3"
            data-testid="BaseMaterialAdd-EquipmentDetails-ConsumableMaterialsLabel"
            >Расходные материалы</span
          >
          <p data-testid="BaseMaterialAdd-EquipmentDetails-AttentionContainer">
            <label
              class="label"
              for="attention"
              data-testid="BaseMaterialAdd-EquipmentDetails-AttentionLabel"
              >Выделить</label
            >
            <input
              type="checkbox"
              id="attention"
              v-model="state.attention"
              data-testid="BaseMaterialAdd-EquipmentDetails-AttentionCheckbox"
            />
          </p>
        </div>
      </div>
      <h3 data-testid="BaseMaterialAdd-Header">
        Выбор типа и подипа

        <span
          v-if="route.params.type == 'edit' && !state.isEditTypeSubtype"
          class="btn-change-type"
          @click="changeTypeForEdit"
          data-testid="BaseMaterialAdd-Change"
          >Изменить тип и подтип</span
        >
        <span
          v-if="route.params.type == 'edit' && state.isEditTypeSubtype"
          class="btn-change-type"
          @click="clearTypeSubtypeForEdit"
          data-testid="BaseMaterialAdd-Clear"
          >Сбросить тип и подтип</span
        >
      </h3>
      <div class="main-content-block" data-testid="BaseMaterialAdd-MainContent">
        <div
          class="left-block"
          data-testid="BaseMaterialAdd-MainContent-LeftBlock"
        >
          <div data-testid="BaseMaterialAdd-DynamicComponentTable-Wrapper">
            <DynamicComponentTable
              :width="'width-260'"
              :items="state.typeMaterialToShow || []"
              :title="'Тип (Тип профиля заготовки)'"
              :type="'type'"
              @search="searchTypeMaterial"
              @clickMat="clickMat"
              data-testid="BaseMaterialAdd-DynamicComponentTable-TypeMaterial"
            />
            <DynamicComponentTable
              :width="'width-260'"
              :items="state.subtypeMaterialsToShow || []"
              :title="'Подтип (Материал заготовки)'"
              :type="'subtypeMaterial'"
              @search="searchSubtype"
              data-testid="BaseMaterialAdd-DynamicComponentTable-SubTypeMaterial"
              @clickMat="clickMat"
            />
          </div>
          <h3 data-testid="BaseMaterialAdd-Description-Title">
            Описание / Примечание
          </h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            v-model="state.obj.description"
            data-testid="BaseMaterialAdd-Description-Textarea"
          ></textarea>
          <h3 data-testid="BaseMaterialAdd-HistoryChange">История изменений</h3>
          <h3 data-testid="BaseMaterialAdd-Acessory">Принадлежность</h3>
        </div>
        <div class="right-block" data-testid="BaseMaterialAdd-RightBlock">
          <h3 data-testid="BaseMaterialAdd-Parameters-Title">Параметры</h3>
          <table data-testid="BaseMaterialAdd-Parameters-Table">
            <thead data-testid="BaseMaterialAdd-ParametersTable-Thead">
              <tr data-testid="BaseMaterialAdd-ParametersTableThead-TableRow">
                <th data-testid="BaseMaterialAdd-ParametersTableThead-Name">
                  Наименование
                </th>
                <th data-testid="BaseMaterialAdd-ParametersTableThead-Ez">
                  ЕИ
                </th>
                <th data-testid="BaseMaterialAdd-ParametersTableThead-Znach">
                  Значение
                </th>
              </tr>
            </thead>
            <tbody data-testid="BaseMaterialAdd-ParametersTable-Tbody">
              <tr data-testid="BaseMaterialAdd-ParametersTableTbody-TableRow">
                <td data-testid="BaseMaterialAdd-ParametersTableTData-Term">
                  Срок поставки
                </td>
                <td data-testid="BaseMaterialAdd-ParametersTableTData-Days">
                  дн (дни)
                </td>
                <td>
                  <input
                    type="text"
                    class="select-small"
                    v-model.trim="state.obj.deliveryTime"
                    data-testid="BaseMaterialAdd-ParametersTableTData-Input"
                  />
                </td>
              </tr>
              <tr data-testid="BaseMaterialAdd-ParametersTableTData-Days">
                <td data-testid="BaseMaterialAdd-Quantity">Количество</td>
                <td colspan="2" data-testid="BaseMaterialAdd-Quantity">
                  <input
                    value="1"
                    type="checkbox"
                    data-testid="BaseMaterialAdd-Quantity-Unit0"
                    v-model="state.obj.units_measurement[0].used"
                  />
                  шт
                  <input
                    value="2"
                    type="checkbox"
                    data-testid="BaseMaterialAdd-Quantity-Unit1"
                    v-model="state.obj.units_measurement[1].used"
                  />
                  л
                  <input
                    value="3"
                    type="checkbox"
                    data-testid="BaseMaterialAdd-Quantity-Unit2"
                    v-model="state.obj.units_measurement[2].used"
                  />
                  кг
                  <input
                    value="4"
                    type="checkbox"
                    data-testid="BaseMaterialAdd-Quantity-Unit3"
                    v-model="state.obj.units_measurement[3].used"
                  />
                  м
                  <input
                    value="5"
                    type="checkbox"
                    data-testid="BaseMaterialAdd-Quantity-Unit4"
                    v-model="state.obj.units_measurement[4].used"
                  />
                  м.куб
                </td>
              </tr>
            </tbody>
          </table>
          <h3 data-testid="BaseMaterialAdd-Characterestic-Title">
            Характеристики
          </h3>
          <table data-testid="BaseMaterialAdd-Characterestic-Table">
            <thead data-testid="BaseMaterialAdd-Characterestic-Thead">
              <tr data-testid="BaseMaterialAdd-CharacteresticThead-TableRow">
                <th data-testid="BaseMaterialAdd-CharacteresticThead-Name">
                  Наименование
                </th>
                <th data-testid="BaseMaterialAdd-CharacteresticThead-Ez">ЕИ</th>
                <th data-testid="BaseMaterialAdd-CharacteresticThead-Znach">
                  Значение
                </th>
              </tr>
            </thead>
            <tbody data-testid="BaseMaterialAdd-Characterestic-TBody">
              <tr
                v-if="isShowCharacteristics('length')"
                data-testid="BaseMaterialAdd-CharacteresticTBody-LengthRow"
              >
                <td data-testid="BaseMaterialAdd-CharacteresticTBody-Length">
                  >Длина (Д)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-LengthUnit"
                >
                  мм (миллиметр)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-LengtnZnach"
                >
                  <input
                    type="text"
                    class="select-small"
                    v-model.trim="state.obj.characteristics['length'].znach"
                    data-testid="BaseMaterialAdd-CharacteresticTBody-LengtnZnachInput"
                  />
                </td>
              </tr>

              <tr
                v-if="isShowCharacteristics('width')"
                data-testid="BaseMaterialAdd-CharacteresticTBody-WidthRow"
              >
                <td data-testid="BaseMaterialAdd-CharacteresticTBody-Width">
                  Ширина (Ш)
                </td>
                <td data-testid="BaseMaterialAdd-CharacteresticTBody-WidthUnit">
                  мм (миллиметр)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-WidthZnach"
                >
                  <input
                    type="text"
                    class="select-small"
                    v-model.trim="state.obj.characteristics.width.znach"
                    data-testid="BaseMaterialAdd-CharacteresticTBody-WidthZnachInput"
                  />
                </td>
              </tr>

              <tr
                v-if="isShowCharacteristics('height')"
                data-testid="BaseMaterialAdd-CharacteresticTBody-HeightRow"
              >
                <td data-testid="BaseMaterialAdd-CharacteresticTBody-Height">
                  Высота (В)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-HeightUnit"
                >
                  мм (миллиметр)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-HeightZnach"
                >
                  <input
                    type="text"
                    class="select-small"
                    v-model.trim="state.obj.characteristics.height.znach"
                    data-testid="BaseMaterialAdd-CharacteresticTBody-HeightZnachInput"
                  />
                </td>
              </tr>

              <tr
                v-if="isShowCharacteristics('wallThickness')"
                data-testid="BaseMaterialAdd-CharacteresticTBody-WallThicknessRow"
              >
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-WallThickness"
                >
                  Толщина стенки (ТС)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-WallThicknessUnit"
                >
                  мм (миллиметр)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-WallThicknessZnach"
                >
                  <input
                    type="text"
                    class="select-small"
                    v-model.trim="state.obj.characteristics.wallThickness.znach"
                    data-testid="BaseMaterialAdd-CharacteresticTBody-WallThicknessZnachInput"
                  />
                </td>
              </tr>

              <tr
                v-if="isShowCharacteristics('outsideDiameter')"
                data-testid="BaseMaterialAdd-CharacteresticTBody-OutSideDiameterRow"
              >
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-OutSideDiameter"
                >
                  Наружный Диаметр (НД)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-OutSideDiameterUnit"
                >
                  мм (миллиметр)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-OutSideDiameterZnach"
                >
                  <input
                    type="text"
                    class="select-small"
                    data-testid="BaseMaterialAdd-CharacteresticTBody-OutSideDiameterZnachInput"
                    v-model.trim="
                      state.obj.characteristics.outsideDiameter.znach
                    "
                  />
                </td>
              </tr>

              <tr v-if="isShowCharacteristics('thickness')">
                <td data-testid="BaseMaterialAdd-CharacteresticTBody-Thickness">
                  Толщина (Т)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-ThicknessUnit"
                >
                  мм (миллиметр)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-ThicknessZnach"
                >
                  <input
                    type="text"
                    class="select-small"
                    v-model.trim="state.obj.characteristics.thickness.znach"
                    data-testid="BaseMaterialAdd-CharacteresticTBody-OutSideDiameterZnachInput"
                  />
                </td>
              </tr>

              <tr
                v-if="isShowCharacteristics('areaCrossSectional')"
                data-testid="BaseMaterialAdd-CharacteresticTBody-areaCrossSectionalRow"
              >
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-areaCrossSectional"
                >
                  Площадь сечения (ПС)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-areaCrossSectionalUnit"
                >
                  метр. кв.
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-areaCrossSectional"
                >
                  <input
                    type="text"
                    class="select-small"
                    v-model.trim="
                      state.obj.characteristics.areaCrossSectional.znach
                    "
                    data-testid="BaseMaterialAdd-CharacteresticTBody-areaCrossSectionalInput"
                  />
                </td>
              </tr>

              <tr
                v-if="isShowCharacteristics('density')"
                data-testid="BaseMaterialAdd-CharacteresticTBody-DensityRow"
              >
                <td data-testid="BaseMaterialAdd-CharacteresticTBody-Density">
                  Плотность (П)
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-DensityUnit"
                >
                  кг/м.куб.
                </td>
                <td
                  data-testid="BaseMaterialAdd-CharacteresticTBody-DensityZnach"
                >
                  <input
                    type="text"
                    class="select-small"
                    data-testid="BaseMaterialAdd-CharacteresticTBody-DensityZnachInput"
                    v-model.trim="state.obj.characteristics.density.znach"
                  />
                </td>
              </tr>
            </tbody>
          </table>

          <h3 data-testid="BaseMaterialAdd-Buyers-Title">Поставщики</h3>

          <table
            class="table_provider"
            data-testid="BaseMaterialAdd-Buyers-Table"
          >
            <thead data-testid="BaseMaterialAdd-Buyers-Thead">
              <tr data-testid="BaseMaterialAdd-Buyers-TableRow">
                <th
                  style="width: 30px"
                  data-testid="BaseMaterialAdd-Buyers-TableHeader"
                >
                  <unicon
                    name="glass-tea"
                    fill="#ee0942d0"
                    width="15"
                    data-testid="BaseMaterialAdd-Buyers-TableHeaderIcon"
                  />
                </th>
                <th data-testid="BaseMaterialAdd-BuyersTableHeader-Inn">ИНН</th>
                <th data-testid="BaseMaterialAdd-BuyersTableHeader-Name">
                  Наименование
                </th>
              </tr>
            </thead>

            <tbody data-testid="BaseMaterialAdd-BuyersTableHeader-Tbody">
              <tr
                v-for="prov in state.providers"
                :key="prov"
                :data-testid="`BaseMaterialAdd-BuyersTableBody-TableRow${prov.inn}`"
              >
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  data-testid="BaseMaterialAdd-BuyersTableBody-Delete"
                >
                  <p class="checkbox_block_del" @click="delProvider(prov)"></p>
                </td>
                <td data-testid="BaseMaterialAdd-BuyersTableBody-Inn">
                  {{ prov.inn }}
                </td>
                <td data-testid="BaseMaterialAdd-BuyersTableBody-Name">
                  {{ prov.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            style="width: 84%"
            data-testid="BaseMaterialAdd-Button-Control"
          >
            <button
              class="btn-small btn-add"
              @click="addProvider"
              data-testid="BaseMaterialAdd-Button-Add"
            >
              Добавить из базы
            </button>
          </div>
          <h3 data-testid="BaseMaterialAdd-Documents-Text">Документы</h3>
          <div class="slider" data-testid="BaseMaterialAdd-Documents-Slider">
            <h3 data-testid="BaseMaterialAdd-Photo-Text">Фото и видео</h3>
            <MediaSlider
              v-if="state.dataMedia.length"
              :static="true"
              :data="state.dataMedia"
              :key="state.dataMedia.length"
              :width="'width: 30%;'"
              :width_main="'width: 97%;'"
              data-testid="BaseMaterialAdd-DocumentsDataMedia-Slider"
            />
          </div>
          <div
            style="height: 50px; width: 85%; margin: 0 auto"
            data-testid="BaseMaterialAdd-Documents-FileLoader"
          >
            <FileLoader
              :typeGetFile="'getfile'"
              @unmount="file_unmount"
              data-testid="BaseMaterialAdd-FileLoader-Input"
            />
          </div>
          <div data-testid="BaseMaterialAdd-MiniTableDocuments">
            <MiniTableDocument
              :arrFileGet="state.arrFileGet"
              @unmount="unmount_set_docs"
              style="margin-top: 50px"
              :key="state.arrFileGet.length"
              data-testid="BaseMaterialAdd-MiniTableDocuments-Tables"
            />
            <div
              class="btn-control"
              style="margin-top: 50px"
              v-if="state.hasAcess"
              data-testid="BaseMaterialAdd-Documents-Added"
            >
              <button
                class="btn-small"
                @click="addFileModal"
                data-testid="BaseMaterialAdd-Added-Button"
              >
                Добавить из базы
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div data-testid="BaseMaterialAdd-ContentRight" class="content-right"></div>
    <div
      class="edit-save-block block"
      data-testid="BaseMaterialAdd-EditSave-Block"
    >
      <button
        class="btn-status"
        data-testid="BaseMaterialAdd-EditSave-Exit"
        @click="exit"
      >
        Назад
      </button>
      <div
        v-if="state.hasAcess"
        data-testid="BaseMaterialAdd-EditSave-AcessBlock"
      >
        <button
          class="btn-status btn-black"
          @click="save"
          v-if="route.params.type != 'edit'"
          data-testid="BaseMaterialAdd-AcessBlock-Save"
        >
          Сохранить
        </button>
        <button
          class="btn-status btn-black"
          @click="save(state.getOneMaterial.id)"
          v-if="route.params.type == 'edit'"
          data-testid="BaseMaterialAdd-AcessBlock-Update"
        >
          Обновить
        </button>
      </div>
    </div>
    <ModalListProvider
      @unmount="pushProvider"
      :key="state.keyWhenModalListProvider"
      v-if="state.showProvider"
      :data-testid="`BaseMaterialAdd-ModalListProvider${state.keyWhenModalListProvider}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`BaseMaterialAdd-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.arrFileGet"
      @unmount="unmount_filemodal"
      :data-testid="`BaseMaterialAdd-ModalBaseFile${state.fileModalKey}`"
    />
    <Loader v-if="state.loader" data-testid="BaseMaterialAdd-Loader" />
  </div>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils/';
import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { reactive, computed, onMounted, watch } from 'vue';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import MiniTableDocument from '@/components/FileBase/MiniTable';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useNavigationStore } from '@/stores/navigation';
import { sha256 } from 'js-sha256';
import { InstansMaterial } from '@sep-erp-server/zod-shared';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const materialStore = useMaterialStore();
const navigationStore = useNavigationStore();

const state = reactive({
  rootMaterial: null,
  subtypeMaterial: null,
  arrFileGet: [],
  isEditTypeSubtype: false,
  itemFiles: null,
  idWithThisName: 0,
  formData: null,
  showProvider: false,
  providers: [],
  providersId: [],
  keyWhenModalListProvider: random(10, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  attention: false,
  loader: false,
  dataMedia: [],
  obj: {
    name: '',
    description: '',
    rootParentId: null,
    deliveryTime: 0,

    units_measurement: [
      {
        units_type: 1,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: true,
        min_remaining: 0
      },
      {
        units_type: 2,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 3,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 4,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 5,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      }
    ],
    characteristics: {
      density: {
        used: false,
        edizmId: 9,
        znach: 0,
        shortName: 'kg/m3'
      },
      length: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      width: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      height: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      wallThickness: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      outsideDiameter: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      thickness: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      areaCrossSectional: {
        used: false,
        edizmId: 8,
        znach: 0,
        shortName: 'm2'
      }
    }
  },
  hashObjet: {},
  click_short_t_pt: false,
  showModalFile: false,
  fileModalKey: random(1, 999),
  subtypeMaterialsToShow: null,
  typeMaterialToShow: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getOneMaterial: computed(() => materialStore.getOneMaterial),
  getLinkId: computed(() => materialStore.getLinkId)
});

watch(
  () => state.allTypeMaterials,
  () => {
    if (state.allTypeMaterials.length)
      state.typeMaterialToShow = state.allTypeMaterials;
  }
);
watch(
  () => state.allSubTypeMaterial,
  () => {
    if (state.allSubTypeMaterial.length)
      state.subtypeMaterialsToShow = state.allSubTypeMaterial;
  }
);

const unmount_filemodal = res => {
  if (res) state.arrFileGet = res;
  state.arrFileGet.forEach(d =>
    state.dataMedia.push({ ...d, path: PATH_TO_FILE_CDN + d.path })
  );
};

const unmount_set_docs = doc => {
  state.itemFiles = doc;
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  const form = state.formData;
  const file = form.get('document');
  state.arrFileGet.push(file);

  const sliderData = {
    path: file.url,
    type: file.typefile,
    name: file.name
  };
  state.dataMedia.push(sliderData);
};

const pushProvider = provider => {
  if (!provider) return 0;
  state.providers.push(provider);
  state.providersId.push({ id: provider.id });
};

const addProvider = () => {
  state.showProvider = true;
  state.keyWhenModalListProvider = random(10, 999);
};
const checkNameUniq = async () => {
  const hash = sha256(state.obj.name);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await materialStore.checkNameUniq(state.obj.name);
    state.idWithThisName = result;
    state.hashObjet[hash] = result;
  }
  if (route.params.type != 'edit') {
    if (state.idWithThisName)
      return showMessage(
        '',
        'Объект с таким наименованием уже существует',
        'w'
      );
  } else if (
    state.idWithThisName !== Number(route.params.id) &&
    state.idWithThisName
  ) {
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  }
};
const save = async (id = null) => {
  if (route.params.type != 'edit') {
    if (state.obj.name == '')
      return showMessage('', 'У материала должно быть имя', 'w');
    if (!state.subtypeMaterial)
      return showMessage('', 'Выберите Подтип для материала', 'w');
    if (!state.rootMaterial)
      return showMessage('', 'Выберите Тип для материала', 'w');
    if (state.idWithThisName)
      return showMessage(
        '',
        'Объект с таким наименованием уже существует',
        'w'
      );
  }
  if (state.idWithThisName !== Number(id) && state.idWithThisName) {
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  }
  const dat = state.obj;

  if (!state.formData) state.formData = new FormData();

  id && state.formData.append('id', Number(id));

  state.rootMaterial &&
    state.formData.append('rootParentId', state.rootMaterial.id);

  state.formData.append('subtypeMaterialId', state.subtypeMaterial.id);
  state.formData.append('name', dat.name);

  Object.values(dat.characteristics).forEach(el => {
    el.used = Number(el.znach) ? true : false;
    return el;
  });

  state.formData.append('characteristics', JSON.stringify(dat.characteristics));

  state.formData.append('deliveryTime', dat.deliveryTime);

  state.formData.append(
    'units_measurement',
    JSON.stringify(dat.units_measurement)
  );
  state.formData.append('providers', JSON.stringify(state.providersId));
  state.formData.append('description', dat.description);
  state.formData.append('attention', state.attention);

  const files = state.arrFileGet.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  state.loader = true;

  const res = await materialStore.createNewMaterial(state.formData);
  state.loader = false;
  res && showMessage('', 'Успешно!', 's');
  setTimeout(() => {
    router.push('/basematerial');
    navigationStore.delitPathNavigate(route.path);
  }, 3000);
};

const clickMat = async (mat, type) => {
  if (type == 'type') {
    state.rootMaterial = mat;
    materialStore.setOneTypeMaterialMytation(mat);
    if (mat.subtypeMaterialId && mat.instance_type != InstansMaterial.parts)
      materialStore.filterMaterialBySubtype(mat.subtypeMaterials);
    state.obj.name = state.rootMaterial.name;
  }
  if (type == 'subtypeMaterial') {
    const mats = await materialStore.getOneSubType(mat.id);
    if (!mats) return 0;

    state.subtypeMaterial = mats;
    if (state.subtypeMaterial.density)
      state.obj.characteristics.density.znach = state.subtypeMaterial.density;

    if (state.rootMaterial)
      state.obj.name =
        state.rootMaterial.name + ' ' + state.subtypeMaterial.name;
    else {
      state.obj.name = '';
      state.obj.name = state.obj.name + ' ' + mats.name;
    }
  }
};
const delProvider = prov => {
  state.providers = state.providers.filter(pro => pro.id != prov.id);
  state.providersId = state.providersId.filter(el => el.id != prov.id);
};

const editGetDataMaterial = () => {
  if (
    !state.getOneMaterial ||
    !state.getOneMaterial.typeMaterial ||
    !state.getOneMaterial.subtypeMaterialId
  )
    return router.push('/basematerial');

  state.obj.characteristics = state.getOneMaterial.characteristics;
  materialStore.filterMaterialById(state.getOneMaterial.typeMaterial.id);
  materialStore.filterSubtypeMaterialById(
    state.getOneMaterial.subtypeMaterialId
  );

  state.subtypeMaterial = state.getOneMaterial.subtypeMaterial;
  state.rootMaterial = state.getOneMaterial.typeMaterial;
  state.attention = state.getOneMaterial.attention;

  state.obj.description = state.getOneMaterial.description;
  state.obj.name = state.getOneMaterial.name;

  if (state.getOneMaterial.deliveryTime)
    state.obj.deliveryTime = state.getOneMaterial.deliveryTime;

  if (state.getOneMaterial.units_measurement)
    state.obj.units_measurement = state.getOneMaterial.units_measurement;
  state.providers = state.getOneMaterial.providers;
  if (state.providers)
    state.providers.forEach(provider =>
      state.providersId.push({ id: provider.id })
    );
  if (route.params.type == 'edit') {
    if (state.getOneMaterial.documents) {
      state.arrFileGet = state.getOneMaterial.documents;

      state.arrFileGet.forEach(file =>
        state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );
    }
  }
};
const changeTypeForEdit = async () => {
  state.loader = true;
  state.isEditTypeSubtype = true;
  await materialStore.getAllTypeMaterial();
  await materialStore.getAllSubtypeMaterial();
  state.subtypeMaterialsToShow = state.allSubTypeMaterial;
  state.typeMaterialToShow = state.allTypeMaterials;
  state.loader = false;
};
const clearTypeSubtypeForEdit = async () => {
  state.subtypeMaterialsToShow = [state.getOneMaterial.subtypeMaterial];
  state.typeMaterialToShow = [state.getOneMaterial.typeMaterial];
};
const searchTypeMaterial = val => {
  materialStore.searchTypeMutation(val);
};
const searchSubtype = val => {
  materialStore.searchSubtypeMaterial(val);
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

const exit = () => router.back();

const updateVariables = async () => {
  state.loader = true;
  state.isEditTypeSubtype = false;
  const material = await materialStore.fetchGetOneMaterial({
    id: route.params.id,
    light: true
  });
  state.loader = false;
  if (!material) return exit();

  state.subtypeMaterialsToShow = [material.subtypeMaterial];
  state.typeMaterialToShow = [material.typeMaterial];

  state.loader = true;
  const includes = await materialStore.getIncludeForMaterial({
    id: material.id,
    includes: ['documents', 'providers']
  });
  state.loader = false;

  if (includes?.documents) material.documents = includes.documents;
  if (includes?.providers) material.providers = includes.providers;
  materialStore.addOneMaterial(material);
  editGetDataMaterial();
};
/**
 * Показываем характеристику по ключу
 */
const isShowCharacteristics = key => {
  const rootChars =
    state.rootMaterial?.characteristics &&
    state.rootMaterial?.characteristics[key]?.znach === 'permanent';

  const matChars =
    state.obj.characteristics && state.obj.characteristics[key]?.used;

  return rootChars || matChars ? true : false;
};
onMounted(async () => {
  if (['edit', 'copy'].includes(route.params.type as string)) {
    if (!route.params.id) return exit();
    await updateVariables();
  } else await changeTypeForEdit();
});
</script>
<style scoped>
.hover {
  margin-left: 100px;
  font-size: 14px;
}

.edit-save-material-file-folder {
  margin-right: 8 0px;
}

.block {
  width: 1100px;
}

.block > div * {
  margin-left: 10px;
}

.block > div {
  display: flex;
  align-items: center;
}

.block input[type='text'] {
  width: 400px;
}
.left-block,
.right-block {
  width: 600px;
}

.left-block {
  display: flex;
  flex-direction: column;
}

.main-content-block {
  display: flex;
  width: max-content;
  padding-bottom: 100px;
}

textarea {
  width: 500px;
}

table {
  width: 500px;
}

.btn-block {
  margin: 10px;
  display: flex;
  justify-content: center;
}

.btn-block button {
  margin: 5px;
}

.span-title {
  font-weight: bold;
}

.content-left {
  float: left;
}

.content-right {
  margin-top: 20px;
  margin-left: 10px;
  width: 400px;
}

.main-block {
  width: 1600px;
  display: flex;
}

.width-260 {
  width: 260px;
}

.select-small {
  width: 100%;
  margin: 0px;
  height: 34px;
  border: none;
}
</style>
