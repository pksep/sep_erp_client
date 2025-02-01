<template>
  <div class="table-document" v-if="props.documents && props.documents.length">
    <h4 class="table-document__title" v-if="props.title">{{ props.title }}</h4>
    <div class="table-yui-kit__border" v-if="state.sortDocuments.length">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="4%">№</th>
            <th class="table-yui-kit__th colored" width="27%">Файлы</th>
            <th class="table-yui-kit__th colored" width="4%">
              <YCheckbox
                class="table-document__checkbox"
                :disabled="!Object.values(state.checked).length"
                @change="checkAll"
                :modelValue="getCheckAll(Object.values(state.checked))"
                size="small"
              />
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(doc, inx) in state.sortDocuments" :key="doc">
            <tr
              :class="[
                `table-yui-kit__tr`,
                {
                  ava: doc.ava
                }
              ]"
              @dblclick="openDocs()"
              @click="
                () => {
                  props.changeSlide?.(doc.id);
                }
              "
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
                  :modelValue="state.checked[doc.id]"
                  :disabled="!props.enableChange && checkExtenstion(doc.name)"
                  class="table-document__checkbox"
                  @change="val => setDocs(doc, val)"
                />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      @unmount_ava="unmountAva"
    />
    <div class="table-document__btns" v-if="state.sortDocuments.length">
      <YButton
        size="small"
        @click="printDoc"
        :disabled="!Object.values(state.checked).includes(true)"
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
import { random } from 'lodash';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { showMessage } from '@/utils';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';

import { onMounted, reactive, watch } from 'vue';
import type { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';
import { ImageExtenstionsEnum } from '@/components/FileBase/enums/enums';

const props = withDefaults(defineProps<ITableDocumentProps>(), {});

const state = reactive({
  itemFiles: [],
  showModalFiles: false,
  allChecked: false,
  checked: {},
  keyWhenModalGenerateFileOpen: random(1, 999),

  whiteDocuments: [],
  sortDocuments: []
});

const emit = defineEmits(['unmount']);

const unmountAva = doc => {
  state.sortDocuments = state.sortDocuments.map(el => {
    if (el.id == doc.id) el.ava = doc.ava;
    return el;
  });
};

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  Object.keys(state.checked).map(key => (state.checked[key] = val));
};

const getCheckAll = (arr: boolean[]): boolean =>
  arr.length > 0 && arr.every(val => val);

const checkExtenstion = (name: string): boolean =>
  !(name.split('.').pop().toLowerCase() in ImageExtenstionsEnum);

const setDocs = (doc, val: boolean): void => {
  state.checked[doc.id] = val;
  state.itemFiles = [];
  for (const [id, val] of Object.entries(state.checked)) {
    if (val) {
      state.itemFiles.push(state.whiteDocuments.filter(dc => dc.id == id)[0]);
    }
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
        if (res.type === 'img') {
          type = 'image';
        } else {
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
  if (getCheckAll(Object.values(state.checked))) {
    printMultiplyDoc(state.whiteDocuments);
  } else {
    printMultiplyDoc(state.itemFiles);
  }
};

const deleteDoc = (): void => {
  if (getCheckAll(Object.values(state.checked))) {
    state.whiteDocuments = [];
    state.sortDocuments = [];
  } else {
    state.sortDocuments = state.sortDocuments.filter(
      item => !state.itemFiles.map(fil => fil.id).includes(item.id)
    );
  }
  const filteredFiles = state.sortDocuments.filter(
    doc => !state.checked[doc.id]
  );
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

  state.sortDocuments = state.whiteDocuments;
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
</style>
