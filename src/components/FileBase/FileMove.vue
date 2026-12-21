<template>
  <YModal
    aria-label="Переместить файл"
    class="file-move"
    position="center"
    width="370px"
    open
    :data-testid="props.dataTestid"
    :disable-close-on-outside-click="isSaving"
    @cancel.prevent="close"
    @close="close"
  >
    <form
      class="file-move__form"
      data-tour-id="FileMove-Main"
      :aria-busy="isSaving"
      @submit.prevent="save"
    >
      <header class="file-move__heading">
        <BaseTitle
          :data-testid="`${props.dataTestid}-Title`"
          @unmount-support="startThisTour"
        >
          Переместить
        </BaseTitle>
        <YButton
          aria-label="Закрыть окно переноса"
          class="file-move__close"
          size="little"
          type="ghost"
          :data-testid="`${props.dataTestid}-Close`"
          :disabled="isSaving"
          @click.prevent="close"
        >
          <YIcon
            viewBox="5 5 14 14"
            :height="16"
            :name="IconNameEnum.crossSmall"
            :width="16"
          />
        </YButton>
      </header>

      <YSearch
        v-model="search"
        class="file-move__search"
        data-tour-id="FileMove-Search"
        height="40px"
        placeholder="Поиск"
        :data-testid="`${props.dataTestid}-Search`"
        @keydown.enter.prevent
      />

      <ScrollWrapper
        class="file-move__scroll"
        :data-testid="`${props.dataTestid}-Scroll`"
      >
        <div v-if="isLoading" aria-label="Загрузка папок" role="status">
          <YSkeleton
            v-for="item in 4"
            :key="item"
            class="file-move__skeleton"
          />
        </div>
        <div v-else-if="loadError" class="file-move__message" role="alert">
          <span>{{ loadError }}</span>
          <YButton
            data-tour-id="FileMove-Retry"
            size="small"
            :data-testid="`${props.dataTestid}-Retry`"
            @click.prevent="loadFolders"
            >Повторить</YButton
          >
        </div>
        <fieldset
          v-else
          class="file-move__folders"
          data-tour-id="FileMove-Folders"
          :disabled="isSaving"
        >
          <legend class="file-move__legend">Папка назначения</legend>
          <label
            v-for="folder in visibleFolders"
            :key="folder.id"
            class="file-move__folder"
            :class="{ 'file-move__folder_selected': selectedId === folder.id }"
            :data-testid="`${props.dataTestid}-Folder${folder.id}`"
          >
            <YIcon
              aria-hidden="true"
              class="file-move__icon"
              :height="48"
              :name="IconNameEnum.folderLarge"
              :width="48"
            />
            <span class="file-move__details">
              <strong class="file-move__name" :title="folder.name">{{
                folder.name
              }}</strong>
              <span class="file-move__count">
                {{ filesLabel(folder.files_count) }}
                <template v-if="parentNames.get(folder.parent_id ?? -1)">
                  · {{ parentNames.get(folder.parent_id ?? -1) }}
                </template>
              </span>
            </span>
            <input
              v-model="selectedId"
              class="file-move__radio"
              name="file-move-destination"
              type="radio"
              :aria-label="folder.name"
              :data-testid="`${props.dataTestid}-Select${folder.id}`"
              :value="folder.id"
            />
            <YIcon
              v-if="selectedId === folder.id"
              aria-hidden="true"
              class="file-move__checked"
              :height="16"
              :name="IconNameEnum.checked"
              :width="16"
            />
          </label>
          <p
            v-if="!visibleFolders.length"
            class="file-move__message"
            role="status"
          >
            {{
              search.trim()
                ? 'Папки не найдены'
                : 'Нет доступных папок для перемещения'
            }}
          </p>
        </fieldset>
      </ScrollWrapper>

      <p
        v-if="saveError"
        class="file-move__error"
        role="alert"
        :data-testid="`${props.dataTestid}-Error`"
      >
        {{ saveError }}
      </p>
      <footer class="file-move__footer">
        <YButton
          v-permission-disabled="{
            resource: 'files.library',
            action: 'update'
          }"
          data-tour-id="FileMove-Submit"
          size="little"
          :data-testid="`${props.dataTestid}-Submit`"
          :disabled="
            !selectedFolder ||
            selectedFolder.id === props.file.folder_id ||
            isLoading ||
            isSaving ||
            Boolean(loadError)
          "
          @click.prevent="save"
          >{{ isSaving ? 'Перемещение…' : 'Далее' }}</YButton
        >
      </footer>
    </form>
  </YModal>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { IconNameEnum, ScrollWrapper } from '@pksep/yui';
import { isClientError } from '@pksep/reqi';
import useDocuments from '@/api/documents';
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { fileMoveTour } from './file-move.tour';
import type { IFileFolder } from './interfaces/file-folder';
import type { IFileMoveEmit, IFileMoveProps } from './interfaces/file-move';

const props = withDefaults(defineProps<IFileMoveProps>(), {
  dataTestid: 'FileMove'
});
const emit = defineEmits<IFileMoveEmit>();
const { startThisTour } = useTour('file-move', fileMoveTour);
const { fetchFolders } = useDocuments();
const folders = ref<IFileFolder[]>([]);
const selectedId = ref<number | null>(props.file.folder_id ?? null);
const search = ref('');
const isLoading = ref(true);
const isSaving = ref(false);
const loadError = ref('');
const saveError = ref('');
let active = true;
const pluralRules = new Intl.PluralRules('ru');

/** Показывает доступные активные папки, включая текущую папку файла. */
const visibleFolders = computed((): IFileFolder[] => {
  const query = search.value.trim().toLocaleLowerCase('ru-RU');

  return folders.value.filter(
    folder =>
      !folder.ban && folder.name.toLocaleLowerCase('ru-RU').includes(query)
  );
});

/** Скрытый поиском выбор не должен запускать неожиданный перенос. */
const selectedFolder = computed((): IFileFolder | undefined =>
  visibleFolders.value.find(folder => folder.id === selectedId.value)
);

/** Название родителя помогает различать одноимённые вложенные папки. */
const parentNames = computed(
  (): Map<number, string> =>
    new Map(folders.value.map(folder => [folder.id, folder.name]))
);

/** Формирует подпись числа файлов с русским склонением. */
const filesLabel = (count: number): string => {
  const form = pluralRules.select(count);

  return `${count} ${form === 'one' ? 'файл' : form === 'few' ? 'файла' : 'файлов'}`;
};

/** Загружает разрешённые папки всех уровней одним существующим запросом. */
const loadFolders = async (): Promise<void> => {
  isLoading.value = true;
  loadError.value = '';

  try {
    const result = await fetchFolders(false, undefined, true);

    if (active) folders.value = result;
  } catch (error) {
    if (active)
      loadError.value = isClientError(error)
        ? error.message
        : 'Не удалось загрузить папки';
  } finally {
    if (active) isLoading.value = false;
  }
};

/** Сохраняет форму во время запроса переноса. */
const close = (): void => {
  if (!isSaving.value) emit('close');
};

/** Передаёт выбранную папку общему обработчику перетаскивания и переноса. */
const save = async (): Promise<void> => {
  const folder = selectedFolder.value;
  const documentId = props.file.id;

  // Галочка текущей папки показывает размещение файла, но не запускает перенос в неё же.
  if (
    !folder ||
    folder.id === props.file.folder_id ||
    documentId == null ||
    isSaving.value ||
    isLoading.value
  )
    return;

  isSaving.value = true;
  saveError.value = '';

  try {
    if (await props.moveFile(folder, documentId)) emit('close');
    else saveError.value = 'Не удалось переместить файл. Попробуйте ещё раз.';
  } catch (error) {
    saveError.value = isClientError(error)
      ? error.message
      : 'Не удалось переместить файл. Попробуйте ещё раз.';
  } finally {
    isSaving.value = false;
  }
};

onMounted(loadFolders);
onBeforeUnmount((): void => {
  active = false;
});
</script>

<style scoped>
.file-move :deep(.modal-yui-kit__modal-content) {
  max-width: calc(100vw - 32px);
}

.file-move__form {
  display: grid;
}
.file-move__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--border-table);
}
button.button-yui-kit.file-move__close {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  min-width: 24px;
  min-height: 24px;
  max-width: 24px;
  max-height: 24px;
  padding: 0;
}
.file-move__search {
  max-width: calc(100% - 40px);
  margin: 10px 20px;
}
.file-move__scroll {
  --scroll-slot-border: transparent;
  --scroll-border-radius: 0;

  height: min(316px, calc(100dvh - 250px));
  min-height: 80px;
  margin: 0 10px;
}
.file-move__folders {
  padding: 0;
  border: 0;
  margin: 0;
  min-width: 0;
}
.file-move__legend {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.file-move__folder {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr) 16px;
  align-items: center;
  gap: 10px;
  min-height: 79px;
  padding: 10px;
  border-bottom: 1px solid var(--border-table);
  cursor: pointer;
}
/* Подсветка строки отступает от разделителей на 4px с каждой стороны. */
.file-move__folder::before {
  content: '';
  position: absolute;
  inset: 4px 0;
  z-index: -1;
  background-color: transparent;
  pointer-events: none;
  transition: background-color 0.2s ease;
}
.file-move__folder:hover::before,
.file-move__folder_selected::before {
  background-color: var(--action-secondary-hover-bg);
}
.file-move__icon {
  color: var(--action-primary-bg);
}
.file-move__details {
  display: grid;
  gap: 4px;
  min-width: 0;
}
.file-move__name,
.file-move__count {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.file-move__count {
  color: var(--text-secondary);
  font-size: 14px;
}
.file-move__radio {
  appearance: none;
  grid-column: 3;
  grid-row: 1;
  width: 16px;
  height: 16px;
  margin: 0;
  border: 1px solid var(--border-hover);
  border-radius: 3px;
  cursor: inherit;
}
.file-move__radio:checked {
  background: var(--border-hover);
}
.file-move__radio:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 3px;
}
.file-move__checked {
  grid-column: 3;
  grid-row: 1;
  pointer-events: none;
  color: var(--surface-overlay);
}
.file-move__footer {
  display: flex;
  justify-content: flex-end;
  padding: 10px 20px 20px;
}
.file-move__message {
  display: grid;
  gap: 10px;
  padding: 20px 10px;
  margin: 0;
}
.file-move__error {
  color: var(--status-error);
  margin: 10px 20px 0;
}
.file-move__skeleton {
  height: 68px;
  margin: 5px 10px;
}
</style>
