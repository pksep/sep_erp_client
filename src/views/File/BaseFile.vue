<template>
  <main>
    <h3 class="base-file__heading">База файлов</h3>
    <div class="base-file-page">
      <div>
        <FileWindow
          @get-files-to-click="getFilesToClick"
          @db-push-file="dbPushFile"
          @change-category-filter="changeBannedFilterType"
        />
        <div>
          <div class="base-file-page__dnd">
            <FileLoader @unmount="unmount" />
          </div>
          <div class="base-file-page__btns" v-if="state.hasAcess">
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

            <YButton
              @click="state.showMiniModal = !state.showMiniModal"
              :disabled="state.isDisabled"
              size="small"
            >
              Присвоить
            </YButton>
            <template v-if="state.hasAcess">
              <YButton
                size="small"
                :disabled="state.isDisabled"
                v-if="state.isBanCategory === fileWindowTypes.ban"
                @click="changeBanned"
              >
                <template v-slot:left-icon>
                  <YIcon name="archive" width="16" height="16" />
                </template>
                Вернуть из архива
              </YButton>
              <YButton
                v-if="state.isBanCategory !== fileWindowTypes.ban"
                @click="changeBanned"
                size="small"
                :disabled="state.isDisabled"
              >
                <template v-slot:left-icon>
                  <YIcon name="archive" width="18" height="18" />
                </template>
                Архив
              </YButton>
            </template>
          </div>

          <Assign
            v-if="state.showMiniModal && state.itemFiles"
            :item-files="state.itemFiles"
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
    <BanDialog
      :dialogOpen="state.banDialogOpen"
      :name="state.itemFiles?.name"
      @ban="banned"
    />
  </main>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { computed, reactive } from 'vue';
import Assign from '@/components/FileBase/Assign';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import NodeTable from '@/components/FileBase/NodeTable';
import FileWindow from '@/components/FileBase/FileWindow';
import { useFilesStore } from '@/stores/files';
import { useAuthStore } from '@/stores/auth';
import BanDialog from '@/UI/BanDialog';
import { fileWindowTypes } from '@/components/FileBase/enums/enums';

const filesStore = useFilesStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  changeType: 'Изменить тип',
  typeDocs: ['МД', 'КД', 'ЧЖ', 'СД', 'DXF', 'PDF'],
  targetLink: null,
  docFiles: [],
  isBanCategory: '',
  isChangeFolderFile: false,
  keyWhenModalGenerate: random(10, 999),
  keyWhenModalGenerateFileOpen: random(10, 999),
  showModalOpenFile: false,

  nodeTableKey: random(10, 999),
  isDisabled: true,
  showMiniModal: false,
  banDialogOpen: false,
  isUnpin: false,

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const unmount = res => {
  if (!res) {
    state.docFiles = [];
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

const banned = async () => {
  if (state.isBanCategory === 'ban') {
    state.isUnpin = false;
  } else {
    state.isUnpin = true;
  }

  const result = await filesStore.bannedFiles({
    id: state.itemFiles.id,
    unpin: state.isUnpin
  });

  showMessage('', result.message, result.type);
  state.banDialogOpen = false;
};

const changeBannedFilterType = (val: fileWindowTypes): fileWindowTypes => {
  if (!val) return fileWindowTypes.all;
  state.isBanCategory = val;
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
  if (file) {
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

const changeBanned = () => {
  if (!state.itemFiles) return showMessage('', 'Вы не выбрали файл', 'w');

  state.banDialogOpen = !state.banDialogOpen;
};

const exitModalAttach = () => {
  state.showMiniModal = false;
};
</script>

<style scoped>
:global(.container) {
  margin-left: 240px;
}

h3.base-file__heading {
  margin-bottom: 15px;
  margin-top: 8px;
  font-size: 18px;
}

div.base-file-page {
  display: grid;
  grid-template-columns: 0.7fr 0.5fr;
  gap: 20px;
  /* width: 59.5em; */
  width: 49vw;
}

div.base-file-page__dnd {
  height: 64px;
  margin-top: 10px;
}

:global(.dnd-yui-kit__label) {
  margin: 0;
}

div.base-file-page__btns {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 10px;
  gap: 10px;
  & button.button-yui-kit {
    font-size: 14px;
    padding: 11.5px 13px;
    gap: 10px;
  }
}
</style>
