<template>
  <div class="main-block">
    <div class="content-left">
      <h3>
        {{
          $route.params.type == 'create'
            ? 'Создать'
            : 'Редактировать' || 'Создать с копированием'
        }}
        материал
      </h3>
      <div class="block">
        <div>
          <span class="span-title">Наименование: </span
          ><input type="text" v-model.trim="obj.name" />
          <span class="span-title">Материал: </span>
          <span v-if="getLinkId == 0">Все типы</span>
          <span v-if="getLinkId == 1">Материалы для деталей</span>
          <span v-if="getLinkId == 2">Покупные детали </span>
          <span v-if="getLinkId == 3">Расходные материалы</span>
          <p>
            <label class="label" for="attention">Выделить</label>
            <input type="checkbox" id="attention" v-model="attention" />
          </p>
        </div>
      </div>
      <h3>
        Выбор типа и подипа

        <span
          v-if="$route.params.type == 'edit' && !isEditTypeSubtype"
          class="btn-change-type"
          @click="changeTypeForEdit"
          >Изменить тип и подтип</span
        >
        <span
          v-if="$route.params.type == 'edit' && isEditTypeSubtype"
          class="btn-change-type"
          @click="clearTypeSubtypeForEdit"
          >Сбросить тип и подтип</span
        >
      </h3>
      <div class="main-content-block">
        <div class="left-block">
          <div>
            <DynamicComponentTable
              :width="'width-260'"
              :items="typeMaterialToShow || []"
              :title="'Тип (Тип профиля заготовки)'"
              :type="'type'"
              @search="searchTypeMaterial"
              @clickMat="clickMat"
            />
            <DynamicComponentTable
              :width="'width-260'"
              :items="subtypeMaterialsToShow || []"
              :title="'Подтип (Материал заготовки)'"
              :type="'subtypeMaterial'"
              @search="searchPT"
              @clickMat="clickMat"
            />
          </div>
          <h3>Описание / Примечание</h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            v-model="obj.description"
          ></textarea>
          <h3>История изменений</h3>
          <h3>Принадлежность</h3>
        </div>
        <div class="right-block">
          <h3>Параметры</h3>
          <table>
            <tr>
              <th>Наименование</th>
              <th>ЕИ</th>
              <th>Значение</th>
            </tr>
            <tr>
              <td>Срок поставки</td>
              <td>дн (дни)</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.deliveryTime"
                />
              </td>
            </tr>
            <tr>
              <td>Количество</td>
              <td colspan="2">
                <input
                  value="1"
                  type="checkbox"
                  v-model="obj.units_measurement[0].used"
                />
                шт
                <input
                  value="2"
                  type="checkbox"
                  v-model="obj.units_measurement[1].used"
                />
                л
                <input
                  value="3"
                  type="checkbox"
                  v-model="obj.units_measurement[2].used"
                />
                кг
                <input
                  value="4"
                  type="checkbox"
                  v-model="obj.units_measurement[3].used"
                />
                м
                <input
                  value="5"
                  type="checkbox"
                  v-model="obj.units_measurement[4].used"
                />
                м.куб
              </td>
            </tr>
          </table>
          <h3>Характеристики</h3>
          <table v-if="$route.params.type === 'edit'">
            <tr>
              <th>Наименование</th>
              <th>ЕИ</th>
              <th>Значение</th>
            </tr>

            <tr v-if="isShowCharacteristics('length')">
              <td>Длина (Д)</td>
              <td>мм (миллиметр)</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics['length'].znach"
                />
              </td>
            </tr>

            <tr v-if="isShowCharacteristics('width')">
              <td>Ширина (Ш)</td>
              <td>мм (миллиметр)</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics.width.znach"
                />
              </td>
            </tr>

            <tr v-if="isShowCharacteristics('height')">
              <td>Высота (В)</td>
              <td>мм (миллиметр)</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics.height.znach"
                />
              </td>
            </tr>

            <tr v-if="isShowCharacteristics('wallThickness')">
              <td>Толщина стенки (ТС)</td>
              <td>мм (миллиметр)</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics.wallThickness.znach"
                />
              </td>
            </tr>

            <tr v-if="isShowCharacteristics('outsideDiameter')">
              <td>Наружный Диаметр (НД)</td>
              <td>мм (миллиметр)</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics.outsideDiameter.znach"
                />
              </td>
            </tr>

            <tr v-if="isShowCharacteristics('thickness')">
              <td>Толщина (Т)</td>
              <td>мм (миллиметр)</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics.thickness.znach"
                />
              </td>
            </tr>

            <tr v-if="isShowCharacteristics('areaCrossSectional')">
              <td>Площадь сечения (ПС)</td>
              <td>метр. кв.</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics.areaCrossSectional.znach"
                />
              </td>
            </tr>

            <tr v-if="isShowCharacteristics('density')">
              <td>Плотность (П)</td>
              <td>кг/м.куб.</td>
              <td>
                <input
                  type="text"
                  class="select-small"
                  v-model.trim="obj.characteristics.density.znach"
                />
              </td>
            </tr>
          </table>

          <h3>Поставщики</h3>

          <table class="table_provider">
            <tr>
              <th style="width: 30px">
                <unicon name="glass-tea" fill="#ee0942d0" width="15" />
              </th>
              <th>ИНН</th>
              <th>Наименование</th>
            </tr>
            <tr v-for="prov in providers" :key="prov">
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
              >
                <p class="checkbox_block_del" @click="delProvider(prov)"></p>
              </td>
              <td>{{ prov.inn }}</td>
              <td>{{ prov.name }}</td>
            </tr>
          </table>
          <div class="btn-control" v-if="hasAcess" style="width: 84%">
            <button class="btn-small btn-add" @click="addProvider">
              Добавить из базы
            </button>
          </div>
          <h3>Документы</h3>
          <div class="slider">
            <h3>Фото и видео</h3>
            <MediaSlider
              v-if="dataMedia.length"
              :static="true"
              :data="dataMedia"
              :key="dataMedia.length"
              :width="'width: 30%;'"
              :width_main="'width: 97%;'"
            />
          </div>
          <div style="height: 50px; width: 85%; margin: 0 auto">
            <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          </div>
          <div>
            <MiniTableDocument
              :arrFileGet="arrFileGet"
              @unmount="setDocs"
              style="margin-top: 50px"
              :key="arrFileGet.length"
            />
            <div class="btn-control" style="margin-top: 50px" v-if="hasAcess">
              <button class="btn-small" @click="addFileModal">
                Добавить из базы
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="content-right"></div>
    <div class="edit-save-block block">
      <button class="btn-status" @click="exit">Назад</button>
      <button class="btn-status" @click="exit">Отменить</button>
      <div v-if="hasAcess">
        <button
          class="btn-status btn-black"
          @click="save"
          v-if="$route.params.type != 'edit'"
        >
          Сохранить
        </button>
        <button
          class="btn-status btn-black"
          @click="save(this.getOneMaterial.id)"
          v-if="$route.params.type == 'edit'"
        >
          Обновить
        </button>
      </div>
    </div>
    <ListProvider
      @unmount="pushProvider"
      :key="keyWhenModalListProvider"
      v-if="showProvider"
    />
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles"
      :key="keyWhenModalGenerateFileOpen"
    />
    <BaseFileModal
      v-if="showModalFile"
      :key="fileModalKey"
      :fileArrModal="arrFileGet"
      @unmount="unmount_filemodal"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script>
import { showMessage } from '@/js/';
import { random, isEmpty } from 'lodash';
import OpensFile from '@/components/FileBase/OpenFile';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import MiniTableDocument from '@/components/FileBase/MiniTable';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import ListProvider from '@/components/BaseProvider/ListProvider';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/js/path.js';

export default {
  data() {
    return {
      rootMaterial: null,
      subtypeMaterial: null,
      arrFileGet: [],
      isEditTypeSubtype: false,
      itemFiles: null,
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
      click_short_t_pt: false,
      showModalFile: false,
      fileModalKey: random(1, 999),
      subtypeMaterialsToShow: null,
      typeMaterialToShow: null
    };
  },
  components: {
    DynamicComponentTable,
    ListProvider,
    OpensFile,
    BaseFileModal,
    MiniTableDocument,
    MediaSlider
  },
  computed: {
    ...mapGetters([
      'alltypeMaterials',
      'allSubTypeMaterial',
      'getOneMaterial',
      'getLinkId',
      'hasRoleAcess'
    ]),
    hasAcess() {
      return this.hasRoleAcess('baseMaterial', 'changeEverything');
    }
  },
  methods: {
    ...mapActions([
      'getAllTypeMaterial',
      'getOneSubType',
      'createNewMaterial',
      'fetchGetOneMaterial',
      'getAllSubtypeMaterial',
      'getIncludeForMaterial'
    ]),
    ...mapMutations([
      'filterMaterialBySubtype',
      'filterMaterialById',
      'filterSubtypeMaterialById',
      'searchTypeMutation',
      'searchSubtypeMaterial',
      'delitPathNavigate',
      'setOneTypeMaterialMytation',
      'addOneMaterial'
    ]),

    unmount_filemodal(res) {
      if (res) this.arrFileGet = res;
      this.arrFileGet.forEach(d =>
        this.dataMedia.push({ ...d, path: PATH_TO_FILE_CDN + d.path })
      );
    },
    pushProvider(provider) {
      if (!provider) return 0;
      this.providers.push(provider);
      this.providersId.push({ id: provider.id });
    },
    addProvider() {
      this.showProvider = true;
      this.keyWhenModalListProvider = random(10, 999);
    },
    file_unmount(e) {
      if (!e) return 0;
      this.formData = e.formData;
      const form = this.formData;
      const file = form.get('document');
      this.arrFileGet.push(file);

      const sliderData = {
        path: file.url,
        type: file.typefile,
        name: file.name
      };
      this.dataMedia.push(sliderData);
    },
    async save(id = null) {
      if (this.$route.params.type != 'edit') {
        if (this.obj.name == '')
          return showMessage('', 'У материала должно быть имя', 'w');
        if (!this.subtypeMaterial)
          return showMessage('', 'Выберите Подтип для материала', 'w');
        if (!this.rootMaterial)
          return showMessage('', 'Выберите Тип для материала', 'w');
      }

      const dat = this.obj;

      if (!this.formData) this.formData = new FormData();

      id && this.formData.append('id', Number(id));

      this.rootMaterial &&
        this.formData.append('rootParentId', this.rootMaterial.id);

      this.formData.append('subtypeMaterialId', this.subtypeMaterial.id);
      this.formData.append('name', dat.name);

      // 3D печать Трубки, рукава гидравлические TEST
      Object.values(dat.characteristics).forEach(el => {
        el.used = el.znach ? true : false;
        return el;
      });
      this.formData.append(
        'characteristics',
        JSON.stringify(dat.characteristics)
      );

      this.formData.append('deliveryTime', dat.deliveryTime);

      this.formData.append(
        'units_measurement',
        JSON.stringify(dat.units_measurement)
      );
      this.formData.append('providers', this.providersId);
      this.formData.append('description', dat.description);
      this.formData.append('attention', this.attention);

      const files = this.arrFileGet.map(file => file.id);
      this.formData.append('file_base', JSON.stringify(files));

      this.loader = true;

      const res = await this.createNewMaterial(this.formData);
      this.loader = false;
      res &&
        showMessage(
          '',
          'Успешно!. Перенаправление на главную страницу...',
          's'
        );
      setTimeout(() => {
        this.$router.push('/basematerial');
        this.delitPathNavigate(this.$route.path);
      }, 3000);
    },
    async clickMat(mat, type) {
      if (type == 'type') {
        this.rootMaterial = mat;
        this.setOneTypeMaterialMytation(mat);
        if (mat.subtypeMaterialId && mat.instance_type != 1)
          this.filterMaterialBySubtype(mat.subtypeMaterials);
        this.obj.name = this.rootMaterial.name;
      }
      if (type == 'subtypeMaterial') {
        const mats = await this.getOneSubType(mat.id);
        if (!mats) return 0;

        this.subtypeMaterial = mats;
        if (this.subtypeMaterial.density)
          this.obj.characteristics.density.znach = this.subtypeMaterial.density;

        if (this.rootMaterial)
          this.obj.name =
            this.rootMaterial.name + ' ' + this.subtypeMaterial.name;
        else {
          this.obj.name = '';
          this.obj.name = this.obj.name + ' ' + mats.name;
        }
      }
    },
    delProvider(prov) {
      this.providers = this.providers.filter(pro => pro.id != prov.id);
      this.providersId = this.providersId.filter(el => el.id != prov.id);
    },
    updateInputSelect(mat) {
      this.obj.characteristics = mat.characteristics;
    },
    editGetDataMaterial() {
      this.updateInputSelect(this.getOneMaterial);

      if (
        !this.getOneMaterial ||
        !this.getOneMaterial.typeMaterial ||
        !this.getOneMaterial.subtypeMaterialId
      )
        return this.$router.push('/basematerial');

      this.filterMaterialById(this.getOneMaterial.typeMaterial.id);
      this.filterSubtypeMaterialById(this.getOneMaterial.subtypeMaterialId);

      this.subtypeMaterial = this.getOneMaterial.subtypeMaterial;
      this.rootMaterial = this.getOneMaterial.typeMaterial;
      this.attention = this.getOneMaterial.attention;

      this.obj.description = this.getOneMaterial.description;
      this.obj.name = this.getOneMaterial.name;

      if (this.getOneMaterial.deliveryTime)
        this.obj.deliveryTime = this.getOneMaterial.deliveryTime;

      if (this.getOneMaterial.units_measurement)
        this.obj.units_measurement = this.getOneMaterial.units_measurement;
      this.providers = this.getOneMaterial.providers;
      if (this.providers)
        this.providers.forEach(provider =>
          this.providersId.push({ id: provider.id })
        );
      if (this.$route.params.type == 'edit') {
        if (this.getOneMaterial.documents) {
          this.arrFileGet = this.getOneMaterial.documents;

          this.arrFileGet.forEach(file =>
            this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
          );
        }
      }
    },
    async changeTypeForEdit() {
      this.loader = true;
      this.isEditTypeSubtype = true;
      await this.getAllTypeMaterial();
      await this.getAllSubtypeMaterial();
      this.subtypeMaterialsToShow = this.allSubTypeMaterial;
      this.typeMaterialToShow = this.alltypeMaterials;
      this.loader = false;
    },
    async clearTypeSubtypeForEdit() {
      this.subtypeMaterialsToShow = [this.getOneMaterial.subtypeMaterial];
      this.typeMaterialToShow = [this.getOneMaterial.typeMaterial];
    },
    searchTypeMaterial(val) {
      this.searchTypeMutation(val);
    },
    searchPT(val) {
      this.searchSubtypeMaterial(val);
    },
    isEmptyForPug(obj) {
      return isEmpty(obj);
    },
    setDocs(doc) {
      this.itemFiles = doc;
      this.keyWhenModalGenerateFileOpen = random(1, 999);
    },
    addFileModal() {
      this.fileModalKey = random(1, 999);
      this.showModalFile = true;
    },
    exit() {
      this.$router.back();
      this.delitPathNavigate(this.$route.path);
    },
    async updateVariables() {
      this.loader = true;
      this.isEditTypeSubtype = false;
      const material = await this.fetchGetOneMaterial({
        id: this.$route.params.id,
        light: true
      });
      this.loader = false;
      if (!material) return this.exit();
      if (this.$route.params.type !== 'add') {
        this.subtypeMaterialsToShow = [material.subtypeMaterial];
        this.typeMaterialToShow = [material.typeMaterial];
      }

      this.loader = true;
      const includes = await this.getIncludeForMaterial({
        id: material.id,
        includes: ['documents', 'providers']
      });
      this.loader = false;

      if (includes?.documents) material.documents = includes.documents;
      if (includes?.providers) material.providers = includes.providers;
      this.addOneMaterial(material);
      this.editGetDataMaterial();
    },
    /**
     * Показываем характеристику по ключу
     */
    isShowCharacteristics(key) {
      const rootChars =
        this.rootMaterial?.characteristics &&
        this.rootMaterial?.characteristics[key]?.znach === 'permanent';

      const matChars =
        this.obj.characteristics && this.obj.characteristics[key]?.used;

      return rootChars || matChars ? true : false;
    }
  },
  async mounted() {
    if (['edit', 'copy'].includes(this.$route.params.type)) {
      if (!this.$route.params.id) return this.exit();
      await this.updateVariables();
    } else await this.changeTypeForEdit();
  }
};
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
