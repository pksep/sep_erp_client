<template>
<<<<<<< HEAD
  <div class="table-document" v-if="props.documents && props.documents.length">
    <h4 class="table-document__title">{{ props.title }}</h4>
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="5%">№</th>
            <th class="table-yui-kit__th colored" width="27%">Файлы</th>
            <th class="table-yui-kit__th colored" width="4%">
              <YCheckbox
                class="table-document__checkbox"
                @change="val => (state.allChecked = val ?? null)"
                size="small"
              />
            </th>
=======
  <div v-if="props.documents && props.documents.length">
    <div class="scroll-table">
      <h3>{{ props.title }}</h3>
      <table>
        <thead>
          <tr>
            <th>№</th>
            <th>Файл</th>
>>>>>>> redisign
          </tr>
        </thead>
        <tbody>
          <tr
<<<<<<< HEAD
            class="table-yui-kit__tr"
            v-for="(doc, inx) in state.sortDocuments"
            :key="doc"
            @dblclick="openDocs()"
          >
            <td class="table-yui-kit__td">
              {{ inx + 1 }}
            </td>
            <td class="table-yui-kit__td">
              {{ doc.name }}
            </td>
            <td class="table-yui-kit__td">
              <YCheckbox
                size="small"
                class="table-document__checkbox"
                :checked="state.allChecked"
                @change="val => setDocs(doc, val)"
              />
            </td>
=======
            class="td-row"
            v-for="(doc, inx) in state.sort_documents"
            :key="doc"
            @click="e => setDocs(doc, (e.target as HTMLElement).parentElement)"
            @dblclick="openDocs()"
          >
            <td class="center" :style="doc.ava ? 'background: orange;' : ''">
              {{ inx + 1 }}
            </td>
            <td :style="doc.ava ? 'background: orange;' : ''">
              {{ doc.name }}
            </td>
>>>>>>> redisign
          </tr>
        </tbody>
      </table>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      @unmount_ava="unmountAva"
    />
    <YButton
      class="table-document__btn"
      size="small"
      @click="printDoc"
      :disabled="
        !(Object.values(state.checked).includes(true) || state.allChecked)
      "
    >
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="printer" />
      </template>
      Печать
    </YButton>
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
<<<<<<< HEAD
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';
=======
import { eSelectSpan, photoPreloadUrl } from '@sep-erp-server/zod-shared';
>>>>>>> redisign
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { showMessage } from '@/utils';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';

import { onMounted, reactive, watch } from 'vue';
import type { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITableDocumentProps>(), {});

const state = reactive({
  itemFiles: [],
  showModalFiles: false,
  allChecked: false,
  checked: {},
  keyWhenModalGenerateFileOpen: random(1, 999),

  whiteDocuments: [],
  arhiveDocuments: [],
  sortDocuments: [],
  isArchiveShow: false
});

watch(
  () => state.isArchiveShow,
  val => {
    val
      ? (state.sortDocuments = state.arhiveDocuments)
      : (state.sortDocuments = state.whiteDocuments);
  }
);

const unmountAva = doc => {
  state.sortDocuments = state.sortDocuments.map(el => {
    if (el.id == doc.id) el.ava = doc.ava;
    return el;
  });
};

const setDocs = (doc, val: boolean): void => {
  state.checked[doc.id] = val;
  if (val) {
    state.itemFiles.push(doc);
    return;
  }
  if (state.itemFiles) {
    state.itemFiles = state.itemFiles.filter(dc => dc.id !== doc.id);
  }
};

const openDocs = () => {
  state.showModalFiles = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const printMultiplyDoc = (files): void => {
  if (!files) return showMessage('', 'Выберите документ', 'w');
  const arrayImg = [];
  let type = null;
  for (const file of files) {
    photoPreloadUrl(
      { name: file.path },
      res => {
        if (!res) return false;
        switch (res.type) {
          case 'img':
            type = 'image';
            break;
          case 'pdf':
            type = 'pdf';
            break;
          default:
            showMessage('', 'Тип документа не возможно распечатать', 'w');
            return false;
        }
        arrayImg.push(`${PATH_TO_FILE_CDN}${file.path}`);
      },
      true
    );
  }

  if (!arrayImg.length) return showMessage('', 'Нет объектов для печати', 'w');

  print({
    printable: arrayImg,
    type: type,
    imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
  });
};

const printDoc = (): void => {
  if (state.allChecked) {
    printMultiplyDoc(state.whiteDocuments);
    return;
  }
  printMultiplyDoc(state.itemFiles);
};

onMounted(async () => {
  if (!props.documents) return false;

  for (const doc of props.documents) {
    if (doc.name.indexOf('_archive_v', 1) !== -1)
      state.arhiveDocuments.push(doc);
    else state.whiteDocuments.push(doc);
  }
  state.sortDocuments = state.whiteDocuments;
});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-bottom: 0px;
  width: 31.5vw;
  overflow-x: hidden;
}
table.table-yui-kit {
  border: none;
  margin-top: 0;
  font-size: 14px;
  table-layout: fixed;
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

.table-document__btn {
  justify-self: end;
}

.table-document__checkbox {
  padding: 0;
}
</style>
