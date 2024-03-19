<template>
  <div class="main_block_content">
    <h3>Создать изделие</h3>
    <div class="block title_block">
      <p>
        <span>Заводской номер: </span
        ><input type="text" v-model.trim="obj.fabricNumber" />
      </p>
      <p>
        <span>Артикул: </span><input type="text" v-model.trim="obj.articl" />
      </p>
      <p>
        <span>Наименование: </span><input type="text" v-model.trim="obj.name" />
      </p>
      <p>
        <span>Ответственный: </span>
        <select class="select-small sle" v-model="obj.responsible">
          <option v-for="user in getUsers" :key="user" :value="user.id">
            {{ user.login }}
          </option>
        </select>
      </p>
      <p>
        <label class="label" for="attention">Выделить</label>
        <input type="checkbox" id="attention" v-model="attention" />
      </p>
    </div>
    <div class="content_block">
      <div class="left_content">
        <div class="content_left_block">
          <div class="content_left_block_left">
            <div>
              <h3>Комплектация</h3>
              <TableSpetification
                :listCbed="listCbed"
                :listDetal="listDetal"
                :listPokDet="listPokDet"
                :materialList="materialList"
                :type_izd="'izd'"
              />
              <!-- Покупные Детали -->
              <ModalBaseMaterial
                :key="modalMaterialKey"
                v-if="modalMaterialIsShow"
                @unmount_material="unmount_material"
                :instanMaterial="instanMaterial"
                :getOneMaterial="false"
                :allMaterial="listMaterials"
              />
              <BaseDetalModal
                v-if="showBFM"
                :key="generateKeyBFM"
                @responsDetal="responsDetal"
                :getListDetal="true"
                :listDetal="listDetal"
              />
              <div class="btn-control">
                <select
                  class="btn-add select-small"
                  v-model="select_model"
                  @change="changeSelected"
                >
                  <option value="1">Добавить</option>
                  <option value="2">Сборочную единицу (тип СБ)</option>
                  <option value="3">Деталь (тип Д)</option>
                  <option value="4">
                    Стандартную или покупную деталь (тип ПД)
                  </option>
                  <option value="5">Расходный материал (тип РМ)</option>
                </select>
              </div>
              <div>
                <h3>Параметры</h3>
                <table class="tables_bf">
                  <tr>
                    <th>Наименование</th>
                    <th>ЕИ</th>
                    <th>Значение</th>
                  </tr>
                  <tr
                    class="tr_haracteristic td-row"
                    v-for="(par, inx) in obj.parametrs"
                    :key="par"
                    @click="selectParametrs = { par, inx }"
                  >
                    <td>
                      <input
                        type="text"
                        :value="par.name"
                        class="inputs-small"
                        @change="
                          (e) => changeParametrs(e.target.value, 'name', inx)
                        "
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        :value="par.ez"
                        style="width: 50px; text-align: center"
                        class="inputs-small small"
                        @change="
                          (e) => changeParametrs(e.target.value, 'ez', inx)
                        "
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        :value="par.znach"
                        style="width: 50px; text-align: center"
                        class="inputs-small"
                        @change="
                          (e) => changeParametrs(e.target.value, 'znach', inx)
                        "
                      />
                    </td>
                  </tr>
                </table>
                <div
                  class="btn-control"
                  v-if="hasRoleAcess('baseProduct', 'changeEverything')"
                >
                  <button class="btn-add btn-small" @click="addParametrs">
                    Добавить
                  </button>
                  <button class="btn-small" @click="removeParametrs">
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="content_left_block_right">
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
            <div>
              <h3>Документы</h3>
              <div style="height: 50px">
                <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
              </div>
              <div
                class="btn-control"
                style="margin-top: 20px"
                v-if="hasRoleAcess('baseProduct', 'changeEverything')"
              >
                <button class="btn-small" @click="addFileModal">
                  Добавить из базы
                </button>
              </div>
            </div>

            <h3 class="link_h3" @click="showTechProcess" v-if="tp">
              Технологический процес
              <span style="font-size: 12px">
                ({{
                  tp && tp.operations ? tp.operations.length : '0'
                }}
                операции)</span
              >
            </h3>
            <h3 v-else class="link_h3" @click="createTechProcess">
              Добавить технологический процесс
            </h3>

            <h3 class="link_h3">Себестоимость</h3>
            <h3 class="link_h3">История изменений</h3>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          v-if="hasRoleAcess('baseProduct', 'changeEverything')"
        >
          <div class="btn-control out-btn-control control-save">
            <button class="btn-status" @click="exit">Отменить</button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="saveProduct"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>

      <div class="right_content">
        <div>
          <h3>Характеристики</h3>
          <table class="tables_bf">
            <tr>
              <th>Наименование</th>
              <th>ЕИ</th>
              <th>Значение</th>
            </tr>
            <tr
              class="tr_haracteristic td-row"
              v-for="(har, inx) in obj.characteristic"
              :key="har"
              @click="selectHaracteristic = { har, inx }"
            >
              <td>
                <input
                  type="text"
                  :value="har.name"
                  class="inputs-small"
                  @change="
                    (e) => changeHaracteristic(e.target.value, 'name', inx)
                  "
                />
              </td>
              <td>
                <input
                  type="text"
                  :value="har.ez"
                  style="width: 50px; text-align: center"
                  class="inputs-small small"
                  @change="
                    (e) => changeHaracteristic(e.target.value, 'ez', inx)
                  "
                />
              </td>
              <td>
                <input
                  type="text"
                  :value="har.znach"
                  style="width: 50px; text-align: center"
                  class="inputs-small"
                  @change="
                    (e) => changeHaracteristic(e.target.value, 'znach', inx)
                  "
                />
              </td>
            </tr>
          </table>
          <div
            class="btn-control"
            v-if="hasRoleAcess('baseProduct', 'changeEverything')"
          >
            <button class="btn-add btn-small" @click="addHaracteristic">
              Добавить
            </button>
            <button class="btn-small" @click="removeHaracteristic">
              Удалить
            </button>
          </div>
        </div>
        <h3 class="link_h3">Принадлежность</h3>
      </div>
    </div>
    <BaseCbedModal
      v-if="showCbed"
      :key="generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :listCbed="listCbed"
    />
    <BaseFileModal
      v-if="showModalFile"
      :key="fileModalKey"
      :fileArrModal="documentsData"
      @unmount="unmount_filemodal"
      :search="this.obj.articl"
    />
    <TechProcess
      v-if="techProcessKey"
      :key="techProcessKey"
      :type_open="type_open_techprocess"
      :izd_type="'product'"
      @unmount="unmount_tech_process"
      :techProcessID="techProcessID"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { mapActions, mapMutations, mapGetters } from 'vuex';
import BaseCbedModal from '@/components/CbEd/BaseCbedModal';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import TechProcess from '@/components/BaseDetal/TechProcessModal';
import BaseDetalModal from '@/components/BaseDetal/BaseDetalModal';
import TableSpetification from '@/components/CbEd/TableSptification';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';

export default {
  data() {
    return {
      obj: {
        articl: '',
        name: '',
        responsible: '',
        description: '',
        parametrs: [{ name: 'Норма времени на сборку', ez: 'ч', znach: 0 }],
        characteristic: [
          { name: 'Рекомендуемый остаток', ez: 'шт', znach: 0 },
          { name: 'Минимальный остаток', ez: 'шт', znach: 0 },
        ],
        fabricNumber: '',
      },
      attention: false,
      docFiles: [],
      formData: null,
      modalMaterialKey: random(10, 999),
      modalMaterialIsShow: false,
      materialList: [],
      listPokDet: [],
      listDetal: [],
      listCbed: [],

      listMaterials: [],

      selectHaracteristic: null,
      selectParametrs: null,

      techProcessKey: null,
      inputMassZag: 0,
      variableDensity: 0,
      techProcessID: localStorage.getItem('tpID') || null,
      tp: null,
      documentsData: [],

      select_model: 1,

      showBFM: false,
      generateKeyBFM: random(1, 999),

      showCbed: false,
      generateKeyCbed: random(1, 999),

      showModalFile: false,
      fileModalKey: random(1, 999),
      data_arr: [],
      loader: false,
    };
  },
  watch: {
    'obj.articl': function (val, last_val) {
      if (!last_val) return false;
      for (const art of this.data_arr) {
        if (art?.articl?.toLowerCase() == val?.trim()?.toLowerCase())
          return showMessage(
            '',
            'Объект с такими характеристиками уже существует',
            'w',
          );
      }
    },
  },
  computed: mapGetters(['getUsers', 'getRoleAccesses', 'hasRoleAcess']),
  components: {
    ModalBaseMaterial,
    TechProcess,
    BaseDetalModal,
    BaseCbedModal,
    BaseFileModal,
    TableSpetification,
  },
  methods: {
    ...mapActions(['createNewProduct', 'getAllUsers', 'getAllArticlProduct']),
    ...mapMutations(['delitPathNavigate']),
    unmount_tech_process(tp) {
      if (!tp?.id) return false;
      this.techProcessID = tp.id;
      this.tp = tp;
      localStorage.setItem('tpID', this.techProcessID);
      if (tp.opers.length) {
        this.obj.parametrs[0].znach = 0;
        tp.opers.forEach((op) => {
          this.obj.parametrs[0].znach =
            Number(this.obj.parametrs[0].znach) +
            (Number(op.preTime) + Number(op.helperTime) + Number(op.mainTime));
        });
        this.obj.parametrs[0].znach = (
          this.obj.parametrs[0].znach / 60
        ).toFixed(2);
      }
    },
    file_unmount(e) {
      if (!e) return 0;
      this.formData = e.formData;
    },
    unmount_filemodal(res) {
      if (res) this.documentsData = res;
    },
    unmount_material(mat) {
      if (this.instanMaterial == 2) this.listPokDet = mat.materialList;
      if (this.instanMaterial == 3) this.materialList = mat.materialList;
    },
    createTechProcess() {
      this.techProcessKey = random(1, 999);
      this.type_open_techprocess = 'create';
    },
    saveProduct() {
      if (this.obj.name.length < 3)
        return showMessage(
          '',
          'Наименование должно быть длинее или равно 2-м символам',
          'w',
        );

      if (!this.formData) this.formData = new FormData();

      this.formData.append('techProcessID', this.techProcessID || null);
      this.formData.append('name', this.obj.name);
      this.formData.append('articl', this.obj.articl);
      this.formData.append('responsible', this.obj.responsible);
      this.formData.append('description', this.obj.description);
      this.formData.append('parametrs', JSON.stringify(this.obj.parametrs));
      this.formData.append(
        'characteristic',
        JSON.stringify(this.obj.characteristic),
      );
      this.formData.append('fabricNumber', this.obj.fabricNumber);
      this.formData.append('attention', this.attention);

      if (this.listDetal.length)
        this.formData.append('listDetal', JSON.stringify(this.listDetal));
      if (this.listCbed.length)
        this.formData.append('listCbed', JSON.stringify(this.listCbed));

      for (let mat = 0; mat < this.listPokDet.length; mat++) {
        this.listPokDet[mat].mat = {
          id: this.listPokDet[mat].mat.id,
          name: this.listPokDet[mat].mat.name,
        };
        if (mat == this.listPokDet.length - 1)
          this.formData.append('listPokDet', JSON.stringify(this.listPokDet));
      }

      for (let mat = 0; mat < this.materialList.length; mat++) {
        this.materialList[mat].mat = {
          id: this.materialList[mat].mat.id,
          name: this.materialList[mat].mat.name,
        };
        if (mat == this.materialList.length - 1)
          this.formData.append(
            'materialList',
            JSON.stringify(this.materialList),
          );
      }

      if (this.documentsData.length) {
        const new_array = [];
        for (let inx in this.documentsData) {
          new_array.push(this.documentsData[inx].id);
        }
        this.formData.append('file_base', JSON.stringify(new_array));
      }

      showMessage(
        '',
        'Сборочная единица усешно создана. Перенаправление на главную страницу...',
        's',
      );

      this.createNewProduct(this.formData);

      setTimeout(() => {
        this.$router.back();
        this.delitPathNavigate(this.$route.path);
      }, 3000);
    },
    changeSelected() {
      switch (this.select_model) {
        case '2':
          this.showCbed = true;
          this.generateKeyCbed = random(1, 999);
          break;
        case '3':
          this.showBFM = true;
          this.generateKeyBFM = random(1, 11999);
          break;
        case '4':
          this.instanMaterial = 2;
          this.listMaterials = this.listPokDet;
          this.modalMaterialKey = random(10, 999);
          this.modalMaterialIsShow = true;
          break;
        case '5':
          this.instanMaterial = 3;
          this.listMaterials = this.materialList;
          this.modalMaterialKey = random(10, 999);
          this.modalMaterialIsShow = true;
          break;
      }
      this.select_model = 1;
    },
    responsDetal(detal) {
      this.listDetal = detal;
    },
    addHaracteristic() {
      this.obj.characteristic.push({ name: '', ez: '', znach: '' });
    },
    addParametrs() {
      this.obj.parametrs.push({ name: '', ez: '', znach: '' });
    },
    removeHaracteristic() {
      if (this.selectHaracteristic.inx < 2) return false;
      if (this.selectHaracteristic) {
        this.obj.characteristic.splice(this.selectHaracteristic.inx, 1);
        this.selectHaracteristic = null;
      }
    },
    removeParametrs() {
      if (this.selectParametrs) {
        this.obj.parametrs.splice(this.selectParametrs.inx, 1);
        this.selectParametrs = null;
      }
    },
    changeHaracteristic(val, inst, inx) {
      if (inst == 'name') this.obj.characteristic[inx].name = val;
      if (inst == 'ez') this.obj.characteristic[inx].ez = val;
      if (inst == 'znach') this.obj.characteristic[inx].znach = val;
    },
    changeParametrs(val, inst, inx) {
      if (inst == 'name') this.obj.parametrs[inx].name = val;
      if (inst == 'ez') this.obj.parametrs[inx].ez = val;
      if (inst == 'znach') this.obj.parametrs[inx].znach = val;
    },
    showTechProcess() {
      this.techProcessIsShow = true;
      this.techProcessKey = random(1, 999);
    },
    exit() {
      this.$router.back();
      this.delitPathNavigate(this.$route.path);
    },
    responsCbed(res) {
      this.listCbed = res;
    },
    addFileModal() {
      this.fileModalKey = random(1, 999);
      this.showModalFile = true;
    },
  },
  async mounted() {
    this.loader = true;
    await this.getAllUsers({ light: true, checked_caсhе: false });
    this.data_arr = await this.getAllArticlProduct();
    this.loader = false;
  },
};
</script>

<style scoped>
.sle {
  background-color: white;
}
.content_block {
  display: flex;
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
.td_center {
  text-align: center;
}
.title_block {
  display: flex;
  align-items: center;
}
.title_block * {
  margin-left: 5px;
}
.title_block input[type='text'] {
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
textarea {
  width: 100%;
}
.right_content {
  padding: 10px;
}
.td_link {
  cursor: pointer;
  user-select: none;
  text-decoration: underline;
  color: rgb(17, 90, 124);
  font-size: 14px;
  text-align: center;
  font-weight: bold;
}
.td_link:hover {
  color: rgb(36, 140, 189);
}
.select-small {
  width: 110px;
}
</style>
