<template>
  <div>
    <h3>Библиотека</h3>
    <div class="block">
      <span>Выбрать пользователя:</span>
      <input type="text" />
      <span>Все:</span>
      <input type="text" />
    </div>
    <div class="table_block">
      <div class="table-scroll">
        <table style="width: 300px">
          <tbody>
            <tr
              class="td-row"
              v-for="chapt of state.getChapter"
              :key="chapt"
              @click="e => setChapter(chapt, e.target)"
            >
              <th class="name_parg">{{ chapt.name }}</th>
            </tr>
          </tbody>
        </table>
      </div>
      <div>
        <div class="table-scroll" style="margin-left: 5px">
          <table>
            <thead>
              <tr>
                <th>Имя файла или ссылки</th>
                <th>Расширение</th>
                <th>Описание</th>
                <th>Избранное</th>
                <th>Загрузил</th>
                <th>Просмотреть или перейти</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="link of state.getLinks"
                :key="link"
                class="td-row"
                @click="
                  e => setLinks(link, (e.target as HTMLElement).parentElement)
                "
              >
                <td>{{ link.name }}</td>
                <td class="center">
                  {{ link.is_link ? 'WWW' : getFormat(link) }}
                </td>
                <td>{{ link.description }}</td>
                <td class="center" @click="addToFavorites(link)">
                  <unicon name="star" fill="khaki" v-if="isFavorites(link)" />
                  <unicon name="star" fill="gray" v-else />
                </td>
                <td>{{ link.user ? link.user.login : '' }}</td>
                <td v-if="link.is_link">
                  <a :href="link.link" class="active">{{ link.link }}</a>
                </td>
                <td
                  class="active"
                  style="cursor: pointer"
                  @click="openDocuments(link.documents)"
                  v-else
                >
                  {{ 'Посмотреть' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="btn-control">
          <button
            class="btn-small"
            v-if="
              state.hasAcess &&
              state.select_link &&
              state.select_link.responsible_id == state.getAuth.id
            "
            @click="toBan"
          >
            В архив
          </button>
          <!-- <button class="btn-small" v-if='select_link'>Забрать себе</button> -->
          <button
            class="btn-small"
            @click="editFileLink"
            v-if="state.select_link"
          >
            Редактировать
          </button>
          <button class="btn-small" @click="addFileLink">
            Добавить файл или ссылку
          </button>
          <button
            v-if="state.select_link && !state.select_link.is_link"
            class="btn-small btn-add"
            @click="saveDocunment"
          >
            Скачать
          </button>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <ModalAddFile
      :key="state.keyLinlFile"
      v-if="state.showLinkFile"
      :select_chapter="state.select_chapter"
      :type_open="state.type_open"
      :links="state.select_link"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { computed, onMounted, reactive } from 'vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalAddFile from '@/components/Library/ModalAddFile';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';

const authStore = useAuthStore();
const libraryStore = useLibraryStore();
const state = reactive({
  loader: false,
  select_chapter: null,
  select_link: null,
  span_chapter: null,
  span_link: null,
  keyLinlFile: random(1, 999),
  showLinkFile: false,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),

  type_open: 'create',

  getChapter: computed(() => libraryStore.getChapter),
  getLinks: computed(() => libraryStore.getLinks),
  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('library', 'changeEverything')
  )
});

const setChapter = (chapter, e) => {
  if (state.select_chapter && chapter.id == state.select_chapter.id)
    return libraryStore.returnAllLinks();
  state.select_chapter = chapter;

  state.span_chapter = eSelectSpan(state.span_chapter, e);

  libraryStore.filterLinksToChapter(chapter);
};

const setLinks = (link, e) => {
  state.select_link = link;
  state.span_link = eSelectSpan(state.span_link, e);
};

const addFileLink = () => {
  if (!state.select_chapter) return showMessage('', 'Выберите раздел', 'w');
  state.keyLinlFile = random(1, 999);
  state.showLinkFile = true;
  state.type_open = 'create';
};

const editFileLink = () => {
  if (!state.select_link)
    return showMessage('', 'Сначала выберите что хотите отредактировать', 'w');
  state.keyLinlFile = random(1, 999);
  state.showLinkFile = true;
  state.type_open = 'edit';
};

const openDocuments = documents => {
  if (!documents.length) return false;
  state.itemFiles = documents[0];
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const getFormat = link => {
  if (link.documents && link.documents.length) {
    const doc = link.documents[0].name;
    return doc.split('.')[doc.split('.').length - 1].toUpperCase();
  }
};

const toBan = async () => {
  if (!state.select_link) return false;
  await libraryStore.fetchToBanLinks(state.select_link.id);

  showMessage('', 'Успешно перенесено в архив', 's');
};

const saveDocunment = () => {
  if (!state.select_link) return false;
  if (!state.select_link.documents || !state.select_link.documents.length)
    return false;
  window
    .open(`${PATH_TO_FILE_CDN + state.select_link.documents[0].path}`, '_blank')
    .focus();
};

const isFavorites = link => {
  if (!link.users || !link.users.length) return false;
  for (const user of link.users) {
    if (user.id == state.getAuth.id) return true;
  }
  return false;
};

const addToFavorites = async link => {
  if (!state.getAuth.id) return false;
  await libraryStore.addLinkToFavorite({
    user_id: state.getAuth.id,
    links_id: link.id
  });
  showMessage('', 'Избранное изменено!', 's');
};

onMounted(async () => {
  state.loader = true;
  await libraryStore.getAllChapter();
  await libraryStore.getAllLinks();
  state.loader = false;
});
</script>

<style scoped>
.table_block {
  display: flex;
}

.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

.block * {
  margin-left: 5px;
}
.block input {
  width: 90px;
}
</style>
