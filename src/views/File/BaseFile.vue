<template>
  <div data-testid="BaseFile">
    <div class="nav-base-file-page" data-testid="BaseFile-NavBase-FilePage">
      <div class="left-div-bfp" data-testid="BaseFile-LeftBlock">
        <h3 data-testid="BaseFile-Heading-BaseFiles">База файлов</h3>

        <FileWindow
          data-testid="BaseFile-FileWindow"
          @getFilesToClick="getFilesToClick"
          @dbPushFile="dbPushFile"
          @changeEnv="changeEnv"
        />

        <div data-testid="BaseFile-AnotherBlock">
          <div style="height: 50px" data-testid="BaseFile-AnotherBlock-Height">
            <FileLoader data-testid="BaseFile-FileLoader" @unmount="unmount" />
          </div>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="BaseFile-AnotherBlock-ButtonControl"
          >
            <select
              data-testid="BaseFile-Select-ChangeType"
              class="select-small"
              v-model="state.changeType"
              @change="changeTypeF"
            >
              <option
                data-testid="BaseFile-Option-ChangeType"
                value="Изменить тип"
              >
                Изменить тип
              </option>
              <option data-testid="BaseFile-Option-Media" value="МД">
                Медиа (тип МД)
              </option>
              <option
                data-testid="BaseFile-Option-ConstructDocuments"
                value="КД"
              >
                Конструкторская документация (тип КД)
              </option>
              <option value="ЧЖ" data-testid="BaseFile-Option-Drawings">
                Чертежи (тип ЧЖ)
              </option>
              <option value="СД" data-testid="BaseFile-Option-Related">
                Сопутствующие документы (тип СД)
              </option>
              <option data-testid="BaseFile-Option-DXF" value="DXF">
                Резка листа (тип DXF)
              </option>
            </select>
            <button
              data-testid="BaseFile-Button-ShowMiniModal"
              class="btn-small"
              @click="state.showMiniModal = !state.showMiniModal"
            >
              Присвоить к...
            </button>
            <button
              data-testid="BaseFile-Button-EditFile"
              class="btn-small"
              @click="editFile"
            >
              Редактировать
            </button>
          </div>

          <Assign
            v-if="state.showMiniModal && state.itemFiles"
            :itemFiles="state.itemFiles"
            @unmount="exitModalAttach"
            data-testid="BaseFile-Assign"
          />
          <div class="btn-control" v-if="state.hasAcess">
            <button
              data-testid="BaseFile-Button-ChangeBannedReturn"
              v-if="state.nowType === 'ban'"
              class="btn-small"
              @click="changeBanned"
            >
              Вернуть из архива
            </button>
            <button
              data-testid="BaseFile-Button-ChangeBannedArchive"
              class="btn-small"
              v-if="state.nowType !== 'ban'"
              @click="changeBanned"
            >
              В архив
            </button>
          </div>
        </div>
      </div>
      <NodeTable
        :key="state.nodeTableKey"
        v-if="state.itemFiles"
        :file="state.itemFiles"
        :data-testid="`BaseFile-NodeTable${state.nodeTableKey}`"
      />
    </div>
    <ModalAddFile
      :data-testid="`BaseFile-ModalAddFile${state.keyWhenModalGenerate}`"
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :key="state.keyWhenModalGenerate"
    />
    <ModalOpenFile
      :data-testid="`BaseFile-OpenFile${state.keyWhenModalGenerateFileOpen}`"
      :parametrs="state.itemFiles"
      v-if="state.showModalOpenFile"
      @unmount="unmount"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalPromptMini
      :data-testid="`BaseFile-ModalPromptMini${state.promtKeys}`"
      v-if="state.promtKeys"
      :text="'Открепить файл от всех объектов?'"
      :key="state.promtKeys"
      @unmount="unmount_promt"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { computed, reactive } from 'vue';
import Assign from '@/components/FileBase/Assign';
import ModalPromptMini from '@/UI/ModalPromptMini';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import NodeTable from '@/components/FileBase/NodeTable';
import FileWindow from '@/components/FileBase/FileWindow';
import { useFilesStore } from '@/stores/files';
import { useAuthStore } from '@/stores/auth';

const filesStore = useFilesStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  changeType: 'Изменить тип',
  typeDocs: ['МД', 'КД', 'ЧЖ', 'СД', 'DXF'],
  targetLink: null,
  nowType: 'all',
  docFiles: [],
  isChangeFolderFile: false,
  keyWhenModalGenerate: random(10, 999),
  keyWhenModalGenerateFileOpen: random(10, 999),
  showModalOpenFile: false,

  nodeTableKey: random(10, 999),

  showMiniModal: false,
  promtKeys: null,
  isUnpin: false,

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const unmount = res => {
  if (!res) {
    state.docFiles = [];
    state.itemFiles = null;
    state.showModalOpenFile = false;
    return 0;
  }
  if (res.files && res.files.length) {
    for (const file of res.files) {
      filesStore.pushFilesMutation(file);
    }
  }
  showMessage('', res.message, res.type);
};

const unmount_promt = async res => {
  state.isUnpin = res;
  const result = await filesStore.bannedFiles({
    id: state.itemFiles.id,
    unpin: state.isUnpin
  });

  showMessage('', result.message, result.type);
  state.promtKeys = false;
};

const changeEnv = env => {
  if (!env) return false;
  state.nowType = env.nowType;
};

const getFilesToClick = file => {
  if (file.id !== state.itemFiles?.id) {
    filesStore.fetchFileById(file.id).then(res => {
      state.itemFiles = { ...res, type_open_modal: 'edit' };
      state.nodeTableKey = random(5, 999);
    });
  }
};

const dbPushFile = file => {
  if (state.itemFiles) {
    state.keyWhenModalGenerateFileOpen = random(5, 999);
    state.showModalOpenFile = true;
  } else {
    filesStore.fetchFileById(file.id).then(res => {
      if (!res) return false;
      state.itemFiles = { ...res, type_open_modal: 'edit' };
      state.keyWhenModalGenerateFileOpen = random(5, 999);
      state.showModalOpenFile = true;
    });
  }
};

const editFile = () => {
  if (!state.itemFiles) return showMessage('', 'Для начала выберите файл', 'w');
  dbPushFile(state.itemFiles);
};

const changeTypeF = () => {
  if (!state.itemFiles) return showMessage('', 'Вы не выбрали файл', 'w', this);
  if (state.itemFiles.type == state.changeType)
    return showMessage('', 'Файлу уже присвоен выбранный вами Тип', 'w');
  state.typeDocs.forEach(type => {
    if (type == state.changeType)
      filesStore
        .checkedType({
          id: state.itemFiles.id,
          type: state.changeType
        })
        .then(f => {
          showMessage('', f.message, f.type, this);
          state.changeType = 'Изменить тип';
        });
  });
};

const changeBanned = () => {
  if (!state.itemFiles) return showMessage('', 'Вы не выбрали файл', 'w');

  state.promtKeys = random(1, 999);
};

const exitModalAttach = () => {
  state.showMiniModal = false;
};
</script>

<style scoped>
.table-fbp {
  width: 100%;
  max-height: 250px;
  height: auto;
}

.table-fbp table {
  width: 100%;
}

.nav-base-file-page {
  display: flex;
}

.right-div-bfp {
  width: 414px;
  margin-left: 10px;
}

.btn-control {
  margin-top: 30px;
}
</style>
