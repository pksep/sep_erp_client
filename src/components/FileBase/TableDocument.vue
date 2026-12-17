<template>
  <div
    v-if="props.documents && props.documents.length"
    class="table-document"
    :data-testid="props.dataTestid"
  >
    <h4
      v-if="props.title"
      class="table-document__title"
      :data-testid="`${props.dataTestid}-Title`"
    >
      {{ props.title }}
    </h4>

    <YTable
      v-permission-disabled="viewPermission"
      data-tour-id="TableDocument-List"
      :data-testid="`${props.dataTestid}-Table`"
    >
      <template #head>
        <YHeadTableRow class="table-document__head-row">
          <YTableTh
            class="table-document__th"
            data-tour-id="TableDocument-Column-Element-1"
            width="40"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            №
          </YTableTh>

          <YTableTh
            class="table-document__th"
            data-tour-id="TableDocument-Column-Faily-2"
            width="100%"
            :data-testid="`${props.dataTestid}-Thead-Files`"
          >
            Файлы
          </YTableTh>

          <YTableTh
            class="table-document__th"
            data-tour-id="TableDocument-Column-Stolbec3-3"
            width="36"
            :data-testid="`${props.dataTestid}-Thead-Checkbox`"
          >
            <div
              class="table-document__wrapper"
              :data-testid="`${props.dataTestid}-Checkbox-Wrapper`"
            >
              <YCheckbox
                class="table-document__checkbox"
                data-tour-id="TableDocument-SelectAll"
                size="small"
                :data-testid="`${props.dataTestid}-Checkbox`"
                :disabled="!Object.values(state.checked).length"
                :model-value="getCheckAll(Object.values(state.checked))"
                @change="checkAll"
              />
            </div>
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(doc, inx) in activeDocuments"
          :key="doc.id"
          class="table-document__row"
          :class="{
            ava: doc.ava
          }"
          :data-testid="`${props.dataTestid}-Tbody-TableRow${doc.id}`"
          @click="
            () => {
              props.changeSlide?.(doc.id);
            }
          "
          @dblclick="openDocs(doc)"
        >
          <YTableTd
            class="table-document__td table-document__td_center"
            :data-testid="`${props.dataTestid}-Tbody-Number${doc.id}`"
          >
            {{ inx + 1 }}
          </YTableTd>

          <YTableTd
            class="table-document__td"
            :data-testid="`${props.dataTestid}-Tbody-Name${doc.id}`"
          >
            <button
              class="link table-document__file-link"
              type="button"
              :data-testid="`${props.dataTestid}-Tbody-NameLink${doc.id}`"
              @click="openDocs(doc)"
            >
              {{ doc.name }}
            </button>
          </YTableTd>

          <YTableTd
            class="table-document__td"
            :data-testid="`${props.dataTestid}-Tbody-Checkbox${doc.id}`"
          >
            <div class="table-document__wrapper">
              <YCheckbox
                v-model="state.checked[doc.id]"
                class="table-document__checkbox"
                size="small"
                :data-testid="`${props.dataTestid}-Checkbox${doc.id}`"
                :disabled="!props.enableChange && checkExtenstion(doc.name)"
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalOpenFile
      editable
      :data-testid="`${props.dataTestid}-OpenFile`"
      :open="state.showModalFiles"
      :parametrs="state.itemFile"
      @unmount-change="updateFile"
      @unmount-close="unmountCloseModal"
    />
    <div
      class="table-document__btns"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        v-permission-disabled="viewPermission"
        class="no-print"
        data-tour-id="TableDocument-Button-Pechat-1"
        size="small"
        :data-testid="`${props.dataTestid}-Buttons-ButtonPrint`"
        :disabled="!Object.values(state.checked).includes(true)"
        @click="printDocuments"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="printer" width="16" />
        </template>
        Печать
      </YButton>
      <YButton
        v-if="props.enableChange"
        v-permission-disabled="detachPermission"
        class="no-print"
        data-tour-id="TableDocument-Button-Udalit-2"
        size="small"
        :data-testid="`${props.dataTestid}-Buttons-DeleteDoc`"
        :disabled="!Object.values(state.checked).includes(true)"
        @click="deleteDoc"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="delete-small" width="16" />
        </template>
        {{ props.detachLabel || 'В архив' }}
      </YButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { ModelDocuments, photoPreloadUrl } from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';

import { computed, reactive, watch } from 'vue';
import type { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';
import { ImageExtenstionsEnum } from '@/components/FileBase/enums/enums';
import useFile from '@/extensions/file/use-file';
import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';

const { getLoadFile } = useFile();

const props = withDefaults(defineProps<ITableDocumentProps>(), {});

// Отображение и действия используют один список, включая старые архивные связи.
const activeDocuments = computed(() =>
  (props.documents || []).filter(document => !document.ban)
);

const permissionFor = (
  action: 'view' | 'detach'
): IPermissionDisabledDirectiveValue | undefined =>
  props.permissionResource
    ? { resource: props.permissionResource, action }
    : undefined;
const viewPermission = computed(() => permissionFor('view'));
const detachPermission = computed(() => permissionFor('detach'));

const state = reactive({
  itemFile: null,
  showModalFiles: false,
  allChecked: false,
  checked: {}
});

const emit = defineEmits(['unmount']);

const unmountCloseModal = (): void => {
  state.showModalFiles = false;
};

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  Object.keys(state.checked).map(key => (state.checked[key] = val));
};

const getCheckAll = (arr: boolean[]): boolean =>
  arr.length > 0 && arr.every(val => val);

const checkExtenstion = (name: string): boolean => {
  const extention = name.split('.').pop().toLowerCase();
  return !(extention in ImageExtenstionsEnum) && extention !== 'pdf';
};

const openDocs = (doc: ModelDocuments) => {
  state.itemFile = doc;
  state.showModalFiles = true;
};

/**
 * Возвращает ожидаемый тип файла для проверки перед печатью.
 */
const getExpectedFileType = (name: string): 'img' | 'pdf' | undefined => {
  // Определяем расширение, чтобы не отправлять в печать html-ответ вместо файла.
  const extention = name.split('.').pop()?.toLowerCase();
  if (!extention) return undefined;

  if (extention === 'pdf') {
    return 'pdf';
  }

  if (extention in ImageExtenstionsEnum) {
    return 'img';
  }

  return undefined;
};

const checkFileExists = async (url: string): Promise<boolean> => {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok; // Если 200 OK, значит файл доступен
  } catch {
    return false;
  }
};

const updateFile = (document: ModelDocuments) => {
  const documents = props.documents.map(file =>
    file.id === document.id ? document : file
  );
  emit('unmount', [...documents]);
};

const printDocuments = async (): Promise<void> => {
  if (!props.documents?.length) {
    return showMessage('', 'Выберите документ', 'w');
  }

  const imagesArray: string[] = [];
  const docsArray: string[] = [];

  const preloadPromises = activeDocuments.value.map(async file => {
    if (!state.checked?.[file.id]) return;

    // Сначала убеждаемся, что CDN возвращает сам файл, а не страницу ошибки.
    const responseImage = await getLoadFile(
      file.path,
      getExpectedFileType(file.name)
    );

    if (!responseImage) return;

    return new Promise<void>(resolve => {
      photoPreloadUrl(
        { name: file.name },
        async res => {
          if (!res) return resolve();

          const fullPath = responseImage;

          // Проверяем доступность файла перед добавлением
          if (!(await checkFileExists(fullPath))) {
            console.warn(`Файл недоступен: ${fullPath}`);
            return resolve();
          }

          if (res.type === 'img') {
            imagesArray.push(fullPath);
          } else if (res.typename === 'pdf') {
            docsArray.push(fullPath);
          }

          resolve();
        },
        true
      );
    });
  });

  await Promise.all(preloadPromises.filter(Boolean)); // Дожидаемся завершения всех проверок

  if (!imagesArray.length && !docsArray.length) {
    return showMessage('', 'Нет объектов для печати', 'w');
  }

  if (imagesArray.length) {
    await new Promise<void>(resolve => {
      print({
        printable: imagesArray,
        type: 'image',
        imageStyle: 'max-height: 95vh; margin-bottom: 10px; max-width: 100%;',
        onLoadingEnd: () => {
          resolve();
        }
      });
    });
  }

  if (docsArray.length) {
    print({
      printable: docsArray,
      type: 'pdf',
      imageStyle: 'max-height: 95vh; margin-bottom: 10px; max-width: 100%;'
    });
  }
};

/** Открепляет только выбранные видимые файлы, сохраняя остальные связи. */
const deleteDoc = (): void => {
  const deletedDocumentIds = activeDocuments.value
    .filter(doc => state.checked[doc.id])
    .map(doc => doc.id);
  const filteredFiles = props.documents.filter(
    doc => !deletedDocumentIds.includes(doc.id)
  );

  emit('unmount', [...filteredFiles], deletedDocumentIds);
};

watch(
  activeDocuments,
  () => {
    // Скрытые файлы не получают checkbox и не попадают в «Выбрать все».
    state.checked = {};
    for (const doc of activeDocuments.value) {
      if (!checkExtenstion(doc.name) || props.enableChange) {
        state.checked[doc.id] = false;
      }
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.table-document {
  display: grid;
  gap: 10px;
}

.table-document__title {
  font-size: 18px;
  margin: 0;
  font-weight: 400;
  margin-bottom: 5px;
}

.table-document__checkbox {
  margin: 0;
  padding: 0;

  &:hover {
    cursor: pointer;
  }
}

.table-document__btns {
  display: grid;
  grid-auto-flow: column;
  justify-self: end;
  gap: 10px;
}
.table-document__wrapper {
  display: grid;
  justify-content: center;
}

th.table-document__th {
  height: 40px;
}

.table-document__td {
  height: 40px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-document__td_center {
  text-align: center;
}

.table-document__file-link {
  font: inherit;
  text-align: left;
}
</style>
