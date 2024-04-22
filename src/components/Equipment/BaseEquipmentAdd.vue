<template>
  <div>
    <div>
      <h3>Создать оборудование</h3>
      <div class="block block_name">
        <p class="name_p">
          <span> Наименование: </span>
          <input type="text" v-model.trim="obj.name" />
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
              @search="serhType"
              @clickMat="clickEquipment"
            />
            <TableMaterial
              :title="'Подтип'"
              :alltypeM="allEquipmentPType"
              :width="'width-260'"
              :type="'PT'"
              @search="serhPType"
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
          <h3>Параметры</h3>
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
          <div class="btn-control" v-if="hasAcess">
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
        <MiniTableDocuments
          :arrFileGet="docFiles"
          @unmount="setDocs"
          :key="docFiles.length"
        />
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
        <h3 @click="addInstrument" class="link_h3">
          Привязанный инструмент или оснастка
        </h3>
        <div class="btn-control" style="margin-top: 50px">
          <button class="btn-small" @click="addFileModal">
            Добавить из базы
          </button>
        </div>
        <AddFile
          :parametrs="docFiles"
          :typeGetFile="'getfile'"
          v-if="isChangeFolderFile"
          @unmount="file_unmount"
          :key="keyWhenModalGenerate"
        />
      </div>
    </div>
    <div class="edit-save-block block" v-if="hasAcess">
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="addEquipment">
        Сохранить
      </button>
    </div>
    <ListProvider
      @unmount="pushProvider"
      :key="keyWhenModalListProvider"
      v-if="showProvider"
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
      :fileArrModal="docFiles"
      @unmount="unmount_filemodal"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import AddFile from '@/components/FileBase/AddFile';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import TableMaterial from '@/components/Materials/TableMaterial';
import ListProvider from '@/components/BaseProvider/ListProvider';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import { PATH_TO_FILE_CDN } from '@/js/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import MiniTableDocuments from '@/components/FileBase/MiniTable';

import { onMounted, useRouter } from 'vue';
import { useStore } from 'vuex';

const store = useStore();
const router = useRouter();
const state = reactive({
  equipmentT: null,
      equipmentPT: null,
      docFiles: [],
      formData: null,
      isChangeFolderFile: false,
      showProvider: false,
      keyWhenModalGenerate: random(10, 999),
      keyWhenModalListProvider: random(10, 999),
      providers: [],
      providersId: [],
      instrumentKey: random(10, 999),
      instrumentIsShow: false,
      fileModalKey: random(1, 999),
      showModalFile: false,

      obj: {
        name: '',
        parentId: null,
        deliveryTime: '',
        invNymber: '',
        description: '',
        responsible: '',
        instrumentIdList: []
      },
      listInstrument: null,

      loader: false,
      attention: false,
      dataMedia: [],
}),


const allEquipmentType =

export default {
  computed: {
    ...mapGetters([
      'allEquipmentType',
      'allEquipmentPType',
      'getUsers',
      'hasRoleAcess'
    ]),
    hasAcess() {
      return state.hasRoleAcess('baseEquipment', 'changeEverything');
    }
  },
  components: {
    TableMaterial,
    AddFile,
    ListProvider,
    BaseTools,
    BaseFileModal,
    MediaSlider,
    MiniTableDocuments
  },
  methods: {
    ...mapActions([
      'fetchAllEquipmentType',
      'getAllEquipmentPType',
      'createEquipment',
      'getAllUsers'
    ]),
    ...mapMutations([
      'filterAllPTEquipment',
      'searchTypeEq',
      'searchPTypeEq',
      'delitPathNavigate'
    ]),
  },
};


const addProvider = () => {
      state.showProvider = true;
      state.keyWhenModalListProvider = random(10, 999);
    }

const pushProvider = (provider) => {
      if (!provider) return 0;
      state.providers.push(provider);
      state.providersId.push({ id: provider.id });
    }

const addInstrument = () => {
      state.instrumentKey = random(10, 999);
      state.instrumentIsShow = true;
    }

const addEquipment = () => {
      if (!state.equipmentPT) return showMessage('', 'Выберите Подтип', 'w');
      if (!state.equipmentT) return showMessage('', 'Выберите тип', 'w');
      if (state.obj.name.length < 3)
        return showMessage(
          '',
          'Наименование должно быть длинее 3-символов',
          'w'
        );

      if (!state.formData) state.formData = new FormData();
      state.obj.parentId = state.equipmentPT.id;

      if (state.providersId) state.providersId = JSON.stringify(state.providersId);
      state.formData.append('name', state.obj.name);
      state.formData.append('deliveryTime', state.obj.deliveryTime);
      state.formData.append('invNymber', state.obj.invNymber);
      state.formData.append('description', state.obj.description);
      state.formData.append('parentId', state.obj.parentId);
      state.formData.append('providers', state.providersId);
      state.formData.append('responsible', state.obj.responsible);
      state.formData.append(
        'instrumentIdList',
        JSON.stringify(state.obj.instrumentIdList)
      );
      state.formData.append('rootParentId', state.equipmentT.id);
      state.formData.append('attention', state.attention);

      const files = state.docFiles.map(file => file.id);
      state.formData.append('file_base', JSON.stringify(files));

      state.createEquipment(state.formData);
      state.exit();
    }

const clickEquipment = (eq) => {
      state.equipmentT = eq;
      state.filterAllPTEquipment(eq);
    }
  const clickEquipmentPT = (eq) => {
    state.equipmentPT = eq;
  }


const addDock = (val) => {
      if (!val?.target?.files) return null;
      [...val.target.files].forEach(f => {
        state.docFiles.push(f);
      });
      state.keyWhenModalGenerate = random(10, 999);
      state.isChangeFolderFile = true;
    }

const file_unmount = (e) =>  {
      if (!e) return 0;
      state.formData = e.formData;

      for (const file of state.formData.getAll('document')) {
        // state.docFiles.push(file);
        const sliderData = {
          path: file.url,
          type: file.typefile,
          name: file.name
        };
        state.dataMedia.push(sliderData);
      }
    },

const unmount_instrument = (instruement) => {
      state.obj.instrumentIdList = instruement.instrumentListId;
      state.listInstrument = instruement.instrumentList;
    }


const serhType = (eq) => {
      state.searchTypeEq(eq);
    }

const serhPType = (eq) => {
      state.searchPTypeEq(eq);
    }

const exit = () => {
      router.push('/baseequipment');
      state.delitPathNavigate(route.path);
    }
const unmount_filemodal = (res) => {
      if (res) state.docFiles = res;

      state.docFiles.forEach(file =>
        state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );
    }
const addFileModal = () => {
      state.fileModalKey = random(1, 999);
      state.showModalFile = true;
}

onMounted(async () => {
    state.loader = true;
    await state.fetchAllEquipmentType();
    await state.getAllUsers({ light: true, checked_caсhе: false });
    await state.getAllEquipmentPType();
    state.loader = false;
})
</script>
<style>
.sle {
  background-color: white;
}
.block_name {
  display: flex;
}
.instr_select {
  width: 210px;
}
.name_p {
  display: flex;
  align-items: center;
  margin-left: 10px;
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
