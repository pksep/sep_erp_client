<template>
  <div class="main_block_content">
    <div class="left_content">
      <h3>Создать деталь</h3>
      <div class="block title_block">
        <p>
          <span>Артикул: </span><input type="text" v-model.trim="obj.articl" />
          <span>Наименование: </span
          ><input type="text" v-model.trim="obj.name" />
          <span>Ответственный: </span>
          <select class="select-small sle" v-model="obj.responsible">
            <option v-for="user in getUsers" :key="user" :value="user.id">
              {{ user.login }}
            </option>
          </select>
          <label class="label" for="attention">Выделить</label>
          <input type="checkbox" id="attention" v-model="attention" />
        </p>
      </div>

      <div class="content_left_block">
        <div class="content_left_block_left">
          <div>
            <h3>Комплектация</h3>
            <table class="tables_bf">
              <tr>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>Ед.</th>
                <th>Кол-вл</th>
              </tr>
              <tr>
                <th colspan="4">Расходные материалы (Тип РМ)</th>
              </tr>
              <tr v-for="material in materialList" :key="material.mat">
                <td>{{ material.art }}</td>
                <td>{{ material.mat.name }}</td>
                <td>
                  <span v-if="material.ez == 1"> шт</span>
                  <span v-if="material.ez == 2"> л </span>
                  <span v-if="material.ez == 3"> кг</span>
                  <span v-if="material.ez == 4"> м </span>
                  <span v-if="material.ez == 5"> м.куб</span>
                </td>
                <td>{{ material.kol }}</td>
              </tr>
            </table>
            <ModalBaseMaterial
              :key="modalMaterialKey"
              v-if="modalMaterialIsShow"
              @unmount_material="unmount_material"
              :instanMaterial="3"
              :getOneMaterial="false"
              :allMaterial="materialList"
            />
            <div
              class="btn-control"
              v-if="hasRoleAcess('baseDetal', 'changeEverything')"
            >
              <button class="btn-small btn-add" @click="addPokMat">
                Добавить
              </button>
            </div>
          </div>
          <div>
            <h3>Описание / Примечание</h3>
            <textarea
              maxlength="250"
              class="textarea"
              v-model.trim="obj.description"
              cols="30"
              rows="10"
            ></textarea>
          </div>
        </div>
        <div class="content_left_block_right">
          <div>
            <h3>Параметры детали</h3>
            <table class="tables_bf">
              <tr>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Значение</th>
              </tr>
              <tr>
                <td>
                  Норма времени подготовительная (учитывается только один раз
                  при изготовлении партии)
                </td>
                <td class="center">{{ obj.parametrs.preTime.ez }}</td>
                <td class="center">{{ obj.parametrs.preTime.znach }}</td>
              </tr>
              <tr>
                <td>Норма времени вспомогателная</td>
                <td class="center">{{ obj.parametrs.helperTime.ez }}</td>
                <td class="center">{{ obj.parametrs.helperTime.znach }}</td>
              </tr>
              <tr>
                <td>Норма времени основная</td>
                <td class="center">{{ obj.parametrs.mainTime.ez }}</td>
                <td class="center">{{ obj.parametrs.mainTime.znach }}</td>
              </tr>
            </table>
          </div>
          <div>
            <HaracteristicZag
              @unmount_har_zam="unmount_har_zam"
              :acess="hasRoleAcess('baseDetal', 'changeEverything')"
            />
          </div>

          <h3 class="link_h3" @click="showTechProcess">
            Технологический процес
          </h3>
          <TechProcess
            v-if="techProcessIsShow"
            :key="techProcessKey"
            @unmount="unmount_tech_process"
            :techProcessID="techProcessID"
          />
          <h3 class="link_h3">Себестоимость</h3>
          <h3 class="link_h3">История изменений</h3>
          <h3 class="link_h3">Принадлежность</h3>
        </div>
      </div>
      <div
        class="container__out-btn-control"
        v-if="hasRoleAcess('baseDetal', 'changeEverything')"
      >
        <div class="btn-control out-btn-control control-save">
          <button class="btn-status" @click="exit">Отменить</button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            @click="saveDetal"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>

    <div class="right_content">
      <div>
        <div v-if="dataMedia">
          <h3>Медиа файлы</h3>
          <MediaSlider
            v-if="dataMedia"
            :static="true"
            :data="dataMedia"
            :key="dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
          />
        </div>
        <h3>Документы</h3>
        <MiniTableDocument
          :arrFileGet="documentsData"
          @unmount="setDocs"
          style="margin-top: 50px"
          :key="documentsData.length"
        />
        <div style="height: 50px">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
        </div>
      </div>
      <div
        class="btn-control"
        v-if="hasRoleAcess('baseDetal', 'changeEverything')"
      >
        <button
          class="btn-small"
          @click="addFileModal"
          style="margin-top: 50px"
        >
          Добавить из базы
        </button>
      </div>
    </div>
    <BaseFileModal
      v-if="showModalFile"
      :key="fileModalKey"
      :fileArrModal="documentsData"
      @unmount="unmount_filemodal"
      :search="this.obj.articl"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import TechProcess from './TechProcessModal';
import HaracteristicZag from './HaracteristicZag';
import { mapActions, mapMutations, mapGetters } from 'vuex';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import { PATH_TO_FILE_CDN } from '@/js/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import MiniTableDocument from '@/components/FileBase/MiniTable';

export default {
  data() {
    return {
      obj: {
        articl: '',
        name: '',
        responsible: '',
        description: '',
        parametrs: {
          preTime: { ez: 'ч', znach: '' },
          helperTime: { ez: 'ч', znach: '' },
          mainTime: { ez: 'ч', znach: '' }
        },
        characteristic: [{ name: 'Масса детали', ez: 'кг', znach: 0 }],
        workpiece_characterization: {
          dxl: {
            d: 0,
            l: 0
          },
          length: 0,
          width: 0,
          height: 0,
          wallThickness: 0,
          outsideDiameter: 0,
          thickness: 0,
          areaCrossSectional: 0,
          mass: 0,
          trash: 0
        }
      },
      showModalFile: false,
      fileModalKey: random(1, 999),
      formData: null,
      modalMaterialKey: random(10, 999),
      modalMaterialIsShow: false,
      mat_zag: null,
      mat_zag_zam: null,
      materialList: [],
      documentsData: [],
      selectHaracteristic: null,
      techProcessIsShow: false,
      techProcessKey: random(10, 999),
      variableDensity: 0,
      techProcessID: localStorage.getItem('tpID') || null,
      attention: false,

      data_arr: [],
      loader: false,
      dataMedia: []
    };
  },
  watch: {
    'obj.articl': function (val, last_val) {
      if (!last_val) return false;
      for (const art of this.data_arr) {
        if (art.articl?.toLowerCase() == val?.trim()?.toLowerCase())
          return showMessage(
            '',
            'Объект с такими характеристиками уже существует',
            'w'
          );
      }
    }
  },
  computed: mapGetters(['getUsers', 'hasRoleAcess']),
  components: {
    ModalBaseMaterial,
    TechProcess,
    BaseFileModal,
    HaracteristicZag,
    MediaSlider,
    MiniTableDocument
  },
  methods: {
    ...mapActions(['createNewDetal', 'getAllUsers', 'getAllDetalsArticl']),
    ...mapMutations(['delitPathNavigate']),
    unmount_filemodal(res) {
      if (res) this.documentsData = res;
      this.documentsData.forEach(file =>
        this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );
    },
    unmount_har_zam({
      workpiece_characterization,
      characteristic,
      mat_zag,
      mat_zag_zam
    }) {
      this.mat_zag = mat_zag;
      this.mat_zag_zam = mat_zag_zam;
      this.obj.workpiece_characterization = workpiece_characterization;
      this.obj.characteristic = characteristic;
    },
    unmount_tech_process(tp) {
      if (!tp?.id) return false;

      this.techProcessID = tp.id;
      localStorage.setItem('tpID', this.techProcessID);
      if (tp.opers.length) {
        this.obj.parametrs.preTime.znach = 0;
        this.obj.parametrs.helperTime.znach = 0;
        this.obj.parametrs.mainTime.znach = 0;
        tp.opers.forEach(op => {
          this.obj.parametrs.preTime.znach =
            Number(this.obj.parametrs.preTime.znach) + Number(op.preTime);
          this.obj.parametrs.helperTime.znach =
            Number(this.obj.parametrs.helperTime.znach) + Number(op.helperTime);
          this.obj.parametrs.mainTime.znach =
            Number(this.obj.parametrs.mainTime.znach) + Number(op.mainTime);
        });
        this.obj.parametrs.preTime.znach = (
          this.obj.parametrs.preTime.znach / 60
        ).toFixed(2);
        this.obj.parametrs.helperTime.znach = (
          this.obj.parametrs.helperTime.znach / 60
        ).toFixed(2);
        this.obj.parametrs.mainTime.znach = (
          this.obj.parametrs.mainTime.znach / 60
        ).toFixed(2);
      }
    },
    file_unmount(e) {
      if (!e) return 0;
      this.formData = e.formData;

      for (const file of this.formData.getAll('document')) {
        this.documentsData.push(file);
        const sliderData = {
          path: file.url,
          type: file.typefile,
          name: file.name
        };
        this.dataMedia.push(sliderData);
      }
    },
    unmount_material(mat) {
      if (mat) this.materialList = mat.materialList;
    },
    async saveDetal() {
      if (this.obj.name.length < 3) return 0;
      if (!this.formData) this.formData = new FormData();

      this.formData.append('techProcessID', this.techProcessID || null);
      this.formData.append('name', this.obj.name);
      this.formData.append('articl', this.obj.articl);
      this.formData.append('responsible', this.obj.responsible);
      this.formData.append('description', this.obj.description);
      this.formData.append('parametrs', JSON.stringify(this.obj.parametrs));
      this.formData.append(
        'characteristic',
        JSON.stringify(this.obj.characteristic)
      );
      this.formData.append(
        'workpiece_characterization',
        JSON.stringify(this.obj.workpiece_characterization)
      );
      this.formData.append('attention', this.attention);

      const files = this.documentsData.map(file => file.id);
      this.formData.append('file_base', JSON.stringify(files));

      this.formData.append('mat_zag', this.mat_zag ? this.mat_zag.id : null);
      this.formData.append(
        'mat_zag_zam',
        this.mat_zag_zam ? this.mat_zag_zam.id : null
      );

      // Пробегаемся по материалам и добавляем нужные поля
      if (this.materialList.length > 0) {
        for (let mat = 0; mat < this.materialList.length; mat++) {
          this.materialList[mat].mat = {
            id: this.materialList[mat].mat.id,
            name: this.materialList[mat].mat.name
          };
          if (mat == this.materialList.length - 1)
            this.formData.append(
              'materialList',
              JSON.stringify(this.materialList)
            );
        }
      }

      const res = await this.createNewDetal(this.formData);
      return this.routeToBaseDetal(res);
    },
    routeToBaseDetal(status = false) {
      if (status)
        showMessage(
          '',
          'Деталь усешно создана. Перенаправление на главную страницу...',
          's'
        );
      else showMessage('', 'Произошла ошибка при создании детали...', 'e');

      setTimeout(() => {
        this.$router.push('/basedetals');
        this.delitPathNavigate(this.$route.path);
      }, 3000);
    },
    addPokMat() {
      this.modalMaterialKey = random(10, 999);
      this.modalMaterialIsShow = true;
    },
    showTechProcess() {
      this.techProcessIsShow = true;
      this.techProcessKey = random(1, 999);
    },
    exit() {
      this.$router.push('/basedetals');
      this.delitPathNavigate(this.$route.path);
    },
    addFileModal() {
      this.fileModalKey = random(1, 999);
      this.showModalFile = true;
    }
  },
  async mounted() {
    this.loader = true;
    await this.getAllUsers({ light: true, checked_caсhе: false });
    this.data_arr = await this.getAllDetalsArticl();
    this.loader = false;
  }
};
</script>

<style scoped>
.sle {
  background-color: white;
}
select {
  width: 100px;
}
.absolute_znach {
  position: absolute;
  margin-left: 90px;
  margin-top: -21px;
  user-select: none;
}
.control-save {
  width: 60%;
  position: fixed;
  bottom: 10px;
  background-color: white;
}
.small {
  width: 120px;
}
.tr_haracteristic td {
  height: 10px;
}
.title_block {
  width: 100%;
  display: flex;
  justify-content: space-between;
}
.title_block p * {
  margin-left: 5px;
}
.title_block input {
  width: 190px;
}
.content_left_block {
  width: 100%;
  display: flex;
}
.content_left_block > div {
  margin: 10px;
}
.tables_bf th {
  width: 100%;
}
.content_left_block_left {
  width: 50%;
}
.content_left_block_right {
  width: 50%;
}
.left_content {
  width: 1050px;
}
.main_block_content {
  display: flex;
}
textarea {
  width: 100%;
}
.right_content {
  padding: 10px;
  margin-top: 20px;
}
.right_content h3 {
  margin-left: 40px;
}
</style>
