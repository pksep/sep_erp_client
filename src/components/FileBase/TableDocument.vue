<template>
  <div
    class="table-document"
    v-if="props.documents && props.documents.length"
    :data-testid="props.dataTestid"
  >
    <h4
      :data-testid="`${props.dataTestid}-Title`"
      class="table-document__title"
      v-if="props.title"
    >
      {{ props.title }}
    </h4>
    <div
      class="table-yui-kit__border"
      :data-testid="`${props.dataTestid}-Table-Border`"
    >
      <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
        <thead :data-testid="`${props.dataTestid}-Table-Thead`">
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored"
              width="4%"
              :data-testid="`${props.dataTestid}-Thead-Number`"
            >
              №
            </th>
            <th
              class="table-yui-kit__th colored"
              width="27%"
              :data-testid="`${props.dataTestid}-Thead-Files`"
            >
              Файлы
            </th>
            <th
              class="table-yui-kit__th colored table-yui-kit__no-right-border"
              width="4%"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <div
                class="table-document__wrapper"
                :data-testid="`${props.dataTestid}-Checkbox-Wrapper`"
              >
                <YCheckbox
                  class="table-document__checkbox"
                  :disabled="!Object.values(state.checked).length"
                  @change="checkAll"
                  :model-value="getCheckAll(Object.values(state.checked))"
                  size="small"
                  :data-testid="`${props.dataTestid}-Checkbox`"
                />
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(doc, inx) in props.documents.filter(d => !d.ban)"
            :key="doc.id"
          >
            <tr
              :class="[
                `table-yui-kit__tr`,
                {
                  ava: doc.ava
                }
              ]"
              @dblclick="openDocs(doc)"
              @click="
                () => {
                  props.changeSlide?.(doc.id);
                }
              "
              :data-testid="`${props.dataTestid}-Tbody-TableRow${doc.id}`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Tbody-Number${doc.id}`"
              >
                {{ inx + 1 }}
              </td>
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Tbody-Name${doc.id}`"
              >
                {{ doc.name }}
              </td>
              <td
                class="table-yui-kit__td table-yui-kit__no-right-border"
                :data-testid="`${props.dataTestid}-Tbody-Checkbox${doc.id}`"
              >
                <div class="table-document__wrapper">
                  <YCheckbox
                    size="small"
                    v-model="state.checked[doc.id]"
                    :disabled="!props.enableChange && checkExtenstion(doc.name)"
                    class="table-document__checkbox"
                    :data-testid="`${props.dataTestid}-Checkbox${doc.id}`"
                  />
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFile"
      editable
      v-if="state.showModalFiles"
      :data-testid="`${props.dataTestid}-OpenFile`"
      @unmount="state.showModalFiles = false"
      @change="updateFile"
    />
    <div
      class="table-document__btns"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        size="small"
        @click="printDocuments"
        :disabled="!Object.values(state.checked).includes(true)"
        :data-testid="`${props.dataTestid}-Buttons-ButtonPrint`"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="printer" />
        </template>
        Печать
      </YButton>
      <YButton
        v-if="props.enableChange"
        size="small"
        @click="deleteDoc"
        :disabled="!Object.values(state.checked).includes(true)"
        :data-testid="`${props.dataTestid}-Buttons-DeleteDoc`"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="delete-small" />
        </template>
        Удалить
      </YButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { ModelDocuments, photoPreloadUrl } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { showMessage } from '@/utils';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';

import { onMounted, reactive, watch } from 'vue';
import type { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';
import { ImageExtenstionsEnum } from '@/components/FileBase/enums/enums';

const props = withDefaults(defineProps<ITableDocumentProps>(), {});

const state = reactive({
  itemFile: null,
  showModalFiles: false,
  allChecked: false,
  checked: {}
});

const emit = defineEmits(['unmount']);

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  Object.keys(state.checked).map(key => (state.checked[key] = val));
};

const getCheckAll = (arr: boolean[]): boolean =>
  arr.length > 0 && arr.every(val => val);

const checkExtenstion = (name: string): boolean =>
  !(name.split('.').pop().toLowerCase() in ImageExtenstionsEnum);

const openDocs = (doc: ModelDocuments) => {
  state.itemFile = doc;
  state.showModalFiles = true;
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

  const preloadPromises = props.documents.map(async file => {
    if (!state.checked?.[file.id]) return;

    return new Promise<void>(resolve => {
      photoPreloadUrl(
        { name: file.path },
        async res => {
          if (!res) return resolve();

          const fullPath = file.path.includes(PATH_TO_FILE_CDN)
            ? file.path
            : `${PATH_TO_FILE_CDN}${file.path}`;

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
        imageStyle: 'max-height: 95vh; margin-bottom: 10px;',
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
      imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
    });
  }
};

const deleteDoc = (): void => {
  const filteredFiles = props.documents.filter(doc => !state.checked[doc.id]);
  emit('unmount', [...filteredFiles]);
};

onMounted(async () => {
  if (!props.documents) return false;

  state.whiteDocuments = props.documents;
  for (const doc of props.documents) {
    if (!checkExtenstion(doc.name) || props.enableChange) {
      state.checked[doc.id] = false;
    }
  }
});

watch(
  () => props.documents,
  () => {
    state.checked = {};
    for (const doc of props.documents) {
      if (!checkExtenstion(doc.name) || props.enableChange) {
        state.checked[doc.id] = false;
      }
    }
  }
);
</script>

<style scoped>
div.table-yui-kit__border {
  margin-bottom: 0px;
  overflow-x: hidden;
}

table.table-yui-kit {
  border: none;
  margin-top: 0;
  font-size: 14px;
  table-layout: fixed;
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  --font-color: #1d2433;
  padding: 11px 8px;
  font-size: 14px;
  text-align: center;
  color: var(--font-color);
}

table.table-yui-kit td.table-yui-kit__td:nth-child(2) {
  text-align: start;
}

table.table-yui-kit th.table-yui-kit__th:last-child {
  padding: 0;
}

table.table-yui-kit th.table-yui-kit__th,
td.table-yui-kit__td {
  &.table-yui-kit__no-right-border {
    border-right: 0;
  }
}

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
</style>
