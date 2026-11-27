<template>
  <Teleport
    :disabled="!pageBreadcrumbs?.target.value"
    :to="pageBreadcrumbs?.target.value ?? 'body'"
  >
    <nav
      aria-label="Хлебные крошки"
      class="file-folder-navigation"
      data-tour-id="BaseFile-FolderNavigation"
      :data-testid="`${props.dataTestid}-FolderNavigation`"
      @dragend="emit('dragLeave')"
    >
      <ol class="file-folder-navigation__breadcrumbs">
        <li>
          <RouterLink class="file-folder-navigation__link" to="/">
            Главная
          </RouterLink>
        </li>
        <li>
          <YIcon
            aria-hidden="true"
            :height="24"
            :name="IconNameEnum.rightSmall"
            :width="24"
          />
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
            >База файлов</RouterLink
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
  </Teleport>
</template>

<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import type { LocationQueryRaw, RouteLocationRaw } from 'vue-router';
import { IconNameEnum } from '@pksep/yui';
import { PAGE_BREADCRUMBS_KEY } from '@/layouts/interfaces/page-breadcrumbs';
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
const pageBreadcrumbs = inject(PAGE_BREADCRUMBS_KEY, null);

/** Заменяет маршрутные крошки полным путём папки в общей шапке. */
onMounted((): void => {
  // Без layout компонент остаётся доступен в самостоятельном просмотре страницы.
  if (pageBreadcrumbs) pageBreadcrumbs.isOverridden.value = true;
});

/** Возвращает стандартные крошки при смене режима или уходе со страницы. */
onBeforeUnmount((): void => {
  // Область принадлежит layout и продолжает жить после закрытия сетки.
  if (pageBreadcrumbs) pageBreadcrumbs.isOverridden.value = false;
});

/** Сохраняет поиск и фильтры при переходе к предку или в корень сетки. */
const folderLocation = (id: number | null): RouteLocationRaw => {
  const query: LocationQueryRaw = { ...route.query, viewMode: 'grid' };

  // Номер относится к исходной папке; другую папку открываем с первой страницы.
  delete query.filePage;

  // Старые ссылки без viewMode также должны возвращаться в сетку.
  if (id === null) delete query.folderId;
  else query.folderId = String(id);

  return { path: route.path, query };
};
</script>

<style scoped>
.file-folder-navigation {
  min-width: 0;
  height: 21px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.file-folder-navigation::-webkit-scrollbar {
  display: none;
}

.file-folder-navigation__breadcrumbs {
  display: flex;
  flex-wrap: nowrap;
  padding: 0;
  margin: 0;
  list-style: none;
  color: var(--text-disabled);
  font-size: 12px;
  line-height: 15px;
  height: 21px;
  white-space: nowrap;
}

.file-folder-navigation__breadcrumbs li {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  height: 21px;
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
  transition: color 0.2s ease;
}

.file-folder-navigation__link:hover,
.file-folder-navigation__link:focus-visible,
.file-folder-navigation [aria-current='page'] {
  color: var(--text-link);
}

.file-folder-navigation [aria-current='page'] {
  padding: 3px 8px;
  border-radius: 6px;
  background-color: var(--surface-brand);
}

.file-folder-navigation__drop-target,
.file-folder-navigation a:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: -2px;
  border-radius: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .file-folder-navigation__link {
    transition: none;
  }
}
</style>
