<template>
  <BasePage
    data-testid="BaseFile"
    data-tour-id="BaseFile-Main"
    @unmount-support="startThisTour"
  >
    <template #title>
      <span data-testid="BaseFile-FolderTitle">
        {{ (isGridView && selectedFolder?.name) || 'База файлов' }}
      </span>
    </template>

    <template #default>
      <FileFolderNavigation
        v-if="isGridView"
        data-testid="BaseFile"
        :ancestors="folderAncestors"
        :drop-target="navigationDropTarget"
        :folder="selectedFolder"
        :is-loading="folderId !== undefined && !selectedFolder && !folderError"
        @drag-leave="navigationDropTarget = undefined"
        @drag-over="dragOverNavigation"
        @drop="dropOnNavigation"
      />
      <div
        v-show="!folderError"
        ref="fileToolbar"
        class="base-file-page__toolbar"
      />
      <section
        class="base-file-page"
        data-testid="BaseFile-Section"
        :class="{ 'base-file-page_grid': isGridView }"
        @dragend="navigationDropTarget = undefined"
        @pointerdown="startFilePointerDrag"
      >
        <div
          class="base-file-page__files"
          data-testid="BaseFile-Section-Wrapper"
        >
          <FileWindow
            v-show="!folderError"
            :key="folderId ?? 'all'"
            ref="fileWindow"
            data-testid="BaseFile-FileWindow"
            data-tour-id="BaseFile-FileWindow"
            save-filters-to-query
            search-in-toolbar
            :can-move-files="canMoveFiles"
            :folder-id="folderId"
            :selection-busy="isSelectionBusy"
            :toolbar-target="fileToolbarRef"
            :view-mode="viewMode"
            @archive-selected="requestArchiveSelected"
            @change-category-filter="changeBannedFilterType"
            @db-push-file="dbPushFile"
            @download-selected="downloadSelected"
            @file-action="handleCardAction"
            @get-files-to-click="getFilesToClick"
          >
            <template #before-grid>
              <FileFolderList
                :can-move-folders="canMoveFolders"
                :can-receive-files="canMoveFiles"
                :folders="visibleFolders"
                :is-loading="isFoldersLoading"
                :moving-folder-id="movingFolderId"
                :parent-id="folderId"
                @archive="openFolderArchive"
                @edit="editingFolder = $event"
                @move-file="moveFileToFolder"
                @move-folder="moveFolderToFolder"
                @open="openFolder"
              />
              <p v-if="foldersError" role="alert">
                {{ foldersError }}
                <YButton size="small" @click="loadFolders">Повторить</YButton>
              </p>
            </template>
            <template #before-search>
              <FileAddActions
                v-if="isGridView"
                data-testid="BaseFile-AddFile"
                :can-create-folder="canCreateFolder"
                @create-folder="openFolderCreate"
                @upload="fileLoaderRef?.openFileDialog()"
              />
              <YButton
                v-else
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
              <YSwitch
                aria-label="Вид отображения файлов: плитка или список"
                class="base-file-page__view-switch"
                data-testid="BaseFile-ViewSwitch"
                data-tour-id="BaseFile-ViewSwitch"
                is-icons
                :default-value="
                  isGridView ? IconNameEnum.gridView : IconNameEnum.listView
                "
                :items="[IconNameEnum.gridView, IconNameEnum.listView]"
                @change="({ value }) => changeViewMode(value)"
              />
            </template>
          </FileWindow>
          <div v-if="folderError" role="alert">{{ folderError }}</div>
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
                :folder-id="folderId"
                @unmount="unmount"
              />
            </div>
            <div
              v-if="!isGridView"
              class="base-file-page__btns"
              data-testid="BaseFile-Buttons"
            >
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
              @attached="documentAttached"
              @close="exitModalAttach"
            />
          </div>
        </div>
        <NodeTable
          v-if="state.itemFiles && !isGridView"
          :key="state.nodeTableKey"
          data-tour-id="BaseFile-NodeTable"
          :data-testid="`BaseFile-NodeTable${state.nodeTableKey}`"
          :file="state.itemFiles"
        />
      </section>
      <YModal
        v-if="accessoriesFile"
        class="base-file-page__accessories"
        data-testid="BaseFile-Accessories"
        position="center"
        width="655px"
        open
        @close="accessoriesFile = null"
      >
        <NodeTable
          data-testid="BaseFile-Accessories-NodeTable"
          :file="accessoriesFile"
        />
      </YModal>
      <FileFolderCreate
        v-if="isFolderDialogOpen"
        data-testid="BaseFile-CreateFolder"
        :parent-id="creatingParentId"
        @close="isFolderDialogOpen = false"
        @created="confirmCreatedFolder"
        @creating="appendCreatingFolder"
        @failed="removeCreatingFolder"
      />
      <FileMove
        v-if="movingFile"
        :key="movingFile.id"
        data-testid="BaseFile-MoveFile"
        :file="movingFile"
        :move-file="moveFileToFolder"
        @close="movingFile = null"
      />
      <YModal
        v-if="removingFile"
        aria-label="Убрать файл из папки"
        class="base-file-page__file-remove-dialog"
        data-testid="BaseFile-RemoveFromFolder"
        position="center"
        width="490px"
        open
        :disable-close-on-outside-click="isRemovingFile"
        @cancel.prevent="closeFileRemoval"
        @close="closeFileRemoval"
      >
        <div class="base-file-page__file-remove" :aria-busy="isRemovingFile">
          <strong>Убрать из папки</strong>
          <span>
            Убрать файл «{{ removingFile.name }}» из папки? Файл останется в
            общих файлах.
          </span>
          <span
            v-if="fileRemovalError"
            data-testid="BaseFile-RemoveFromFolder-Error"
            role="alert"
            >{{ fileRemovalError }}</span
          >
          <div class="base-file-page__folder-heading">
            <YButton
              data-testid="BaseFile-RemoveFromFolder-Cancel"
              size="small"
              type="outline"
              :disabled="isRemovingFile"
              @click="closeFileRemoval"
              >Отмена</YButton
            >
            <YButton
              v-permission-disabled="{
                resource: 'files.library',
                action: 'update'
              }"
              data-testid="BaseFile-RemoveFromFolder-Confirm"
              size="small"
              :disabled="isRemovingFile || !canMoveFiles"
              @click="confirmFileRemoval"
              >{{ isRemovingFile ? 'Перемещение…' : 'Убрать' }}</YButton
            >
          </div>
        </div>
      </YModal>
      <FileFolderEdit
        v-if="editingFolder"
        :key="editingFolder.id"
        :folder="editingFolder"
        @close="editingFolder = null"
        @saved="folderSaved"
      />
      <YModal
        v-if="archivingFolder"
        aria-label="Архив папки"
        class="base-file-page__folder-archive-dialog"
        data-testid="BaseFile-FolderArchive"
        position="center"
        width="490px"
        open
        :disable-close-on-outside-click="isFolderArchiving"
        @cancel.prevent="closeFolderArchive"
        @close="closeFolderArchive"
      >
        <div class="base-file-page__folder-archive">
          <strong>Архив</strong>
          <span
            >Вы уверены, что хотите
            {{ archivingFolder.ban ? 'вернуть папку' : 'перенести папку' }} «{{
              archivingFolder.name
            }}» {{ archivingFolder.ban ? 'из архива' : 'в архив' }}?</span
          >
          <span v-if="!archivingFolder.ban">
            Все вложенные папки и файлы также будут перенесены в архив.
          </span>
          <span v-if="isFolderArchiveLoading" role="status">
            Проверяем содержимое папки…
          </span>
          <span
            v-if="!archivingFolder.ban && archivingFolder.total_files_count"
            data-testid="BaseFile-FolderArchive-FilesWarning"
            role="alert"
          >
            В папке и её вложенных папках есть файлы ({{
              archivingFolder.total_files_count
            }}). Они будут перенесены в архив и откреплены от связанных
            объектов.
          </span>
          <span v-if="folderArchivePreviewError" role="alert">
            {{ folderArchivePreviewError }}
            <YButton
              data-testid="BaseFile-FolderArchive-Retry"
              size="small"
              @click="openFolderArchive(archivingFolder)"
              >Повторить</YButton
            >
          </span>
          <span v-if="folderArchiveError" role="alert">{{
            folderArchiveError
          }}</span>
          <div class="base-file-page__folder-heading">
            <YButton
              data-testid="BaseFile-CancelFolderArchive"
              size="small"
              type="secondary"
              :disabled="isFolderArchiving"
              @click="closeFolderArchive"
              >Нет</YButton
            >
            <YButton
              v-permission-disabled="{
                resource: 'files.library',
                action: 'archive'
              }"
              data-testid="BaseFile-ConfirmFolderArchive"
              size="small"
              :disabled="
                isFolderArchiving ||
                isFolderArchiveLoading ||
                Boolean(folderArchivePreviewError)
              "
              @click="confirmFolderArchive"
              >Да</YButton
            >
          </div>
        </div>
      </YModal>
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
        data-testid="BaseFile-Selection-BanDialog"
        :open="selectionArchiveDialogOpen"
        @unmount-close="selectionArchiveDialogOpen = false"
        @unmount-confirm="archiveSelected"
      >
        <template #title>Архив</template>
        <template #default>
          Перенести выбранные файлы в архив ({{ filesToArchive.length }})? Файлы
          будут откреплены от связанных объектов.
        </template>
      </ModalConfirm>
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
import {
  computed,
  defineAsyncComponent,
  reactive,
  provide,
  ref,
  watch,
  useTemplateRef
} from 'vue';
import type { LocationQueryValue } from 'vue-router';
import { useRoute, useRouter } from 'vue-router';

import BasePage from '@/components/BasePage/BasePage.vue';
import Assign from '@/components/FileBase/Assign.vue';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import FileAddActions from '@/components/FileBase/FileAddActions.vue';
import FileFolderCreate from '@/components/FileBase/FileFolderCreate.vue';
import FileFolderList from '@/components/FileBase/FileFolderList.vue';
import FileFolderEdit from '@/components/FileBase/FileFolderEdit.vue';
import FileFolderNavigation from '@/components/FileBase/FileFolderNavigation.vue';
import FileMove from '@/components/FileBase/FileMove.vue';
import { FILE_CARD_MENU_GROUP_KEY } from '@/components/FileBase/interfaces/file-card-menu';
import usePopover from '@/extensions/popover/use-popover';
import { useFilePointerDrag } from '@/components/FileBase/extenstions/use-file-pointer-drag';
import {
  FOLDER_CARD_DRAG_TYPE,
  readFolderDragId
} from '@/components/FileBase/extenstions/file-drag';
import type { IFileFolder } from '@/components/FileBase/interfaces/file-folder';
import type { TFileDisplayMode } from '@/components/FileBase/interfaces/file-image-list';
import type {
  IFileImageCardFile,
  TFileImageCardAction
} from '@/components/FileBase/interfaces/file-image-card';

import { useTour } from '@/extensions/use-tour';
import useFilters from '@/extensions/filters/use-filter';
import { getQueryString } from '@/extensions/filters/query-filter-utils';
import { fileBaseTour } from './filebase.tour';

import { FileCategory, ModelDocuments } from '@pksep/zod-shared';
import FileLoader from '@/UI/FileLoader.vue';
import type { IFileUploadResult } from '@/UI/interfaces/interfaces';
import useDocuments from '@/api/documents';
import useFile from '@/extensions/file/use-file';
import { isClientError, isForbiddenError } from '@pksep/reqi';
import { IconNameEnum } from '@pksep/yui';
import { usePermissionsStore } from '@/stores/permissions';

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

const {
  bannedFiles,
  fetchFileById,
  fetchFolders,
  fetchFolderById,
  archiveFolder,
  moveFolder: moveFolderRequest,
  removeFileFromFolder: removeFileFromFolderRequest,
  moveFileToFolder: moveFileToFolderRequest
} = useDocuments();
const route = useRoute();
const router = useRouter();
const { setQueries } = useFilters();

// Файлы и папки разделяют одну группу: одновременно открыто только одно меню.
provide(FILE_CARD_MENU_GROUP_KEY, usePopover());

const folders = ref<IFileFolder[]>([]);
const createdFolders = ref<IFileFolder[]>([]);
const foldersError = ref('');
const isFoldersLoading = ref(false);
const selectedFolder = ref<IFileFolder | null>(null);
const folderAncestors = ref<IFileFolder[]>([]);
const accessoriesFile = ref<ModelDocuments | null>(null);
const editingFolder = ref<IFileFolder | null>(null);
const archivingFolder = ref<IFileFolder | null>(null);
const folderError = ref('');
const folderArchiveError = ref('');
const folderArchivePreviewError = ref('');
const isFolderArchiveLoading = ref(false);
const isFolderArchiving = ref(false);
const movingFolderId = ref<number | null>(null);
const movingFile = ref<IFileImageCardFile | null>(null);
const removingFile = ref<IFileImageCardFile | null>(null);
const isRemovingFile = ref(false);
const fileRemovalError = ref('');
const navigationDropTarget = ref<number | null | undefined>();
const permissionsStore = usePermissionsStore();
const { downloadFile } = useFile();
const isSelectionBusy = ref(false);
const selectionArchiveDialogOpen = ref(false);
const filesToArchive = ref<IFileImageCardFile[]>([]);

/** Ищет по названиям доступных папок текущего уровня тем же запросом, что и файлы. */
const visibleFolders = computed((): IFileFolder[] => {
  const search = getQueryString(route.query.fileQ)
    .trim()
    .toLocaleLowerCase('ru-RU');

  // Полный список сохраняется для очистки поиска и обновления карточек после действий.
  const existingIds = new Set(folders.value.map(folder => folder.id));
  const appended = createdFolders.value.filter(
    folder =>
      folder.parent_id === (folderId.value ?? null) &&
      folder.ban === (state.isBanCategory === FileCategory.ban) &&
      !existingIds.has(folder.id)
  );

  return [...folders.value, ...appended].filter(folder =>
    folder.name.toLocaleLowerCase('ru-RU').includes(search)
  );
});
const VIEW_MODE_STORAGE_KEY = 'file-library-view-mode';

/** Восстанавливает режим из ссылки или сохранённого выбора пользователя. */
const viewMode = computed((): TFileDisplayMode => {
  const value = route.query.viewMode;

  if (value === 'grid' || value === 'list') return value;

  // Ссылки на папку продолжают открывать её содержимое в сетке.
  if (route.query.folderId !== undefined) return 'grid';

  try {
    const savedMode = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);

    // Посторонние значения не меняют исходный табличный вид.
    if (savedMode === 'grid' || savedMode === 'list') return savedMode;
  } catch {
    // Недоступное хранилище не мешает открыть страницу.
  }

  return 'list';
});
const isGridView = computed((): boolean => viewMode.value === 'grid');
const startFilePointerDrag = useFilePointerDrag(isGridView);

/** Учитывает папку только в сетке; таблица и её загрузчик работают со всей базой. */
const folderId = computed((): number | undefined => {
  if (!isGridView.value) return undefined;

  const value = route.query.folderId;
  return typeof value === 'string' &&
    /^[1-9]\d*$/.test(value) &&
    Number.isSafeInteger(Number(value))
    ? Number(value)
    : undefined;
});
const canMoveFiles = computed(
  (): boolean =>
    permissionsStore.can('files.library', 'update') &&
    movingFolderId.value === null &&
    (folderId.value === undefined ||
      Boolean(selectedFolder.value && !selectedFolder.value.ban))
);
const canMoveFolders = computed(
  (): boolean =>
    canMoveFiles.value &&
    (folderId.value === undefined || Boolean(selectedFolder.value?.can_edit))
);
const isFolderDialogOpen = ref(false);
const creatingParentId = ref<number | undefined>();
const canCreateFolder = computed(
  (): boolean =>
    permissionsStore.can('files.library', 'create') &&
    (folderId.value === undefined ||
      Boolean(selectedFolder.value && !selectedFolder.value.ban))
);

/** Фиксирует родителя при открытии формы, независимо от последующей навигации. */
const openFolderCreate = (): void => {
  if (!canCreateFolder.value) return;
  creatingParentId.value = folderId.value;
  isFolderDialogOpen.value = true;
};
const { startThisTour } = useTour('filebase-tour', () => {
  // Таблица и загрузчик сохраняются в DOM, но их скрытые элементы не нужны в туре сетки.
  return fileBaseTour.filter(step => {
    if (!isGridView.value)
      return !step.attachTo.element.includes('BaseFile-FolderNavigation');

    return !['BaseFile-Table-', 'BaseFile-FileLoader'].some(target =>
      step.attachTo.element.includes(target)
    );
  });
});

/** Сохраняет выбранный режим в URL и localStorage при переключении вида. */
const changeViewMode = (value: string): void => {
  const mode: TFileDisplayMode =
    value === IconNameEnum.gridView ? 'grid' : 'list';

  // Общий механизм объединяет быстрые изменения режима, поиска и фильтров.
  setQueries({ viewMode: mode, filePage: undefined });

  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    // При запрете записи переключение продолжает работать через URL.
  }
};

const state = reactive({
  itemFiles: null,
  isBanCategory:
    route.query.fileCategory === FileCategory.ban ? FileCategory.ban : '',
  showModalOpenFile: false,
  nodeTableKey: random(10, 999),
  isDisabled: true,
  showMiniModal: false,
  banDialogOpen: false,
  actionWord: ''
});

let folderListRequest = 0;

/** Добавляет создаваемую папку в конец, не заменяя уже показанные карточки. */
const appendCreatingFolder = (folder: IFileFolder): void => {
  // Отдельная коллекция переживает ответы списка, начатые до создания папки.
  createdFolders.value = [...createdFolders.value, folder];
};

/** Заменяет только временную карточку подтверждённым результатом существующего POST. */
const confirmCreatedFolder = (
  folder: IFileFolder,
  temporaryId: number
): void => {
  // Родитель из ответа сохраняет место создания даже после перехода в другую папку.
  createdFolders.value = createdFolders.value.map(item =>
    item.id === temporaryId ? folder : item
  );
};

/** Откатывает только неудавшееся создание, сохраняя остальные папки и их порядок. */
const removeCreatingFolder = (temporaryId: number): void => {
  createdFolders.value = createdFolders.value.filter(
    folder => folder.id !== temporaryId
  );
};

/** Обновляет только папки текущего уровня и выбранного архивного статуса. */
const loadFolders = async (): Promise<void> => {
  // Завершившееся действие с папкой не запускает её обновление в режиме списка.
  if (!isGridView.value) return;

  const request = ++folderListRequest;
  const parentId = folderId.value;
  const confirmedBeforeRequest = new Set(
    createdFolders.value
      .filter(folder => folder.id > 0)
      .map(folder => folder.id)
  );
  foldersError.value = '';
  isFoldersLoading.value = true;

  try {
    const archived = state.isBanCategory === FileCategory.ban;
    const result =
      parentId === undefined
        ? await fetchFolders(archived)
        : await fetchFolders(archived, parentId);
    if (request === folderListRequest) {
      folders.value = result.filter(
        folder => folder.parent_id === (parentId ?? null)
      );
      // Старый ответ не удаляет папки, создание которых подтвердилось уже во время этого запроса.
      createdFolders.value = createdFolders.value.filter(
        folder =>
          folder.id < 0 ||
          folder.parent_id !== (parentId ?? null) ||
          !confirmedBeforeRequest.has(folder.id)
      );
    }
  } catch (error) {
    if (request === folderListRequest)
      foldersError.value = isClientError(error)
        ? error.message
        : 'Не удалось загрузить папки';
  } finally {
    // Завершение старого запроса не должно скрывать skeleton нового списка.
    if (request === folderListRequest) isFoldersLoading.value = false;
  }
};

/** Открывает папку по тому же маршруту, который копирует «Поделиться». */
const openFolder = async (folder: IFileFolder): Promise<void> => {
  await router.push({
    path: route.path,
    query: {
      ...route.query,
      folderId: String(folder.id),
      filePage: undefined
    }
  });
};

/** Сохраняет перенос папки до обновления списка; при ошибке карточка остаётся на месте. */
const moveFolderToFolder = async (
  target: IFileFolder,
  sourceId: number
): Promise<void> => {
  if (!target.can_edit || target.ban) return;
  await moveFolderToParent(sourceId, target.id, `«${target.name}»`);
};

/** Принимает только внутренний перенос папки на ссылку уровня выше или в корень. */
const dragOverNavigation = (
  event: DragEvent,
  parentId: number | null
): void => {
  if (
    !canMoveFolders.value ||
    !event.dataTransfer?.types.includes(FOLDER_CARD_DRAG_TYPE)
  )
    return;
  event.preventDefault();
  event.stopPropagation();
  event.dataTransfer.dropEffect = 'move';
  navigationDropTarget.value = parentId;
};

/** Позволяет вынести папку из ветки, используя тот же серверный перенос. */
const dropOnNavigation = async (
  event: DragEvent,
  parentId: number | null
): Promise<void> => {
  navigationDropTarget.value = undefined;
  const sourceId = readFolderDragId(event.dataTransfer);
  if (!canMoveFolders.value || sourceId === null) return;
  event.preventDefault();
  event.stopPropagation();
  await moveFolderToParent(
    sourceId,
    parentId,
    parentId === null ? 'общий список' : 'родительскую папку'
  );
};

/** Меняет только принадлежность папки после подтверждения сервером. */
const moveFolderToParent = async (
  sourceId: number,
  parentId: number | null,
  targetName: string
): Promise<void> => {
  const source =
    folders.value.find(folder => folder.id === sourceId) ??
    createdFolders.value.find(folder => folder.id === sourceId);
  if (
    !canMoveFolders.value ||
    !source?.can_edit ||
    source.ban ||
    sourceId === parentId ||
    source.parent_id === parentId
  )
    return;

  movingFolderId.value = parentId ?? sourceId;
  try {
    await moveFolderRequest(sourceId, parentId);
    showMessage('', `Папка перемещена в ${targetName}`, 's');
    await loadFolders();
  } catch (error) {
    showMessage(
      '',
      isClientError(error) ? error.message : 'Не удалось перенести папку',
      'e'
    );
  } finally {
    movingFolderId.value = null;
  }
};

/** Сразу обновляет название в карточке и заголовке открытой папки. */
const folderSaved = (folder: IFileFolder): void => {
  folders.value = folders.value.map(item =>
    item.id === folder.id ? folder : item
  );
  createdFolders.value = createdFolders.value.map(item =>
    item.id === folder.id ? folder : item
  );
  if (selectedFolder.value?.id === folder.id) selectedFolder.value = folder;
};

/** Сохраняет перенос до изменения списка и счётчиков; ошибка оставляет файл на месте. */
const moveFileToFolder = async (
  folder: IFileFolder | null,
  documentId: number,
  previousFolderId: number | null = null
): Promise<boolean> => {
  if (!canMoveFiles.value || folder?.ban) return false;

  // При снятии привязки блокируем исходную папку, а при переносе — назначение.
  const operationFolderId = folder?.id ?? previousFolderId;
  if (operationFolderId === null) return false;

  movingFolderId.value = operationFolderId;
  const sourceWindow = fileWindowRef.value;
  const sourceFolderId = folderId.value;

  try {
    const result = folder
      ? await moveFileToFolderRequest(folder.id, documentId)
      : await removeFileFromFolderRequest(operationFolderId, documentId);

    // Переход в другую папку во время запроса не должен менять её текущий список.
    if (sourceWindow === fileWindowRef.value) {
      sourceWindow?.applyFileMove(result);
      if (state.itemFiles?.id === result.document_id) {
        if (
          sourceFolderId !== undefined &&
          sourceFolderId !== result.folder_id
        ) {
          state.itemFiles = null;
          state.isDisabled = true;
          state.showMiniModal = false;
        } else {
          state.itemFiles = { ...state.itemFiles, folder_id: result.folder_id };
        }
      }
    }

    showMessage(
      '',
      folder
        ? result.previous_folder_id === result.folder_id
          ? 'Файл уже находится в этой папке'
          : `Файл перемещён в папку «${folder.name}»`
        : 'Файл перемещён в общие файлы',
      's'
    );
    await loadFolders();

    return true;
  } catch (error) {
    // Общий обработчик API уже показывает уведомление об отказе в доступе.
    if (isForbiddenError(error)) return false;

    showMessage(
      '',
      isClientError(error)
        ? error.message
        : folder
          ? 'Не удалось перенести файл в папку'
          : 'Не удалось убрать файл из папки',
      'e'
    );

    return false;
  } finally {
    movingFolderId.value = null;
  }
};

/** Закрывает подтверждение, сохраняя его на время выполняющегося переноса. */
const closeFileRemoval = (): void => {
  if (isRemovingFile.value) return;

  removingFile.value = null;
  fileRemovalError.value = '';
};

/** Снимает только подтверждённую привязку через тот же обработчик, что и перенос. */
const confirmFileRemoval = async (): Promise<void> => {
  const file = removingFile.value;

  if (
    !file ||
    file.id == null ||
    file.folder_id == null ||
    file.folder_id <= 0 ||
    file.ban ||
    isRemovingFile.value ||
    !canMoveFiles.value
  )
    return;

  isRemovingFile.value = true;
  fileRemovalError.value = '';

  try {
    if (await moveFileToFolder(null, file.id, file.folder_id)) {
      removingFile.value = null;
    } else {
      fileRemovalError.value =
        'Не удалось убрать файл из папки. Обновите список или повторите действие.';
    }
  } finally {
    isRemovingFile.value = false;
  }
};

let folderArchiveRequest = 0;

/** Проверяет всё содержимое до подтверждения, включая файлы во вложенных папках. */
const openFolderArchive = async (folder: IFileFolder): Promise<void> => {
  if (
    isFolderArchiving.value ||
    !folder.can_edit ||
    !permissionsStore.can('files.library', 'archive')
  )
    return;

  const request = ++folderArchiveRequest;
  archivingFolder.value = folder;
  folderArchiveError.value = '';
  folderArchivePreviewError.value = '';
  isFolderArchiveLoading.value = !folder.ban;

  // Восстановление сохраняет прежний сценарий и не восстанавливает содержимое.
  if (folder.ban) return;

  try {
    const details = await fetchFolderById(folder.id);

    if (request !== folderArchiveRequest) return;
    if (details.id !== folder.id || details.total_files_count == null)
      throw new Error('Нет сведений о содержимом папки');

    // Свежее состояние не меняет выбранное пользователем действие на восстановление.
    archivingFolder.value = { ...details, ban: folder.ban };
  } catch (error) {
    if (request === folderArchiveRequest)
      folderArchivePreviewError.value = isClientError(error)
        ? error.message
        : 'Не удалось проверить содержимое папки';
  } finally {
    if (request === folderArchiveRequest) isFolderArchiveLoading.value = false;
  }
};

/** Сохраняет диалог на экране до завершения архивирования. */
const closeFolderArchive = (): void => {
  if (isFolderArchiving.value) return;
  ++folderArchiveRequest;
  archivingFolder.value = null;
  folderArchiveError.value = '';
  folderArchivePreviewError.value = '';
  isFolderArchiveLoading.value = false;
};

/** Архивирует папку вместе с содержимым после предупреждения и подтверждения. */
const confirmFolderArchive = async (): Promise<void> => {
  if (
    !archivingFolder.value ||
    isFolderArchiving.value ||
    isFolderArchiveLoading.value ||
    folderArchivePreviewError.value ||
    !permissionsStore.can('files.library', 'archive')
  )
    return;
  isFolderArchiving.value = true;
  folderArchiveError.value = '';

  try {
    const folder = await archiveFolder(
      archivingFolder.value.id,
      !archivingFolder.value.ban
    );
    if (selectedFolder.value?.id === folder.id) selectedFolder.value = folder;
    archivingFolder.value = null;
    showMessage(
      '',
      folder.ban ? 'Папка перенесена в архив' : 'Папка возвращена из архива',
      's'
    );
    await loadFolders();
    // Статусы содержимого могли измениться в открытой папке или общем поиске.
    await fileWindowRef.value?.refresh(true);
  } catch (error) {
    folderArchiveError.value = isClientError(error)
      ? error.message
      : 'Не удалось изменить архивный статус папки';
  } finally {
    isFolderArchiving.value = false;
  }
};

watch(
  [isGridView, () => state.isBanCategory, folderId],
  async ([grid]): Promise<void> => {
    if (grid) await loadFolders();
    else {
      // Ответ начатой в сетке загрузки больше не относится к текущему режиму.
      folderListRequest++;
      isFoldersLoading.value = false;
    }
  },
  { immediate: true }
);

let folderDetailsRequest = 0;

/** Собирает доступных предков для прямой ссылки, не раскрывая закрытые папки. */
const loadFolderAncestors = async (
  folder: IFileFolder,
  request: number
): Promise<void> => {
  const ancestors: IFileFolder[] = [];
  const visited = new Set([folder.id]);
  let parentId = folder.parent_id;

  while (parentId !== null && !visited.has(parentId)) {
    visited.add(parentId);

    try {
      const parent = await fetchFolderById(parentId);

      // Поздний ответ предыдущей папки не меняет путь новой папки или таблицы.
      if (request !== folderDetailsRequest) return;
      if (parent.id !== parentId) break;

      ancestors.unshift(parent);
      parentId = parent.parent_id;
    } catch {
      // Доступ к вложенной папке не даёт доступ к её родителям.
      break;
    }
  }

  if (request === folderDetailsRequest) folderAncestors.value = ancestors;
};

watch(
  () => (isGridView.value ? route.query.folderId : undefined),
  async (value): Promise<void> => {
    const request = ++folderDetailsRequest;

    // Подтверждение относится к выбору в исходной папке.
    selectionArchiveDialogOpen.value = false;
    filesToArchive.value = [];
    selectedFolder.value = null;
    folderAncestors.value = [];
    folderError.value = '';
    state.itemFiles = null;
    state.isDisabled = true;
    state.showMiniModal = false;
    if (value === undefined) return;

    if (folderId.value === undefined) {
      folderError.value = 'Некорректная ссылка на папку';
      return;
    }

    try {
      const folder = await fetchFolderById(folderId.value);
      if (request === folderDetailsRequest) {
        selectedFolder.value = folder;
        await loadFolderAncestors(folder, request);
      }
    } catch (error) {
      if (request === folderDetailsRequest)
        folderError.value = isClientError(error)
          ? error.message
          : 'Папка не найдена или недоступна';
    }
  },
  { immediate: true }
);

const fileWindowRef = useTemplateRef('fileWindow');
const fileToolbarRef = useTemplateRef<HTMLDivElement>('fileToolbar');
const fileLoaderRef = useTemplateRef('fileLoader');

const unmountCloseModal = (): void => {
  state.showModalOpenFile = false;

  // Закрытая карточка не должна снова открываться после обновления этой страницы.
  if (route.query.fileId !== undefined) setQueries({ fileId: undefined });
};

/**
 * Показывает результат загрузки или сохранения и добавляет только новые файлы.
 */
const unmount = (res: IFileUploadResult | undefined): void => {
  if (!res) {
    return;
  }

  // Список файлов приходит при загрузке; сохранение карточки содержит только статус.
  if (res.files) {
    // За время загрузки пользователь мог перейти в другую папку или общий список.
    const visibleFiles = res.files.filter(
      file =>
        folderId.value === undefined ||
        (file.folder_id ?? undefined) === folderId.value
    );

    if (visibleFiles.length) {
      if (folderId.value !== undefined) void fileWindowRef.value?.refresh();
      else fileWindowRef.value?.addedDocument(visibleFiles);
    }

    // Счётчики папок обновляются независимо от текущего места просмотра.
    if (isGridView.value) void loadFolders();
    state.itemFiles = null;
  }

  showMessage('', res.message ?? '', res.type);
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

/** Скачивает снимок выбора через тот же защищённый маршрут, что и карточка. */
const downloadSelected = async (files: IFileImageCardFile[]): Promise<void> => {
  if (isSelectionBusy.value || !files.length) return;

  const selected = [...files];
  const failures: string[] = [];
  isSelectionBusy.value = true;

  try {
    // Последовательная загрузка ограничивает число запросов к хранилищу.
    for (const file of selected) {
      try {
        if (!file.path) throw new Error('Не указан путь к файлу');

        await downloadFile(file.path, file.name);
      } catch (error) {
        failures.push(
          `${file.name}: ${error instanceof Error ? error.message : 'ошибка скачивания'}`
        );
      }
    }

    if (failures.length)
      showMessage('', `Не удалось скачать файлы: ${failures.join('; ')}`, 'e');
  } finally {
    isSelectionBusy.value = false;
  }
};

/** Фиксирует выбор перед подтверждением, независимо от последующих чекбоксов. */
const requestArchiveSelected = (files: IFileImageCardFile[]): void => {
  if (
    isSelectionBusy.value ||
    !files.length ||
    !permissionsStore.can('files.library', 'archive')
  )
    return;

  filesToArchive.value = [...files];
  selectionArchiveDialogOpen.value = true;
};

/** Архивирует весь подтверждённый выбор; неудавшиеся файлы остаются выбранными. */
const archiveSelected = async (): Promise<void> => {
  if (
    isSelectionBusy.value ||
    !filesToArchive.value.length ||
    !permissionsStore.can('files.library', 'archive')
  )
    return;

  const files = [...filesToArchive.value];
  // Ответы относятся к исходной папке даже при переходе во время запроса.
  const fileWindow = fileWindowRef.value;
  const failures: string[] = [];
  isSelectionBusy.value = true;
  selectionArchiveDialogOpen.value = false;

  try {
    for (const file of files) {
      try {
        if (file.id == null) throw new Error('Не указан идентификатор файла');

        const result = await bannedFiles({
          id: file.id,
          unpin: false,
          archived: true
        });

        if (result?.id !== file.id || result.ban !== true)
          throw new Error('Сервер не подтвердил архивирование');

        // Снимаем выбор только после успешной серверной транзакции документа.
        fileWindow?.applyArchivedDocument(result);
        if (state.itemFiles?.id === result.id) {
          state.itemFiles = null;
          state.isDisabled = true;
        }
      } catch (error) {
        failures.push(
          `${file.name}: ${error instanceof Error ? error.message : 'ошибка архивирования'}`
        );
      }
    }

    if (failures.length)
      showMessage(
        '',
        `Не удалось архивировать файлы: ${failures.join('; ')}. Они остались выбранными.`,
        'e'
      );

    if (isGridView.value) void loadFolders();
  } finally {
    isSelectionBusy.value = false;
    filesToArchive.value = [];
  }
};

const banned = async (): Promise<void> => {
  try {
    const result = await bannedFiles({
      id: state.itemFiles.id,
      unpin: false
    });

    fileWindowRef.value?.deleteDocument(result.id);
    if (isGridView.value) void loadFolders();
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

let fileDetailsRequest = 0;

/** Загружает выбранный документ; поздний ответ не подменяет более новый выбор. */
const getFilesToClick = async (
  file: Pick<ModelDocuments, 'id'>
): Promise<void> => {
  const request = ++fileDetailsRequest;
  state.isDisabled = false;
  if (file.id !== state.itemFiles?.id) {
    try {
      state.itemFiles = null;
      const res = await fetchFileById(file.id);

      // Смена ссылки, закрытие окна и другой выбор отменяют применение старого ответа.
      if (request !== fileDetailsRequest) return;
      if (!res || res.id !== file.id) {
        state.isDisabled = true;
        showMessage('', 'Файл не найден или недоступен', 'e');
        return;
      }

      state.itemFiles = { ...res, type_open_modal: 'edit' };
      state.nodeTableKey = random(5, 999);
    } catch (error) {
      if (request !== fileDetailsRequest) return;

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

/** Отражает успешно сохранённую связь без перезагрузки списка и сброса выбора. */
const documentAttached = (documentId: number): void => {
  fileWindowRef.value?.updateDocument({ id: documentId, has_ties: true });
};

let accessoriesRequest = 0;

/** Подключает действия карточки к существующим сценариям страницы. */
const handleCardAction = async (
  action: TFileImageCardAction,
  file: IFileImageCardFile
): Promise<void> => {
  if (file.id == null) return;

  if (action === 'move') {
    if (canMoveFiles.value && !file.ban) movingFile.value = { ...file };
    return;
  }

  if (action === 'removeFromFolder') {
    if (canMoveFiles.value && !file.ban && (file.folder_id ?? 0) > 0) {
      removingFile.value = { ...file };
      fileRemovalError.value = '';
    }

    return;
  }

  if (action === 'accessories') {
    const request = ++accessoriesRequest;

    try {
      // Просмотр показывает актуальные связи, включая присвоения из других разделов.
      const document = await fetchFileById(file.id);

      if (request === accessoriesRequest) accessoriesFile.value = document;
    } catch (error) {
      if (isClientError(error)) showMessage('', error.message, 'e');
      else throw error;
    }

    return;
  }

  // Для модальных окон нужны полные данные документа с его текущими связями.
  await getFilesToClick(file);

  // Ошибка загрузки или смена выбранного файла не должны открыть чужую карточку.
  if (state.itemFiles?.id !== file.id) return;

  if (action === 'open' || action === 'edit') editFile();
  else if (action === 'assign') state.showMiniModal = true;
  else if (action === 'archive') changeBanned();
};

const changeBanned = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
  // Статус выбранного документа достоверен и при начальном фильтре из URL.
  if (state.itemFiles?.ban ?? state.isBanCategory === FileCategory.ban) {
    state.actionWord = 'вернуть из архива';
  } else {
    state.actionWord = 'перенести в архив';
  }
};

const exitModalAttach = (): void => {
  state.showMiniModal = false;
};

/** Открывает карточку из общей ссылки независимо от поиска и загруженных строк. */
watch(
  () => route.query.fileId,
  async (value, previous, onCleanup): Promise<void> => {
    if (value === undefined) {
      if (previous !== undefined) {
        state.showModalOpenFile = false;
        if (!state.itemFiles) state.isDisabled = true;
      }
      return;
    }

    state.showModalOpenFile = false;
    let isCurrent = true;

    // Уход со страницы и смена ссылки не дают отложенному ответу открыть другое окно.
    onCleanup((): void => {
      isCurrent = false;
      fileDetailsRequest++;
    });

    if (
      typeof value !== 'string' ||
      !/^[1-9]\d*$/.test(value) ||
      !Number.isSafeInteger(Number(value))
    ) {
      showMessage('', 'Некорректная ссылка на файл', 'e');
      return;
    }

    const id = Number(value);

    try {
      // Используем тот же выбор и то же окно, что и при открытии карточки вручную.
      const opening = getFilesToClick({ id });
      if (!state.itemFiles) state.isDisabled = true;
      await opening;

      if (isCurrent && state.itemFiles?.id === id) {
        state.isDisabled = false;
        await dbPushFile(state.itemFiles);
      }
    } catch {
      if (isCurrent) {
        if (!state.itemFiles) state.isDisabled = true;
        showMessage('', 'Не удалось открыть файл', 'e');
      }
    }
  },
  { immediate: true }
);
</script>

<style scoped>
:global(body:has(.base-file-page) .modal-yui-kit) {
  --surface-main-modal: var(--surface-overlay);
  background-color: var(--surface-overlay);
}

/* Просмотрщик задаёт собственный фон окна и внутренней поверхности. */
:global(body:has(.base-file-page) .modal-yui-kit.slider-modal),
:global(body:has(.base-file-page) .slider-modal__content),
:global(body:has(.base-file-page) .slider-modal__bottom) {
  background-color: var(--surface-overlay);
}

/* Белые подписи и активные иконки просмотрщика должны читаться в обеих темах. */
:global(body:has(.base-file-page) .slider-modal__name),
:global(body:has(.base-file-page) .slider-modal__mobile-header),
:global(
    body:has(.base-file-page)
      .slider-modal__side-button:not(:disabled):not(:hover):not(:active)
      .slider-modal__icon
  ) {
  color: var(--text-primary);
}

.base-file-page__accessories {
  max-width: calc(100vw - 30px);
}

.base-file-page__accessories :deep(.node-table) {
  height: max(160px, 60dvh);
}

.base-file-page__folder-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.base-file-page__folder-heading > span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.base-file-page__folder-archive,
.base-file-page__file-remove {
  display: grid;
  gap: 25px;
  padding: 20px;
  text-align: center;
  overflow-wrap: anywhere;
}

.base-file-page__folder-archive .base-file-page__folder-heading,
.base-file-page__file-remove .base-file-page__folder-heading {
  justify-content: center;
  margin: 0;
}

.base-file-page__folder-archive .base-file-page__folder-heading {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 170px));
}

.base-file-page__folder-archive
  .base-file-page__folder-heading
  :deep(.button-yui-kit) {
  justify-content: center;
  width: 100%;
  height: 35px;
  min-height: 35px;
  padding: 0;
}

.base-file-page__folder-archive-dialog :deep(.modal-yui-kit__modal-content),
.base-file-page__file-remove-dialog :deep(.modal-yui-kit__modal-content) {
  max-width: calc(100vw - 32px);
}

h3.base-file__heading {
  margin-bottom: 15px;
  margin-top: 8px;
  font-size: 18px;
}

section.base-file-page {
  display: grid;
  grid-template-columns: minmax(min-content, 1fr) minmax(0, 0.5fr);
  gap: 20px;
}

/* Шапка опирается на всю страницу, независимо от колонок таблицы и принадлежности. */
.base-file-page__toolbar :deep(.file-window__toolbar) {
  grid-template-columns: minmax(min-content, 7fr) minmax(0, 10fr);
  column-gap: 20px;
}

.base-file-page__toolbar :deep(.file-window__filters) {
  min-width: min-content;
}

section.base-file-page :deep(.file-window__table-wrapper) {
  contain: inline-size;
}

section.base-file-page_grid {
  grid-template-columns: minmax(0, 1fr);
}

.base-file-page__files {
  min-width: 0;
}

section.base-file-page:not(.base-file-page_grid) .base-file-page__files {
  min-width: min-content;
}

.base-file-page__view-switch {
  flex-shrink: 0;
  gap: 2px;
  width: max-content;
  height: 40px;
  padding: 0;
  transition: none;
}

.base-file-page__add-button {
  flex-shrink: 0;
  justify-content: center;
  width: 40px;
  height: 40px;
  min-height: 40px;
  padding: 0;
}

.base-file-page__view-switch :deep(.switch-yui-kit-item) {
  box-sizing: border-box;
  width: 40px;
  height: 40px;
  padding: 12px;
  transition: none;
}

.base-file-page__view-switch :deep(.icon-yui-kit) {
  width: 16px;
  height: 16px;
}

div.base-file-page__dnd {
  height: 64px;
  margin-top: 10px;
}

section.base-file-page_grid .base-file-page__dnd {
  height: 0;
  margin-top: 0;
}

section.base-file-page_grid .base-file-page__dnd :deep(.drag-and-drop) {
  display: none;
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

@media screen and (width > 1300px) {
  .base-file-page__toolbar :deep(.file-window__filters) {
    width: calc(100% + 100px);
  }

  .base-file-page__toolbar :deep(.file-window__switch) {
    width: max-content;
  }

  /* Сохраняем вклад поиска при сжатии, добавляя 100px только ему. */
  .base-file-page__toolbar :deep(.file-window__toolbar-search) {
    flex-basis: 280px;
    flex-shrink: calc(180 / 280);
  }
}

@media screen and (width <= 1300px) {
  section.base-file-page {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
  }

  .base-file-page__toolbar :deep(.file-window__toolbar) {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
