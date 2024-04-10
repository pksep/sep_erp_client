<template>
  <div>
    <div>
      <h3>Редактировать оборудование</h3>
      <div class="block block_name">
        <p class="name_p">
          <span> Наименование: </span
          ><input type="text" v-model.trim="obj.name" />
          <label class="label" style="margin: 3px" for="attention"
            >Выделить</label
          >
          <input
            style="width: 10px"
            type="checkbox"
            id="attention"
            v-model="attention"
          />
        </p>
        <p class="name_p">
          <span> Ответственный: </span>
          <select class="select-small sle" v-model="obj.responsible">
            <option v-for="user in getUsers" :key="user" :value="user.id">
              {{ user.login }}
            </option>
          </select>
        </p>
      </div>
    </div>
    <div class="main_contents">
      <div class="left_content">
        <div>
          <h3>Выбор типа и подтипа</h3>
          <div>
            <TableMaterial
              :title="'Тип (инструмента или оснастки)'"
              :alltypeM="allEquipmentType"
              :type="'T'"
              :width="'width-260'"
              @clickMat="clickEquipment"
            />
            <TableMaterial
              :title="'Подтип'"
              :alltypeM="allEquipmentPType"
              :width="'width-260'"
              :type="'PT'"
              @clickMat="clickEquipmentPT"
            />
          </div>
        </div>
        <div>
          <h3>Описание / примечание</h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            v-model.trim="obj.description"
          ></textarea>
        </div>
        <h3>История изменений</h3>
        <h3>Принадлежность</h3>
      </div>
      <div class="right_content">
        <div>
          <h3>Параметра</h3>
          <div class="block inputs_block">
            <p>
              <span>Срок поставки в днях: </span>
              <input type="text" v-model.trim="obj.deliveryTime" />
            </p>
            <p>
              <span>Инвентарный №: </span>
              <input type="text" v-model.trim="obj.invNymber" />
            </p>
          </div>
        </div>
        <div>
          <h3>Поставщики</h3>
          <table class="table_provider">
            <tr>
              <th>ИНН</th>
              <th>Наименование</th>
            </tr>
            <tr v-for="prov in providers" :key="prov">
              <td>{{ prov.inn }}</td>
              <td>{{ prov.name }}</td>
            </tr>
          </table>
          <ListProvider
            @unmount="pushProvider"
            :key="keyWhenModalListProvider"
            v-if="showProvider"
          />
          <div
            class="btn-control"
            v-if="hasRoleAcess('baseEquipment', 'changeEverything')"
          >
            <button class="btn-small btn-add" @click="addProvider">
              Добавить из базы
            </button>
          </div>
        </div>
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
        <div class="pointer-files-to-add">
          <label for="docsFileSelected"
            >Перенесите сюда файлы или кликните для добавления с вашего
            компьютера.</label
          >
          <input
            id="docsFileSelected"
            @change="e => addDock(e)"
            type="file"
            style="display: none"
            required
            multiple
          />
        </div>
        <div v-if="documents.length > 0">
          <h3>Документы</h3>
          <table class="file_table">
            <tr>
              <th>Файл</th>
            </tr>
            <tr
              class="td-row"
              v-for="doc in documents"
              :key="doc"
              @click="setDocs(doc)"
            >
              <td>{{ doc.name }}</td>
            </tr>
          </table>
          <div
            class="btn-control"
            v-if="hasRoleAcess('baseEquipment', 'changeEverything')"
          >
            <button class="btn-small" @click="openDock">Открыть</button>
            <button class="btn-small" @click="removeFile">Удалить</button>
          </div>
        </div>
        <AddFile
          :parametrs="docFiles"
          :typeGetFile="'getfile'"
          v-if="isChangeFolderFile"
          @unmount="file_unmount"
          :key="keyWhenModalGenerate"
        />
        <div class="btn-control" style="margin-top: 50px">
          <button class="btn-small" @click="addFileModal">
            Добавить из базы
          </button>
        </div>
        <h3 @click="addInstrument" class="link_h3">
          Привязанный инструмент или оснастка
        </h3>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="hasRoleAcess('baseEquipment', 'changeEverything')"
    >
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="saveEquipment">
        Сохранить
      </button>
    </div>
    <OpensFile
      :parametrs="itemFiles"
      v-if="showFile"
      :key="keyWhenModalGenerateFileOpen"
    />
    <BaseTools
      :listInstrument="listInstrument"
      :key="instrumentKey"
      v-if="instrumentIsShow"
      @unmount_instrument="unmount_instrument"
    />
    <BaseFileModal
      v-if="showModalFile"
      :key="fileModalKey"
      :fileArrModal="documents"
      @unmount="unmount_filemodal"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { showMessage } from '@/js/';
import { isEmpty, random } from 'lodash';
import AddFile from '@/components/FileBase/AddFile';
import OpensFile from '@/components/FileBase/OpenFile';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import TableMaterial from '@/components/Materials/TableMaterial';
import ListProvider from '@/components/BaseProvider/ListProvider';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import { PATH_TO_FILE_CDN } from '@/js/path';
import MediaSlider from '@/components/FileBase/MediaSlider';

export default {
  data() {
    return {
      listInstrument: null,
      equipmentT: null,
      equipmentPT: null,
      docFiles: [],
      formData: null,
      isChangeFolderFile: false,
      keyWhenModalGenerate: random(10, 999),
      itemFiles: null,
      showFile: false,
      keyWhenModalGenerateFileOpen: random(10, 999),
      documents: [],
      showProvider: false,
      keyWhenModalListProvider: random(10, 999),
      providers: [],
      providersId: [],
      instrumentKey: random(10, 999),
      instrumentIsShow: false,
      obj: {
        name: '',
        parentId: null,
        deliveryTime: '',
        invNymber: '',
        description: '',
        responsible: '',
        id: null,
        instrumentIdList: []
      },

      loader: false,
      attention: false,
      showModalFile: false,
      fileModalKey: random(1, 999),
      dataMedia: []
    };
  },
  updated() {
    if (isEmpty(this.equipment)) this.$router.push('/baseequipment');
  },
  computed: mapGetters([
    'allEquipmentType',
    'allEquipmentPType',
    'equipment',
    'getUsers',
    'hasRoleAcess'
  ]),
  components: {
    TableMaterial,
    AddFile,
    OpensFile,
    ListProvider,
    BaseTools,
    BaseFileModal,
    MediaSlider
  },
  methods: {
    ...mapActions([
      'fetchAllEquipmentType',
      'updateEquipment',
      'removeFileEquipment',
      'getAllUsers',
      'createEquipment',
      'fetchOneEquipment'
    ]),
    ...mapMutations([
      'filterAllPTEquipment',
      'filterAllEquipmentById',
      'delitPathNavigate'
    ]),
    saveEquipment() {
      if (this.$route.params.copy == 'false' && !this.obj.id) return 0;
      if (this.$route.params.copy != 'false' && !this.equipmentPT)
        return showMessage('', 'Выберите Подтип', 'w');
      if (this.$route.params.copy != 'false' && !this.equipmentT)
        return showMessage('', 'Выберите тип', 'w');
      if (this.obj.name.length < 3)
        return showMessage(
          '',
          'Наименование должно быть длинее 3-символов',
          'w'
        );

      if (!this.formData) this.formData = new FormData();

      if (this.providersId) this.providersId = JSON.stringify(this.providersId);
      this.formData.append('name', this.obj.name);
      this.formData.append('deliveryTime', this.obj.deliveryTime);
      this.formData.append('responsible', this.obj.responsible);
      this.formData.append('invNymber', this.obj.invNymber);
      this.formData.append('description', this.obj.description);
      this.formData.append('providers', this.providersId);
      this.formData.append(
        'instrumentIdList',
        JSON.stringify(this.obj.instrumentIdList)
      );
      this.formData.append('attention', this.attention);

      const files = this.documents.map(file => file.id);
      this.formData.append('file_base', JSON.stringify(files));

      if (this.$route.params.copy == 'false') {
        this.formData.append('id', this.obj.id);
        this.updateEquipment(this.formData);
      } else {
        if (!this.equipmentPT && !this.equipmentT) return 0;
        this.formData.append('parentId', this.equipmentPT.id);
        this.formData.append('rootParentId', this.equipmentT.id);

        this.createEquipment(this.formData);
      }

      this.exit();
    },
    addInstrument() {
      this.instrumentKey = random(10, 999);
      this.instrumentIsShow = true;
    },
    removeFile() {
      if (isEmpty(this.itemFiles)) return 0;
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
    setDocs(dc) {
      this.itemFiles = dc;
    },
    openDock() {
      if (isEmpty(this.itemFiles)) return 0;
      this.showFile = true;
      this.keyWhenModalGenerateFileOpen = random(10, 999);
    },
    checkedUpdate() {
      if (isEmpty(this.equipment)) return this.$router.push('/baseequipment');

      if (this.equipment.nameInstrument)
        this.listInstrument = this.equipment.nameInstrument;

      if (this.$route.params.copy == 'false') {
        this.obj.parentId = this.equipment.equipmentPTypeId;
        this.filterAllEquipmentById({
          type: this.equipment.rootParentId,
          pType: this.equipment.equipmentPTypeId
        });
      }

      this.obj.id = this.equipment.id;
      this.obj.name = this.equipment.name;
      this.obj.deliveryTime = this.equipment.deliveryTime;
      this.obj.invNymber = this.equipment.invNymber;
      this.obj.description = this.equipment.description;
      this.documents = this.equipment.documents;

      this.documents.forEach(file =>
        this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );

      this.providers = this.equipment.providers;
      this.attention = this.equipment.attention;
      this.providers.forEach(provider => {
        this.providersId.push({ id: provider.id });
      });

      if (this.equipment.user) this.obj.responsible = this.equipment.user.id;
    },
    clickEquipment(eq) {
      this.equipmentT = eq;
      this.filterAllPTEquipment(eq);
    },
    clickEquipmentPT(eq) {
      this.equipmentPT = eq;
    },
    addDock(val) {
      if (!val?.target?.files) return null;
      [...val.target.files].forEach(f => {
        this.docFiles.push(f);
      });
      this.keyWhenModalGenerate = random(10, 999);
      this.isChangeFolderFile = true;
    },
    file_unmount(e) {
      if (!e) return 0;
      this.formData = e.formData;

      for (const file of this.formData.getAll('document')) {
        this.documents.push(file);
        const sliderData = {
          path: file.url,
          type: file.typefile,
          name: file.name
        };
        this.dataMedia.push(sliderData);
      }
    },
    unmount_instrument(instruement) {
      this.obj.instrumentIdList = instruement.instrumentListId;
      this.listInstrument = instruement.instrumentList;
    },
    exit() {
      this.$router.push('/baseequipment');
      this.delitPathNavigate(this.$route.path);
    },
    unmount_filemodal(res) {
      if (res) this.documents = res;

      this.documents.forEach(file =>
        this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );
    },
    addFileModal() {
      this.fileModalKey = random(1, 999);
      this.showModalFile = true;
    }
  },
  async mounted() {
    if (!this.$route.params.id) return this.$router.push('/baseequipment');

    this.loader = true;
    await this.fetchOneEquipment(this.$route.params.id);
    await this.checkedUpdate();
    await this.getAllUsers({ light: true, checked_caсhе: false });
    this.loader = false;
  }
};
</script>

<style>
.file_table {
  width: 590px;
  margin-left: 10px;
}
.instr_select {
  width: 210px;
}
.name_p {
  display: flex;
  align-items: center;
}
.name_p * {
  margin-left: 5px;
}
.name_p input {
  width: 370px;
}
.block_name {
  width: 1200px;
  padding: 5px;
}
.width-260 {
  width: 260px;
}
.main_contents {
  display: flex;
  width: 100%;
  flex-direction: row;
}
.left_content {
  width: 600px;
  display: flex;
  flex-direction: column;
}
.right_content {
  width: 600px;
}
textarea {
  width: 545px;
}
.inputs_block p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.table_provider {
  width: 100%;
}
.table_provider th:first-child {
  width: 30%;
}
.pointer-files-to-add {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
