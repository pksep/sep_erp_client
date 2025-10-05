<template>
  <BasePage data-testid="BaseFile">
    <template #title>База файлов</template>

    <template #default>
      <section class="base-file-page" data-testid="BaseFile-Section">
        <div data-testid="BaseFile-Section-Wrapper">
          <FileWindow
            @get-files-to-click="getFilesToClick"
            @db-push-file="dbPushFile"
            @change-category-filter="changeBannedFilterType"
            data-testid="BaseFile-FileWindow"
          />
          <div data-testid="BaseFile-DnD">
            <div class="base-file-page__dnd" data-testid="BaseFile-FileLoader">
              <FileLoader
                @unmount="unmount"
                data-testid="BaseFile-FileLoader-Component"
              />
            </div>
            <div
              class="base-file-page__btns"
              v-if="state.hasAccess"
              data-testid="BaseFile-Buttons"
            >
              <YButton
                @click="editFile"
                :disabled="state.isDisabled"
                size="small"
                data-testid="BaseFile-Buttons-Edit"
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
                data-testid="BaseFile-Buttons-Assign"
              >
                Присвоить
              </YButton>
              <template v-if="state.hasAccess">
                <YButton
                  size="small"
                  :disabled="state.isDisabled"
                  v-if="state.isBanCategory === FileCategory.ban"
                  @click="changeBanned"
                  data-testid="BaseFile-Buttons-ChangeBan"
                >
                  <template v-slot:left-icon>
                    <YIcon name="archive" width="16" height="16" />
                  </template>
                  Вернуть из архива
                </YButton>
                <YButton
                  v-if="state.isBanCategory !== FileCategory.ban"
                  @click="changeBanned"
                  size="small"
                  :disabled="state.isDisabled"
                  data-testid="BaseFile-Buttons-Ban"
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
              v-model="state.itemFiles"
              @close="exitModalAttach"
              data-testid="BaseFile-Assign"
            />
          </div>
        </div>
        <NodeTable
          :key="state.nodeTableKey"
          v-if="state.itemFiles"
          :file="state.itemFiles"
          :data-testid="`BaseFile-NodeTable${state.nodeTableKey}`"
        />
      </section>
      <ModalOpenFile
        v-if="state.itemFiles && state.showModalOpenFile"
        :parametrs="state.itemFiles"
        data-testid="BaseFile-ModalOpenFile"
        editable
        @unmount="unmount"
      />
      <ModalConfirm
        :open="state.banDialogOpen"
        @unmount-confirm="banned"
        @unmount-close="state.banDialogOpen = false"
        data-testid="BaseFile-BanDialog"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите {{ state.actionWord }} “{{
            state.itemFiles?.name
          }}”?
        </template>
      </ModalConfirm>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { computed, reactive } from 'vue';
import { useFilesStore } from '@/stores/documents';
import { useAuthStore } from '@/stores/auth';

import BasePage from '@/components/BasePage/BasePage.vue';
import Assign from '@/components/FileBase/Assign.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';

import { FileCategory, ModelDocuments } from '@sep-erp-server/zod-shared';
import FileLoader from '@/UI/FileLoader.vue';

const filesStore = useFilesStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  isBanCategory: '',
  showModalOpenFile: false,
  nodeTableKey: random(10, 999),
  isDisabled: true,
  showMiniModal: false,
  banDialogOpen: false,
  isUnpin: false,
  actionWord: '',
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const unmount = (res): void => {
  state.showModalOpenFile = false;

  if (!res) {
    return;
  }

  showMessage('', res.message, res.type);
  state.itemFiles = null;
};

const banned = async (): Promise<void> => {
  state.isUnpin = state.isBanCategory !== 'ban';
  const result = await filesStore.bannedFiles({
    id: state.itemFiles.id,
    unpin: state.isUnpin
  });

  showMessage('', result.message, result.type);
  state.banDialogOpen = false;
  state.isDisabled = true;
};

const changeBannedFilterType = (val: FileCategory | null): void => {
  state.isBanCategory = val;
};

const getFilesToClick = (file: ModelDocuments): void => {
  state.isDisabled = false;
  if (file.id !== state.itemFiles?.id) {
    state.itemFiles = null;
    filesStore.fetchFileById(file.id).then(res => {
      state.itemFiles = { ...res, type_open_modal: 'edit' };
      state.nodeTableKey = random(5, 999);
    });
  }
};

const dbPushFile = (file): void => {
  if (file) {
    state.showModalOpenFile = true;
  } else {
    filesStore.fetchFileById(file.id).then(res => {
      if (!res) return false;
      state.itemFiles = { ...res, type_open_modal: 'edit' };
      state.showModalOpenFile = true;
    });
  }
};

const editFile = (): void => {
  dbPushFile(state.itemFiles);
};

const changeBanned = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
  if (state.isBanCategory == FileCategory.ban) {
    state.actionWord = 'вернуть из архива';
  } else {
    state.actionWord = 'перенести в архив';
  }
};

const exitModalAttach = (): void => {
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

section.base-file-page {
  display: grid;
  grid-template-columns: 0.7fr 1fr;
  gap: 20px;
}

div.base-file-page__dnd {
  height: 64px;
  margin-top: 10px;
}

div.base-file-page__btns {
  display: flex;
  justify-content: flex-end;
  height: 40px;
  margin-top: 10px;
  gap: 10px;
  & button.button-yui-kit {
    font-size: 14px;
    padding: 11.5px 13px;
    gap: 10px;
  }
}

:deep(.dnd-yui-kit__label) {
  margin: 0;
  --background: #ffffff;
}

@media screen and (width <= 1300px) {
  section.base-file-page {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
  }
}
</style>
