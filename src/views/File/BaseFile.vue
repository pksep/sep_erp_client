<template>
  <div>
    <h3>База файлов</h3>
    <div class="base-file-page-yui">
      <div>
        <FileWindow
          @getFilesToClick="getFilesToClick"
          @dbPushFile="dbPushFile"
          @changeEnv="changeEnv"
        />
        <div>
            <div class="dnd-yui-kit__wrapper">
              <FileLoader @unmount="unmount" />
            </div>
          <div class="base-file-page-yui__btns" v-if="state.hasAcess">
            <YDropdown
              :options="types"
              v-model="state.changeType"
              @change="changeTypeF"
            />
            <YButton size="small">
              <template v-slot:left-icon>
                <YIcon width="16" height="16" name="plus" />
              </template>
              Создать
            </YButton>
            <YButton
              @click="state.showMiniModal = !state.showMiniModal"
              :disabled="state.isDisabled"
              size="small"
            >
              Присвоить
            </YButton>
            <YButton
              @click="editFile"
              :disabled="state.isDisabled"
              size="small"
            >
              <template v-slot:left-icon>
                <YIcon width="16" height="16" name="editing" />
              </template>
              Редактировать
            </YButton>
            <template v-if="state.hasAcess">
              <YButton
                size="small"
                :disabled="state.isDisabled"
                v-if="state.nowType === 'ban'"
                @click="changeBanned"
              >
                <template v-slot:left-icon>
                  <YIcon name="archive" />
                </template>
                Вернуть из архива
              </YButton>
              <YButton
                v-if="state.nowType !== 'ban'"
                @click="changeBanned"
                size="small"
                :disabled="state.isDisabled"
              >
                <template v-slot:left-icon>
                  <YIcon name="archive" />
                </template>
                В архив
              </YButton>
            </template>
          </div>

          <Assign
            v-if="state.showMiniModal && state.itemFiles"
            :itemFiles="state.itemFiles"
            @unmount="exitModalAttach"
          />
        </div>
      </div>
      <NodeTable
        :key="state.nodeTableKey"
        v-if="state.itemFiles"
        :file="state.itemFiles"
      />
    </div>
    <ModalAddFile
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :key="state.keyWhenModalGenerate"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showModalOpenFile"
      @unmount="unmount"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalPromptMini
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
  isDisabled: true,
  showMiniModal: false,
  promtKeys: null,
  isUnpin: false,

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const types = [
  'Изменить тип',
  'Медиа (тип МД)',
  'Конструкторская документация (тип КД)',
  'Чертежи (тип ЧЖ)',
  'Сопутствующие документы (тип СД)',
  'Резка листа (тип DXF)'
];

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
  state.isDisabled = false;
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
:global(.container) {
    margin-left: 240px;
}
h3 {
  margin-bottom: 15px;
  margin-top: 10px;
}
.base-file-page-yui {
  display: grid;
  grid-template-columns: 0.7fr 0.5fr;
  gap: 2.2rem;
  width: 59.5em;
}

.base-file-page-yui__btns {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 15px;
  gap: 20px;
  & > :first-child {
    margin-right: auto;
  }
}

.button-yui-kit {
  border: none;
  height: 40px;
 /* padding: 8px; */
}

div.dropdown-yui-kit {
  width: 20em;
}

div.dnd-yui-kit__wrapper {
  height: 65px;
  width: 59em;
}
</style>
