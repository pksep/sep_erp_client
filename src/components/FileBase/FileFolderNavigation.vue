<template>
  <header
    class="file-folder-navigation"
    data-tour-id="BaseFile-FolderNavigation"
    :data-testid="`${props.dataTestid}-FolderNavigation`"
  >
    <nav aria-label="Путь к папке">
      <ol class="file-folder-navigation__breadcrumbs">
        <li>
          <RouterLink
            class="file-folder-navigation__link"
            :aria-current="!props.folder && !props.isLoading ? 'page' : 'false'"
            :class="{
              'file-folder-navigation__drop-target': props.dropTarget === null
            }"
            :data-testid="`${props.dataTestid}-FolderRoot`"
            :to="folderLocation(null)"
            @dragleave="emit('dragLeave')"
            @dragover="emit('dragOver', $event, null)"
            @drop="emit('drop', $event, null)"
            >Общие файлы</RouterLink
          >
        </li>
        <li v-for="ancestor in props.ancestors" :key="ancestor.id">
          <YIcon
            aria-hidden="true"
            :height="24"
            :name="IconNameEnum.rightSmall"
            :width="24"
          />
          <RouterLink
            aria-current="false"
            class="file-folder-navigation__link"
            :class="{
              'file-folder-navigation__drop-target':
                props.dropTarget === ancestor.id
            }"
            :data-testid="`${props.dataTestid}-FolderCrumb${ancestor.id}`"
            :title="ancestor.name"
            :to="folderLocation(ancestor.id)"
            @dragleave="emit('dragLeave')"
            @dragover="emit('dragOver', $event, ancestor.id)"
            @drop="emit('drop', $event, ancestor.id)"
            >{{ ancestor.name }}</RouterLink
          >
        </li>
        <li v-if="props.folder">
          <YIcon
            aria-hidden="true"
            :height="24"
            :name="IconNameEnum.rightSmall"
            :width="24"
          />
          <span
            aria-current="page"
            class="file-folder-navigation__current"
            :data-testid="`${props.dataTestid}-FolderCurrent`"
            >{{ props.folder.name }}</span
          >
        </li>
      </ol>
    </nav>

    <div class="file-folder-navigation__heading">
      <RouterLink
        v-if="props.folder"
        aria-current="false"
        class="file-folder-navigation__back"
        :aria-label="
          props.folder.parent_id === null
            ? 'Вернуться в общие файлы'
            : 'Вернуться в родительскую папку'
        "
        :class="{
          'file-folder-navigation__drop-target':
            props.dropTarget === props.folder.parent_id
        }"
        :data-testid="`${props.dataTestid}-ParentFolder`"
        :title="
          props.folder.parent_id === null
            ? 'Назад в общие файлы'
            : 'Назад в родительскую папку'
        "
        :to="folderLocation(props.folder.parent_id)"
        @dragleave="emit('dragLeave')"
        @dragover="emit('dragOver', $event, props.folder.parent_id)"
        @drop="emit('drop', $event, props.folder.parent_id)"
      >
        <YIcon
          aria-hidden="true"
          :height="32"
          :name="IconNameEnum.arrowLeft"
          :width="32"
        />
      </RouterLink>
      <YSkeleton
        v-if="props.isLoading"
        aria-label="Загрузка папки"
        class="file-folder-navigation__skeleton"
      />
      <h2 v-else :data-testid="`${props.dataTestid}-FolderTitle`">
        {{ props.folder?.name ?? 'Общие файлы' }}
      </h2>
    </div>
  </header>
</template>

<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router';
import type { LocationQueryRaw, RouteLocationRaw } from 'vue-router';
import { IconNameEnum } from '@pksep/yui';
import type {
  IFileFolderNavigationEmit,
  IFileFolderNavigationProps
} from './interfaces/file-folder';

const props = withDefaults(defineProps<IFileFolderNavigationProps>(), {
  dataTestid: 'FileFolderNavigation',
  isLoading: false
});
const emit = defineEmits<IFileFolderNavigationEmit>();
const route = useRoute();

/** Сохраняет поиск и фильтры при переходе к предку или в корень сетки. */
const folderLocation = (id: number | null): RouteLocationRaw => {
  const query: LocationQueryRaw = { ...route.query, viewMode: 'grid' };

  // Старые ссылки без viewMode также должны возвращаться в сетку.
  if (id === null) delete query.folderId;
  else query.folderId = String(id);

  return { path: route.path, query };
};
</script>

<style scoped>
.file-folder-navigation {
  display: grid;
  gap: 12px;
  min-width: 0;
  margin-bottom: 20px;
}

.file-folder-navigation__breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 0;
  margin: 0;
  list-style: none;
  color: var(--text-disabled);
  font-size: 12px;
  line-height: 20px;
}

.file-folder-navigation__breadcrumbs li {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.file-folder-navigation__breadcrumbs svg {
  flex-shrink: 0;
  margin: 0 -5px;
}

.file-folder-navigation__link {
  color: var(--text-disabled);
  overflow-wrap: anywhere;
  text-decoration: none;
}

.file-folder-navigation__link,
.file-folder-navigation__back {
  transition: color 0.2s ease;
}

.file-folder-navigation__link:hover,
.file-folder-navigation__link:focus-visible,
.file-folder-navigation [aria-current='page'],
.file-folder-navigation__back {
  color: var(--text-link);
}

.file-folder-navigation__back:hover,
.file-folder-navigation__back:focus-visible {
  color: var(--text-brand);
}

.file-folder-navigation__heading {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.file-folder-navigation__heading h2 {
  min-width: 0;
  margin: 0;
  color: var(--text-primary);
  font-size: 18px;
  font-weight: 400;
  line-height: 32px;
  overflow-wrap: anywhere;
}

.file-folder-navigation__back {
  display: inline-flex;
  flex-shrink: 0;
  padding: 0;
}

.file-folder-navigation__skeleton {
  width: min(240px, 100%);
  height: 32px;
}

.file-folder-navigation__drop-target,
.file-folder-navigation a:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
  border-radius: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .file-folder-navigation__link,
  .file-folder-navigation__back {
    transition: none;
  }
}
</style>
