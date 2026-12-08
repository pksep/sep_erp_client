<template>
  <article
    ref="cardElement"
    class="file-image-card"
    :class="{
      'file-image-card_dragging': isDragging,
      'file-image-card_selected': selected
    }"
    :data-file-drag-id="canDrag ? props.file.id : undefined"
    :data-testid="props.dataTestid"
    :draggable="canDrag"
    @dragend="isDragging = false"
    @dragstart="startDrag"
  >
    <div class="file-image-card__preview">
      <button
        class="file-image-card__open"
        type="button"
        :aria-label="`Открыть ${props.file.name}`"
        :data-testid="`${props.dataTestid}-Open`"
        @click="handleAction('open')"
      >
        <YPdfPreview
          v-if="isPdfPreview"
          class="file-image-card__pdf"
          draggable="false"
          :data-testid="`${props.dataTestid}-Pdf`"
          :page="1"
          :src="getFileReadUrl(props.file.path)"
        />
        <FileImagePreview
          v-else
          class="file-image-card__image"
          draggable="false"
          :alt="props.file.name"
          :data-testid="`${props.dataTestid}-Image`"
          :src="props.file.thumbnail_path || props.file.path"
          :version="String(props.file.updatedAt ?? '')"
        />
      </button>

      <div
        v-if="props.file.ban || props.file.ava"
        class="file-image-card__badges"
        :data-testid="`${props.dataTestid}-Badges`"
      >
        <span v-if="props.file.ban" class="file-image-card__badge_archive">
          Архив
        </span>
        <span v-else class="file-image-card__badge_cover">Обложка</span>
      </div>

      <YCheckbox
        v-model="selected"
        class="file-image-card__checkbox"
        size="big"
        :aria-label="`Выбрать ${props.file.name}`"
        :data-testid="`${props.dataTestid}-Checkbox`"
      />

      <button
        aria-label="Поделиться файлом"
        class="file-image-card__share"
        title="Поделиться"
        type="button"
        :data-testid="`${props.dataTestid}-QuickShare`"
        :disabled="!props.file.id"
        @click.stop="shareFile"
      >
        <YIcon
          color="var(--text-secondary)"
          :height="19"
          :name="IconNameEnum.externalLink"
          :width="19"
        />
      </button>
    </div>

    <div class="file-image-card__details">
      <span
        ref="nameElement"
        class="file-image-card__name"
        tabindex="0"
        :data-testid="`${props.dataTestid}-Name`"
        :title="isNameTruncated ? props.file.name : undefined"
        @focus="updateNameOverflow"
        @mouseenter="updateNameOverflow"
      >
        {{ props.file.name }}
      </span>

      <div class="file-image-card__footer">
        <time
          v-if="formattedDate"
          class="file-image-card__date"
          :data-testid="`${props.dataTestid}-Date`"
          :datetime="dateTime"
        >
          {{ formattedDate }}
        </time>
        <span
          v-if="formattedSize"
          class="file-image-card__size"
          :data-testid="`${props.dataTestid}-Size`"
        >
          {{ formattedSize }}
        </span>

        <YPopover
          class="file-image-card__popover"
          :data-testid="`${props.dataTestid}-Actions`"
          :is-show="isMenuOpen"
          @close="closeMenu"
        >
          <template #trigger>
            <button
              ref="menuButton"
              aria-haspopup="menu"
              aria-label="Действия с файлом"
              class="file-image-card__menu-button"
              type="button"
              :aria-expanded="isMenuOpen"
              :data-testid="`${props.dataTestid}-MenuButton`"
              @click.stop="toggleMenu"
              @keydown.esc.stop.prevent="closeMenuAndFocus"
            >
              <YIcon
                :height="16"
                :name="IconNameEnum.moreVertical"
                :width="16"
              />
            </button>
          </template>

          <div
            v-if="isMenuOpen"
            ref="menuElement"
            aria-label="Действия с файлом"
            class="file-image-card__menu"
            role="menu"
            :data-testid="`${props.dataTestid}-Menu`"
            @keydown.esc.stop.prevent="closeMenuAndFocus"
          >
            <button
              v-permission-disabled="{
                resource: 'files.library',
                action: 'update'
              }"
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-Edit`"
              @click="handleAction('edit')"
            >
              <YIcon :height="16" :name="IconNameEnum.editing" :width="16" />
              Редактировать
            </button>
            <button
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-MenuAssign`"
              @click="handleAction('assign')"
            >
              <YIcon :height="16" :name="IconNameEnum.link" :width="16" />
              Присвоить
            </button>
            <button
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-Accessories`"
              @click="handleAction('accessories')"
            >
              <YIcon :height="16" :name="IconNameEnum.link" :width="16" />
              Принадлежность
            </button>
            <button
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-Select`"
              @click="toggleSelected"
            >
              <YIcon
                :height="16"
                :name="IconNameEnum.checkCircle"
                :width="16"
              />
              {{ selected ? 'Снять выбор' : 'Выбрать' }}
            </button>
            <button
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-Share`"
              :disabled="!props.file.id"
              @click="shareFile"
            >
              <YIcon
                :height="16"
                :name="IconNameEnum.externalLink"
                :width="16"
              />
              Поделиться
            </button>
            <button
              v-permission-disabled="{
                resource: 'files.library',
                action: 'update'
              }"
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-Move`"
              :disabled="!canDrag"
              @click="handleAction('move')"
            >
              <YIcon :height="16" :name="IconNameEnum.move" :width="16" />
              Переместить
            </button>
            <button
              v-if="(props.file.folder_id ?? 0) > 0"
              v-permission-disabled="{
                resource: 'files.library',
                action: 'update'
              }"
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-RemoveFromFolder`"
              :disabled="!canDrag"
              @click="handleAction('removeFromFolder')"
            >
              <YIcon :height="16" :name="IconNameEnum.folder" :width="16" />
              Убрать из папки
            </button>
            <button
              v-permission-disabled="{
                resource: 'files.library',
                action: 'archive'
              }"
              role="menuitem"
              type="button"
              :data-testid="`${props.dataTestid}-Archive`"
              @click="handleAction('archive')"
            >
              <YIcon :height="16" :name="IconNameEnum.archive" :width="16" />
              {{ props.file.ban ? 'Вернуть из архива' : 'В архив' }}
            </button>
          </div>
        </YPopover>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch
} from 'vue';
import { IconNameEnum } from '@pksep/yui';
import FileImagePreview from './FileImagePreview.vue';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { getFileReadUrl } from '@/utils/file-source';
import { IS_FILE_SERVICE_ENABLED } from '@/utils/development-services';
import { observeElementVisibility } from '@/utils/observers/shared-element-observers';
import useFile from '@/extensions/file/use-file';
import { useAuthStore } from '@/stores/auth';
import { FILE_CARD_DRAG_TYPE } from './extenstions/file-drag';
import { useFileCardMenu } from './extenstions/use-file-card-menu';
import type {
  IFileImageCardEmit,
  IFileImageCardProps,
  TFileImageCardAction
} from './interfaces/file-image-card';

const props = withDefaults(defineProps<IFileImageCardProps>(), {
  dataTestid: 'FileImageCard',
  draggable: false
});
const emit = defineEmits<IFileImageCardEmit>();
const selected = defineModel<boolean>({ default: false });
const { isMenuOpen } = useFileCardMenu();
const isDragging = ref(false);
const canDrag = computed((): boolean =>
  Boolean(props.draggable && !props.file.ban && props.file.id)
);
const isNameTruncated = ref(false);
const nameElementRef = useTemplateRef('nameElement');
const menuElementRef = useTemplateRef('menuElement');
const menuButtonRef = useTemplateRef('menuButton');
const cardElementRef = useTemplateRef('cardElement');
const { getFileSize, getCachedFileSize } = useFile();
const authStore = useAuthStore();
/** Не смешивает метаданные разных версий документа и пользовательских сессий. */
const sizeVersion = computed((): string =>
  JSON.stringify([
    authStore.getAuth?.id,
    authStore._sessionRevision,
    String(props.file.updatedAt ?? '')
  ])
);
const isVisible = ref(false);
const loadedSize = ref<number | null>(
  getCachedFileSize(props.file.path, sizeVersion.value)
);
let stopFileVisibility: (() => void) | undefined;
let fileSizeRequest = 0;

/** Передаёт папке ID существующего файла, не запуская загрузку с компьютера. */
const startDrag = (event: DragEvent): void => {
  if (!canDrag.value || !event.dataTransfer) {
    event.preventDefault();
    return;
  }

  closeMenu();
  // Убираем нативный URL изображения: перенос относится к карточке ERP.
  event.dataTransfer.clearData();
  event.dataTransfer.setData(FILE_CARD_DRAG_TYPE, String(props.file.id));
  event.dataTransfer.effectAllowed = 'move';

  // Образ переноса включает превью, название и подписи всей карточки.
  const card = event.currentTarget;

  if (card instanceof HTMLElement) {
    const bounds = card.getBoundingClientRect();
    event.dataTransfer.setDragImage(
      card,
      event.clientX - bounds.left,
      event.clientY - bounds.top
    );
  }

  isDragging.value = true;
};

/** Использует PDF-превью, пока серверная миниатюра первой страницы не готова. */
const isPdfPreview = computed((): boolean => {
  // Как и BaseImage, учитываем локальное отключение файлового сервиса.
  return (
    IS_FILE_SERVICE_ENABLED &&
    !props.file.thumbnail_path &&
    /\.pdf$/i.test(props.file.name)
  );
});

/** Получает дату загрузки, не подменяя отсутствующие метаданные текущей датой. */
const uploadedDate = computed((): Date | null => {
  // Старые ответы могут содержать только дату последнего изменения документа.
  const value = props.file.createdAt || props.file.updatedAt;

  if (!value) return null;

  // Некорректная дата не должна ломать отображение всей карточки.
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
});

/** Форматирует дату для подписи под изображением. */
const formattedDate = computed((): string => {
  // Дату показываем только при наличии корректных метаданных документа.
  return uploadedDate.value?.toLocaleDateString('ru-RU') || '';
});

/** Возвращает машинное представление даты для элемента time. */
const dateTime = computed((): string => {
  // Пустое значение используется только когда подпись даты скрыта.
  return uploadedDate.value?.toISOString() || '';
});

/** Сохранённый размер имеет приоритет перед дополнительной проверкой файла. */
const providedSize = computed((): number | null => {
  const bytes = props.file.size;

  return bytes != null && Number.isFinite(bytes) && bytes >= 0 ? bytes : null;
});

/** Форматирует известный размер файла в байтах без выдуманного значения 0. */
const formattedSize = computed((): string => {
  const bytes = providedSize.value ?? loadedSize.value;

  // Отсутствующие метаданные не выдаём за пустой файл.
  if (bytes === null) return '';

  const units = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'];
  const unit =
    bytes > 0
      ? Math.min(
          Math.max(0, Math.floor(Math.log(bytes) / Math.log(1024))),
          units.length - 1
        )
      : 0;
  const size = (bytes / 1024 ** unit)
    .toFixed(unit === 0 ? 0 : 1)
    .replace(/\.0$/, '');

  return `${size} ${units[unit]}`;
});

/** Проверяет реальное обрезание названия после ограничения двумя строками. */
const updateNameOverflow = (): void => {
  const element = nameElementRef.value;

  // Не показываем подсказку для короткого текста или ещё не смонтированного узла.
  isNameTruncated.value = Boolean(
    element &&
      (element.scrollHeight > element.clientHeight ||
        element.scrollWidth > element.clientWidth)
  );
};

/** Закрывает меню, включая закрытие штатным popover по внешнему клику. */
const closeMenu = (): void => {
  // Родитель и внутренний popover должны видеть одно состояние открытия.
  isMenuOpen.value = false;
};

/** Возвращает клавиатурный фокус на кнопку после Escape. */
const closeMenuAndFocus = (): void => {
  closeMenu();
  menuButtonRef.value?.focus();
};

/** Открывает меню и делает первый пункт доступным с клавиатуры. */
const toggleMenu = async (): Promise<void> => {
  isMenuOpen.value = !isMenuOpen.value;

  if (!isMenuOpen.value) return;

  // Пункты находятся в teleport, поэтому ждём его отрисовки перед фокусировкой.
  await nextTick();

  // За время отрисовки пользователь мог открыть меню другой карточки.
  if (isMenuOpen.value)
    menuElementRef.value?.querySelector<HTMLButtonElement>('button')?.focus();
};

/** Передаёт существующий сценарий работы с файлом владельцу карточки. */
const handleAction = (action: TFileImageCardAction): void => {
  // Карточка не создаёт параллельных запросов редактирования и архивирования.
  closeMenu();
  emit(action, props.file);
};

/** Переключает ту же модель выбора, что и чекбокс в углу изображения. */
const toggleSelected = (): void => {
  selected.value = !selected.value;
  closeMenuAndFocus();
};

/** Копирует ссылку на карточку файла поверх базы файлов ERP. */
const shareFile = async (): Promise<void> => {
  // Сохранённый ID позволяет открыть карточку даже без доступного превью.
  if (!props.file.id) return;

  closeMenu();
  const url = new URL(
    `${import.meta.env.BASE_URL}filebase`,
    window.location.origin
  );
  url.searchParams.set('fileId', String(props.file.id));

  await copyToClipboard(url.href, 'Ссылка на файл', 'скопирована', {
    successType: 's'
  });
};

/** Следит за видимостью только когда размер файла действительно нужно запросить. */
const observeFileVisibility = (): void => {
  stopFileVisibility?.();
  stopFileVisibility = undefined;

  const path = props.file.path;
  const element = cardElementRef.value;
  loadedSize.value = getCachedFileSize(path, sizeVersion.value);

  if (
    !element ||
    !IS_FILE_SERVICE_ENABLED ||
    isVisible.value ||
    providedSize.value !== null ||
    loadedSize.value !== null ||
    !path ||
    /^(blob:|data:)/i.test(path)
  )
    return;

  stopFileVisibility = observeElementVisibility(element, () => {
    stopFileVisibility = undefined;
    isVisible.value = true;
  });
};

/** При переиспользовании слота измеряем текст только под курсором или с фокусом. */
watch(
  () => props.file.name,
  (): void => {
    const element = nameElementRef.value;

    if (
      element &&
      (element.matches(':hover') || element === document.activeElement)
    )
      updateNameOverflow();
    else isNameTruncated.value = false;
  },
  { flush: 'post' }
);

/** Переиспользованный слот очищает состояние прежнего документа до его отрисовки. */
watch(
  [() => props.file.id, () => props.file.path],
  ([id], [previousId]): void => {
    // Удалённый документ не передаёт фокус другому файлу, получившему тот же DOM-слот.
    const active = document.activeElement;

    if (
      id !== previousId &&
      active instanceof HTMLElement &&
      cardElementRef.value?.contains(active)
    )
      active.blur();

    closeMenu();
    isDragging.value = false;
    isNameTruncated.value = false;
    isVisible.value = false;
    fileSizeRequest++;
    stopFileVisibility?.();
    stopFileVisibility = undefined;
    loadedSize.value = getCachedFileSize(props.file.path, sizeVersion.value);
  }
);

watch(
  [() => props.file.id, () => props.file.path, providedSize, sizeVersion],
  observeFileVisibility,
  {
    flush: 'post'
  }
);

watch(
  [() => props.file.path, providedSize, sizeVersion, isVisible],
  async ([path, size, version, visible]): Promise<void> => {
    const request = ++fileSizeRequest;
    loadedSize.value = getCachedFileSize(path, version);

    // За пределами видимой области не проверяем размеры всей страницы файлов.
    if (loadedSize.value !== null || !visible || size !== null || !path) return;

    const bytes = await getFileSize(path, version);

    // Ответ прежнего файла не должен появиться в переиспользованной карточке.
    if (request === fileSizeRequest) loadedSize.value = bytes;
  }
);

onMounted(observeFileVisibility);

onUnmounted((): void => {
  // Запоздалый запрос может пополнить кеш, но уже не обновляет удалённую карточку.
  fileSizeRequest++;
  stopFileVisibility?.();
});
</script>

<style scoped>
.file-image-card[draggable='true'],
.file-image-card[draggable='true'] .file-image-card__open {
  cursor: grab;
  user-select: none;
}

.file-image-card__image,
.file-image-card__pdf {
  pointer-events: none;
  -webkit-user-drag: none;
}

.file-image-card_dragging {
  opacity: 0.5;
}

.file-image-card {
  box-sizing: border-box;
  width: 180px;
  max-width: 100%;
  min-width: 0;
  border: 1px solid var(--border-table);
  border-radius: 5px;
  background: var(--surface-overlay);
  color: var(--text-primary);
  font-family: var(--font-family);
  transition: background-color 0.2s ease;
}

.file-image-card_selected {
  background: var(--action-secondary-pressed-bg);
}

.file-image-card__preview {
  position: relative;
  height: 114px;
  border-bottom: 1px solid var(--border-table);
  border-radius: 4px 4px 0 0;
  background: var(--surface-overlay);
}

.file-image-card__open,
.file-image-card__share,
.file-image-card__menu-button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.file-image-card__open {
  width: 100%;
  height: 100%;
  border-radius: 4px 4px 0 0;
  overflow: hidden;
}

.file-image-card .file-image-card__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.file-image-card__pdf {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.file-image-card__badges {
  position: absolute;
  bottom: 0;
  left: 0;
  pointer-events: none;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
}

.file-image-card__badges > span {
  display: block;
  padding: 2px 5px;
  border-radius: 4px;
}

.file-image-card__badge_cover {
  background: var(--tag-green-bg);
  color: var(--tag-green-text);
}

.file-image-card__badge_archive {
  background: var(--tag-red-bg);
  color: var(--tag-redLight-text);
}

.file-image-card .file-image-card__checkbox {
  box-sizing: border-box;
  position: absolute;
  top: 4px;
  left: 4px;
  background: var(--surface-overlay);
  border-radius: 4px;
}

.file-image-card__share {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border: 1px solid var(--text-secondary);
  border-radius: 4px;
  background: var(--surface-overlay);
  color: var(--text-secondary);
}

.file-image-card__details {
  display: grid;
  gap: 10px;
  min-width: 0;
  padding: 6px 4px 2px;
}

.file-image-card__name {
  display: -webkit-box;
  width: 100%;
  min-width: 0;
  min-height: 36px;
  overflow: hidden;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  font-size: 14px;
  line-height: 18px;
}

.file-image-card__footer {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 16px;
}

.file-image-card__date,
.file-image-card__size {
  white-space: nowrap;
}

.file-image-card__popover {
  margin-left: auto;
}

.file-image-card__menu-button {
  width: 20px;
  height: 20px;
}

.file-image-card__menu {
  display: grid;
  gap: 2px;
  min-width: 156px;
  padding: 5px;
  border-radius: 5px;
  background: var(--surface-overlay);
  color: var(--text-primary);
  font-family: var(--font-family);
  font-size: 14px;
}

.file-image-card__menu > button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.file-image-card__menu > button:hover:not(:disabled) {
  background: var(--action-secondary-hover-bg);
}

.file-image-card__menu > button:disabled {
  color: var(--text-disabled);
  cursor: not-allowed;
}

.file-image-card button:focus-visible,
.file-image-card__name:focus-visible,
.file-image-card__menu > button:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .file-image-card,
  .file-image-card__menu > button {
    transition: none;
  }
}
</style>
