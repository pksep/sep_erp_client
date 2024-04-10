<template>
  <div>
    <h3>
      {{
        this.$route.params.type == 'edit' ? 'Редактировать' : 'Создать'
      }}
      поставщика
    </h3>
    <div class="block">
      <span>Наименование:</span>
      <input class="input_name" type="text" v-model="obj.name" />
      <span>ИНН:</span>
      <input type="text" v-model="obj.inn" />
      <span>КПП:</span>
      <input type="text" v-model="obj.cpp" />
      <label class="label" style="margin: 3px" for="attention">Выделить</label>
      <input
        style="width: 10px"
        type="checkbox"
        id="attention"
        v-model="attention"
      />
    </div>
    <div class="main_content">
      <div class="left_content">
        <div>
          <h3>Реквизиты</h3>
          <table class="recvizits">
            <tr v-for="(rek, index) in obj.rekvisit" :key="rek">
              <th>{{ rek.name }}</th>
              <td class="td-row">
                <input
                  type="text"
                  class="rek"
                  :value="rek.description"
                  @change="e => changeRek(e.target.value, index)"
                />
              </td>
            </tr>
          </table>
        </div>
        <div>
          <h3>Контакты</h3>
          <table class="recvizits">
            <tr
              class="td-row"
              v-for="(cont, index) in obj.contact"
              :key="cont"
              @click="getContact(cont, index)"
            >
              <th v-text="cont.initial"></th>
              <td v-text="cont.description"></td>
            </tr>
          </table>
          <div
            class="btn-control"
            v-if="hasRoleAcess('baseProvider', 'changeEverything')"
          >
            <button class="btn-small" @click="delContact" v-if="contact">
              Удалить
            </button>
            <button class="btn-small" @click="editContact" v-if="contact">
              Редактировать
            </button>
            <button class="btn-small btn-add" @click="addContact">
              Добавить
            </button>
          </div>
        </div>
        <div>
          <h3>Описание / Примечание</h3>
          <textarea
            maxlength="250"
            v-model="obj.description"
            cols="30"
            rows="10"
          ></textarea>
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
          <table style="width: 100%">
            <tr>
              <th>Файл</th>
            </tr>
            <tr
              class="td-row"
              v-for="doc in obj.documents"
              :key="doc"
              @click="clickDoc(doc)"
            >
              <td>{{ doc.name }}</td>
            </tr>
          </table>
          <div style="height: 50px">
            <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          </div>
          <div class="btn-control" style="margin-top: 50px">
            <button class="btn-small" @click="addFileModal">
              Добавить из базы
            </button>
          </div>
        </div>
        <h3 class="link_h3" @click="openMaterial" style="margin-top: 30px">
          Поставляемый материал
        </h3>
        <TableMaterialFilter :id_product="id_product" />

        <div v-if="materialList.length">
          <h3>Добавленные материалы</h3>
          <div>
            <table style="width: 100%">
              <tr>
                <th>Наименование</th>
              </tr>
              <tr
                v-for="material of materialList"
                :key="material"
                class="td-row"
              >
                <td>{{ material.mat.name }}</td>
              </tr>
            </table>
          </div>
        </div>

        <div>
          <h3 class="link_h3" @click="addInstrument" style="margin-top: 30px">
            Поставляемый Инструмент
          </h3>
          <div>
            <table style="width: 100%">
              <tr>
                <th>Наименование</th>
              </tr>
              <tr v-for="tool of toolList" :key="tool" class="td-row">
                <td>{{ tool.name }}</td>
              </tr>
            </table>
          </div>
        </div>

        <div>
          <h3 class="link_h3" @click="addEquipment" style="margin-top: 30px">
            Поставляемое оборудование
          </h3>
          <div>
            <table style="width: 100%">
              <tr>
                <th>Наименование</th>
              </tr>
              <tr
                v-for="equipment of equipmentList"
                :key="equipment"
                class="td-row"
              >
                <td>{{ equipment.name }}</td>
              </tr>
            </table>
          </div>
        </div>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="hasRoleAcess('baseProvider', 'changeEverything')"
    >
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="addProvider">
        Сохранить
      </button>
    </div>
    <AddContact
      :key="keyModal"
      @unmount="unmount"
      :parametrs="contact"
      v-if="isShow"
    />
    <ModalBaseMaterial
      :key="modalMaterialKey"
      v-if="modalMaterialIsShow"
      @unmount_material="unmount_material"
      :instanMaterial="3"
      :getOneMaterial="false"
      :matLightList="true"
      :allMaterial="materialList"
    />
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles"
      :key="keyWhenModalGenerateFileOpen"
    />
    <BaseTools
      :key="instrumentKey"
      v-if="instrumentMerIsShow"
      @unmount_instrument="unmount_instrument"
      :listInstrument="toolList"
    />
    <BaseEquipment
      :key="eqKey"
      v-if="eqIsShow"
      @unmount_eq="unmount_eq"
      :listEquipment="equipmentList"
    />
    <BaseFileModal
      v-if="showModalFile"
      :key="fileModalKey"
      :fileArrModal="obj.documents"
      @unmount="unmount_filemodal"
    />
  </div>
</template>
<script scoped>
import AddContact from './AddContact';
import { random, isEmpty } from 'lodash';
import OpensFile from '@/components/FileBase/OpenFile';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import BaseEquipment from '@/components/Equipment/ModalBaseEquipment';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import TableMaterialFilter from '@/components/BaseProvider/TableMaterialFilter';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import { PATH_TO_FILE_CDN } from '@/js/path';
import MediaSlider from '@/components/FileBase/MediaSlider';

export default {
  data() {
    return {
      obj: {
        id: null,
        name: '',
        inn: '',
        cpp: '',
        description: '',
        contact: [],
        rekvisit: [
          { name: 'Юр. адрес', description: '' },
          { name: 'Телефон', description: '' },
          { name: 'Сайт', description: '' },
          { name: 'Эл.почта', description: '' }
        ],
        materials: [],
        documents: []
      },
      keyModal: random(1, 999),
      isShow: false,
      contact: null,
      formData: null,
      materials: [],
      id_product: null,

      modalMaterialKey: random(1, 999),
      modalMaterialIsShow: false,
      materialList: [],
      toolList: [],
      equipmentList: [],
      toolListId: [],
      equipmentListId: [],

      itemFiles: null,
      keyWhenModalGenerateFileOpen: random(10, 999),
      instrumentKey: random(1, 999),
      instrumentMerIsShow: false,
      eqKey: random(1, 999),
      eqIsShow: false,
      attention: false,
      showModalFile: false,
      fileModalKey: random(1, 999),
      dataMedia: []
    };
  },
  computed: mapGetters(['getSetProvider', 'hasRoleAcess']),
  components: {
    BaseTools,
    BaseEquipment,
    AddContact,
    ModalBaseMaterial,
    OpensFile,
    TableMaterialFilter,
    BaseFileModal,
    MediaSlider
  },
  methods: {
    ...mapActions(['addOneProvider']),
    ...mapMutations(['delitPathNavigate']),
    unmount(data) {
      if (!data) return 0;
      if (this.contact)
        return (this.obj.contact[this.contact.index] = { ...data });
      this.obj.contact.push({ ...data });
    },
    unmount_material(res) {
      if (res.materialList) {
        this.obj.materials = [];
        for (const e of res.materialList) {
          this.obj.materials.push(e.mat.id);
        }
        this.materialList = res.materialList;
      }
    },
    unmount_eq(eqs) {
      this.eqs = [];
      if (!eqs) return false;
      this.equipmentList = eqs.equipmentList;
      this.equipmentListId = eqs.equipmentListId;
    },
    unmount_instrument(instrs) {
      this.toolList = [];
      if (!instrs) return false;

      this.toolList = instrs.instrumentList;
      this.toolListId = instrs.instrumentListId;
    },
    addContact() {
      this.contact = null;
      this.keyModal = random(1, 999);
      this.isShow = true;
    },
    getContact(cont, index) {
      this.contact = { cont, index };
    },
    delContact() {
      if (!this.contact) return 0;
      this.obj.contact = this.obj.contact.filter(
        (a, index) => index != this.contact.index
      );
    },
    editContact() {
      if (!this.contact) return 0;
      this.keyModal = random(1, 999);
      this.isShow = true;
    },
    changeRek(e, inx) {
      this.obj.rekvisit.forEach((rek, index) => {
        if (index == inx) this.obj.rekvisit[index].description = e.trim();
      });
    },
    addProvider() {
      if (this.obj.name.length < 5) return 0;

      if (!this.formData) this.formData = new FormData();

      this.formData.append('name', this.obj.name);
      const rekvisit = JSON.stringify(this.obj.rekvisit);
      this.formData.append('rekvisit', rekvisit);
      const contact = JSON.stringify(this.obj.contact);
      this.formData.append('contacts', contact);
      this.formData.append('inn', this.obj.inn);
      this.formData.append('cpp', this.obj.cpp);
      this.formData.append('description', this.obj.description);
      this.formData.append('id', this.obj.id);
      this.formData.append('attention', this.attention);
      this.formData.append('materialList', JSON.stringify(this.obj.materials));
      this.formData.append('toolListId', JSON.stringify(this.toolListId));
      this.formData.append(
        'equipmentListId',
        JSON.stringify(this.equipmentListId)
      );

      const files = this.obj.documents.map(file => file.id);
      this.formData.append('file_base', JSON.stringify(files));

      this.addOneProvider(this.formData);
      this.$router.push('/baseprovider');
      this.delitPathNavigate(this.$route.path);
    },
    file_unmount(e) {
      if (!e) return 0;
      this.formData = e.formData;
      if (
        this.formData.getAll('document') &&
        this.formData.getAll('document').length
      ) {
        for (let file of e.formData.getAll('document')) {
          this.obj.documents.push(file);
          const sliderData = {
            path: file.url,
            type: file.typefile,
            name: file.name
          };
          this.dataMedia.push(sliderData);
        }
      }
    },
    openMaterial() {
      this.modalMaterialKey = random(10, 999);
      this.modalMaterialIsShow = true;
    },
    clickDoc(files) {
      if (!files) return false;
      this.itemFiles = files;
      this.keyWhenModalGenerateFileOpen = random(10, 999);
    },
    exit() {
      this.$router.push('/baseprovider');
      this.delitPathNavigate(this.$route.path);
    },
    addInstrument() {
      this.instrumentKey = random(1, 999);
      this.instrumentMerIsShow = true;
    },
    addEquipment() {
      this.eqIsShow = true;
      this.eqKey = random(10, 999);
    },
    unmount_filemodal(res) {
      if (res) this.obj.documents = res;
      this.obj.documents.forEach(file =>
        this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );
    },
    addFileModal() {
      this.fileModalKey = random(1, 999);
      this.showModalFile = true;
    }
  },
  async mounted() {
    if (this.$route.params.type == 'edit') {
      if (isEmpty(this.getSetProvider)) this.$router.push('/baseprovider');

      const provider = this.getSetProvider;
      if (provider.equipments && provider.equipments.length) {
        this.equipmentList = provider.equipments;
        this.equipmentListId = provider.equipments.map(eq => eq.id);
      }
      if (provider.nameInstans && provider.nameInstans.length) {
        this.toolList = provider.nameInstans;
        this.toolListId = provider.nameInstans.map(tool => tool.id);
      }
      this.materials = provider.materials;
      this.obj.id = provider.id;
      this.obj.name = provider.name;
      this.obj.inn = provider.inn;
      this.obj.cpp = provider.cpp;
      this.attention = provider.attention;
      this.obj.description = provider.description;

      if (provider.contacts) this.obj.contact = JSON.parse(provider.contacts);

      if (provider.rekvisit) this.obj.rekvisit = JSON.parse(provider.rekvisit);
      if (provider.documents) this.obj.documents = provider.documents;
      this.obj.documents.forEach(file =>
        this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );

      if (provider.materials.length) this.id_product = provider.id;
    }
  }
};
</script>

<style scoped>
.pointer-files-to-add {
  margin: 10px;
  height: 120px;
  display: flex;
}
.pointer-files-to-add label {
  display: flex;
  align-items: center;
}
.rek {
  border: none;
  width: 95%;
}
.block {
  width: 1050px;
}
.block * {
  margin: 5px;
}
.input_name {
  width: 310px;
}
.recvizits td {
  width: 400px;
}
.recvizits th {
  width: 169px;
}
textarea {
  width: 100%;
}
.left_content {
  width: 600px;
}
.right_content {
  width: 600px;
  margin-left: 40px;
}
.main_content {
  display: flex;
  margin-bottom: 50px;
}
.material_post_table th,
td {
  width: 33%;
}
.material_post_table {
  width: 100%;
}
.scroll-table {
  width: 100%;
  height: 450px;
}
</style>
