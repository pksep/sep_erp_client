<template>
  <BasePage
    data-testid="BaseFile"
    data-tour-id="BaseFile-Main"
    @unmount-support="startThisTour"
  >
    <template #title>База файлов</template>

    <template #default>
      <section class="base-file-page" data-testid="BaseFile-Section">
        <div data-testid="BaseFile-Section-Wrapper">
          <FileWindow
            ref="fileWindow"
            data-testid="BaseFile-FileWindow"
            data-tour-id="BaseFile-FileWindow"
            save-filters-to-query
            search-in-toolbar
            @change-category-filter="changeBannedFilterType"
            @db-push-file="dbPushFile"
            @get-files-to-click="getFilesToClick"
          >
            <template #before-search>
              <YButton
                v-permission-disabled="{
                  resource: 'files.library',
                  action: 'create'
                }"
                aria-label="Добавить файлы"
                class="base-file-page__add-button"
                data-testid="BaseFile-AddFile"
                data-tour-id="BaseFile-AddFile"
                size="small"
                title="Добавить файлы"
                @click="fileLoaderRef?.openFileDialog()"
              >
                <YIcon :height="16" :name="IconNameEnum.plus" :width="16" />
              </YButton>
            </template>

            <template #before-filters>
              <!-- Пока переключается только активная иконка, таблица остаётся прежней. -->
              <YSwitch
                aria-label="Вид отображения файлов: плитка или список"
                class="base-file-page__view-switch"
                data-testid="BaseFile-ViewSwitch"
                data-tour-id="BaseFile-ViewSwitch"
                is-icons
                :default-value="IconNameEnum.listView"
                :items="[IconNameEnum.gridView, IconNameEnum.listView]"
              />
            </template>
          </FileWindow>
          <div data-testid="BaseFile-DnD">
            <div
              v-permission-disabled="{
                resource: 'files.library',
                action: 'create'
              }"
              class="base-file-page__dnd"
              data-testid="BaseFile-FileLoader"
              data-tour-id="BaseFile-FileLoader"
            >
              <FileLoader
                ref="fileLoader"
                data-testid="BaseFile-FileLoader-Component"
                @unmount="unmount"
              />
            </div>
            <div class="base-file-page__btns" data-testid="BaseFile-Buttons">
              <YButton
                v-permission-disabled="{
                  resource: 'files.library',
                  action: 'update'
                }"
                data-testid="BaseFile-Buttons-Edit"
                data-tour-id="BaseFile-Buttons-Edit"
                size="small"
                :disabled="state.isDisabled"
                @click="editFile"
              >
                <template v-slot:left-icon>
                  <YIcon height="16" name="editing" width="16" />
                </template>
                Редактировать
              </YButton>

              <YButton
                data-testid="BaseFile-Buttons-Assign"
                data-tour-id="BaseFile-Buttons-Assign"
                size="small"
                :disabled="state.isDisabled"
                @click="state.showMiniModal = !state.showMiniModal"
              >
                <template v-slot:left-icon>
                  <YIcon height="16" name="link" width="16" />
                </template>
                Присвоить
              </YButton>
              <YButton
                v-if="state.isBanCategory === FileCategory.ban"
                v-permission-disabled="{
                  resource: 'files.library',
                  action: 'archive'
                }"
                data-testid="BaseFile-Buttons-ChangeBan"
                data-tour-id="BaseFile-Buttons-ChangeBan"
                size="small"
                :disabled="state.isDisabled"
                @click="changeBanned"
              >
                <template v-slot:left-icon>
                  <YIcon height="16" name="archive" width="16" />
                </template>
                Вернуть из архива
              </YButton>
              <YButton
                v-else
                v-permission-disabled="{
                  resource: 'files.library',
                  action: 'archive'
                }"
                data-testid="BaseFile-Buttons-Ban"
                data-tour-id="BaseFile-Buttons-Ban"
                size="small"
                :disabled="state.isDisabled"
                @click="changeBanned"
              >
                <template v-slot:left-icon>
                  <YIcon height="18" name="archive" width="18" />
                </template>
                Архив
              </YButton>
            </div>

            <Assign
              v-if="state.showMiniModal && state.itemFiles"
              v-model="state.itemFiles"
              data-testid="BaseFile-Assign"
              @close="exitModalAttach"
            />
          </div>
        </div>
        <NodeTable
          v-if="state.itemFiles"
          :key="state.nodeTableKey"
          data-tour-id="BaseFile-NodeTable"
          :data-testid="`BaseFile-NodeTable${state.nodeTableKey}`"
          :file="state.itemFiles"
        />
      </section>
      <ModalOpenFile
        data-testid="BaseFile-ModalOpenFile"
        editable
        :open="state.showModalOpenFile"
        :parametrs="state.itemFiles"
        @unmount-change="updateFile"
        @unmount-close="unmountCloseModal"
        @unmount-status="unmount"
      />
      <ModalConfirm
        data-testid="BaseFile-BanDialog"
        :open="state.banDialogOpen"
        @unmount-close="state.banDialogOpen = false"
        @unmount-confirm="banned"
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
import { defineAsyncComponent, reactive, useTemplateRef } from 'vue';
import type { LocationQueryValue } from 'vue-router';

import BasePage from '@/components/BasePage/BasePage.vue';
import Assign from '@/components/FileBase/Assign.vue';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';

import { useTour } from '@/extensions/use-tour';
import { fileBaseTour } from './filebase.tour';

import { FileCategory, ModelDocuments } from '@pksep/zod-shared';
import FileLoader from '@/UI/FileLoader.vue';
import useDocuments from '@/api/documents';
import { isClientError } from '@pksep/reqi';
import { IconNameEnum } from '@pksep/yui';

const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  fileCategory?: QueryProp;
  fileType?: QueryProp;
  fileQ?: QueryProp;
}>();

const { bannedFiles, fetchFileById } = useDocuments();
const { startThisTour } = useTour('filebase-tour', fileBaseTour);

const state = reactive({
  itemFiles: null,
  isBanCategory: '',
  showModalOpenFile: false,
  nodeTableKey: random(10, 999),
  isDisabled: true,
  showMiniModal: false,
  banDialogOpen: false,
  actionWord: ''
});

const fileWindowRef = useTemplateRef('fileWindow');
const fileLoaderRef = useTemplateRef('fileLoader');

const unmountCloseModal = (): void => {
  state.showModalOpenFile = false;
};

/**
 * Показывает результат загрузки или сохранения и добавляет только новые файлы.
 */
const unmount = (res): void => {
  if (!res) {
    return;
  }

  // Список файлов приходит при загрузке; сохранение карточки содержит только статус.
  if (res.files) {
    fileWindowRef.value?.addedDocument(res.files);
    state.itemFiles = null;
  }

  showMessage('', res.message, res.type);
};

/**
 * Синхронизирует выбранный файл и таблицу после сохранения карточки.
 */
const updateFile = async (file: ModelDocuments): Promise<void> => {
  // Ответ сохранения уже содержит новые значения, поэтому показываем их сразу.
  if (file?.id == null) return;

  state.itemFiles = { ...state.itemFiles, ...file, type_open_modal: 'edit' };
  fileWindowRef.value?.updateDocument(file);

  try {
    // Полная модель содержит связи и ответственного для следующего открытия карточки.
    const updatedFile = await fetchFileById(file.id);

    // За время запроса пользователь мог выбрать другой файл.
    if (!updatedFile || state.itemFiles?.id !== file.id) return;

    state.itemFiles = { ...updatedFile, type_open_modal: 'edit' };
    fileWindowRef.value?.updateDocument(updatedFile);
  } catch (error) {
    // Сохранённые значения уже показаны из ответа обновления.
    if (!isClientError(error)) throw error;
  }
};

const banned = async (): Promise<void> => {
  try {
    const result = await bannedFiles({
      id: state.itemFiles.id,
      unpin: false
    });

    fileWindowRef.value?.deleteDocument(result.id);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    state.banDialogOpen = false;
    state.isDisabled = true;
  }
};

const changeBannedFilterType = (val: FileCategory | null): void => {
  state.isBanCategory = val;
};

const getFilesToClick = async (file: ModelDocuments): Promise<void> => {
  state.isDisabled = false;
  if (file.id !== state.itemFiles?.id) {
    try {
      state.itemFiles = null;
      const res = await fetchFileById(file.id);
      state.itemFiles = { ...res, type_open_modal: 'edit' };
      state.nodeTableKey = random(5, 999);
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      throw error;
    }
  }
};

const dbPushFile = async (file: ModelDocuments): Promise<void> => {
  if (file) {
    state.showModalOpenFile = true;
  } else {
    try {
      const res = await fetchFileById(file.id);
      state.itemFiles = { ...res, type_open_modal: 'edit' };
      state.showModalOpenFile = true;
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      throw error;
    }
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

.base-file-page__view-switch {
  flex-shrink: 0;
  gap: 0;
  width: max-content;
  padding: 4px;
}

.base-file-page__add-button {
  flex-shrink: 0;
  justify-content: center;
  width: 44px;
  height: 44px;
  min-height: 44px;
  padding: 0;
}

.base-file-page__view-switch :deep(.switch-yui-kit-item) {
  box-sizing: border-box;
  width: 30px;
  height: 30px;
  padding: 7px;
}

.base-file-page__view-switch :deep(.icon-yui-kit) {
  width: 16px;
  height: 16px;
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

@media screen and (width <= 1300px) {
  section.base-file-page {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
  }
}
</style>
