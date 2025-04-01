<template>
  <div data-testid="Library-Container">
    <h3 data-testid="Library-Title">Библиотека</h3>
    <div class="block" data-testid="Library-UserSelectionBlock">
      <span data-testid="Library-UserSelectionLabel"
        >Выбрать пользователя:</span
      >
      <input type="text" data-testid="Library-UserSelectionInput" />
      <span data-testid="Library-AllSelectionLabel">Все:</span>
      <input type="text" data-testid="Library-AllSelectionInput" />
    </div>
    <div class="table_block" data-testid="Library-TableBlock">
      <div class="table-scroll" data-testid="Library-ChapterTableScroll">
        <table style="width: 300px" data-testid="Library-ChapterTable">
          <tbody data-testid="Library-ChapterTableBody">
            <tr
              class="td-row"
              v-for="chapt of state.getChapter"
              :key="chapt"
              @click="e => setChapter(chapt, e.target)"
              :data-testid="`Library-ChapterTableRow${chapt.id}`"
            >
              <th npo-copy data-testid="Library-ChapterName">
                {{ chapt.name }}
              </th>
            </tr>
          </tbody>
        </table>
      </div>
      <div data-testid="Library-LinksTableBlock">
        <div
          class="table-scroll"
          style="margin-left: 5px"
          data-testid="Library-LinksTableScroll"
        >
          <table data-testid="Library-LinksTable">
            <thead data-testid="Library-LinksTableHead">
              <tr data-testid="Library-LinksTableHeadRow">
                <th data-testid="Library-LinksTableName">
                  Имя файла или ссылки
                </th>
                <th data-testid="Library-LinksTableExtension">Расширение</th>
                <th data-testid="Library-LinksTableDescription">Описание</th>
                <th data-testid="Library-LinksTableFavorite">Избранное</th>
                <th data-testid="Library-LinksTableUploader">Загрузил</th>
                <th data-testid="Library-LinksTableAction">
                  Просмотреть или перейти
                </th>
              </tr>
            </thead>
            <tbody data-testid="Library-LinksTableBody">
              <tr
                v-for="link of state.getLinks"
                :key="link.id"
                class="td-row"
                @click="
                  e => setLinks(link, (e.target as HTMLElement).parentElement)
                "
                :data-testid="`Library-LinksTableRow${link.id}`"
              >
                <td data-testid="Library-LinksLinkName">{{ link.name }}</td>
                <td class="center" data-testid="Library-LinksLinkExtension">
                  {{ link.is_link ? 'WWW' : getFormat(link) }}
                </td>
                <td data-testid="Library-LinksLinkDescription">
                  {{ link.description }}
                </td>
                <td
                  class="center"
                  @click="addToFavorites(link)"
                  data-testid="Library-LinksLinkFavorite"
                >
                  <unicon
                    name="star"
                    fill="khaki"
                    v-if="isFavorites(link)"
                    data-testid="Library-LinksLinkFavoriteStarActive"
                  />
                  <unicon
                    name="star"
                    fill="gray"
                    v-else
                    data-testid="Library-LinksLinkFavoriteStarInactive"
                  />
                </td>
                <td data-testid="Library-LinksLinkUploader">
                  {{ link.user ? link.user.login : '' }}
                </td>
                <td
                  v-if="link.is_link"
                  data-testid="Library-LinksLinkActionWWW"
                >
                  <a
                    :href="link.link"
                    class="active"
                    data-testid="Library-LinksLinkActionLink"
                    >{{ link.link }}</a
                  >
                </td>
                <td
                  class="active"
                  style="cursor: pointer"
                  @click="openDocuments(link.documents)"
                  v-else
                  data-testid="Library-LinksLinkActionView"
                >
                  {{ 'Посмотреть' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="btn-control" data-testid="Library-ButtonControl">
          <button
            class="btn-small"
            v-if="
              state.hasAcess &&
              state.select_link &&
              state.select_link.responsible_id == state.getAuth.id
            "
            @click="toBan"
            data-testid="Library-ButtonArchive"
          >
            В архив
          </button>
          <!-- <button class="btn-small" v-if='select_link'>Забрать себе</button> -->
          <button
            class="btn-small"
            @click="editFileLink"
            v-if="state.select_link"
            data-testid="Library-ButtonEdit"
          >
            Редактировать
          </button>
          <button
            class="btn-small"
            @click="addFileLink"
            data-testid="Library-ButtonAdd"
          >
            Добавить файл или ссылку
          </button>
          <button
            v-if="state.select_link && !state.select_link.is_link"
            class="btn-small btn-add"
            @click="saveDocunment"
            data-testid="Library-ButtonDownload"
          >
            Скачать
          </button>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="Library-Loader" />
    <ModalAddFile
      :key="state.keyLinlFile"
      v-if="state.showLinkFile"
      :select_chapter="state.select_chapter"
      :type_open="state.type_open"
      :links="state.select_link"
      :data-testid="`Library-ModalAddFile${state.keyLinlFile}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`Library-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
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
  state.keyWhenModalGenerateFileOpen = random(10, 999);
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
