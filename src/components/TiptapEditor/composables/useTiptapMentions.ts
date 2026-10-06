import { computed, reactive, watch } from 'vue';
import type { Editor } from '@tiptap/core';
import type {
  IEditorMentionMenu,
  IEditorMentionParticipant,
  ITiptapMentions
} from '../interface/editor-mentions';
import { getEditorMentionContext } from '../utils/editor-mentions';
import { useEditorMentions } from './useEditorMentions';

/** Подключает к редактору описания меню из чата без замены его таблиц, файлов и сохранения. */
export const useTiptapMentions = (
  getEditor: () => Editor | undefined,
  getParticipants: () => IEditorMentionParticipant[],
  isEditable: () => boolean
): ITiptapMentions => {
  const { mentionItems, mentionConfig, handleMentionChange } =
    useEditorMentions(getParticipants);
  const mentionMenu = reactive<IEditorMentionMenu>({
    context: null,
    selectedIndex: 0,
    dismissedQuery: null,
    positionStyle: {}
  });
  const isMentionMenuVisible = computed(
    (): boolean =>
      isEditable() &&
      mentionMenu.context !== null &&
      mentionMenu.dismissedQuery !== mentionMenu.context.query &&
      mentionItems.value.length > 0
  );

  /** Закрывает меню, не удаляя введённый пользователем @запрос. */
  const closeMentionMenu = (): void => {
    mentionMenu.context = null;
    mentionMenu.dismissedQuery = null;
    mentionMenu.selectedIndex = 0;
    handleMentionChange(null);
  };

  /** Помещает стандартное меню вне обрезаемой области модалки и внутри экрана. */
  const positionMentionMenu = (): void => {
    const currentEditor = getEditor();

    if (!currentEditor || !isMentionMenuVisible.value) return;

    const coords = currentEditor.view.coordsAtPos(
      currentEditor.state.selection.from
    );
    const editorRoot = currentEditor.view.dom.closest('.tiptap-editor');
    const rect = editorRoot?.getBoundingClientRect();

    if (!rect) return;

    const gap = 8;
    const width = Math.min(rect.width, window.innerWidth - gap * 2);
    const menuHeight = Math.min(
      220,
      Math.max(65, mentionItems.value.length * 32 + 20)
    );
    const above = coords.top - menuHeight - 4;
    const top = above >= gap ? above : coords.bottom + 4;

    mentionMenu.positionStyle = {
      width: `${width}px`,
      left: `${Math.max(gap, Math.min(rect.left, window.innerWidth - width - gap))}px`,
      top: `${Math.max(gap, Math.min(top, window.innerHeight - menuHeight - gap))}px`,
      '--editor-mentions-fixed-z-index': '10010'
    };
  };

  /** Сверяет меню с реальным курсором после ввода, удаления или перемещения выделения. */
  const syncMentionMenu = (): void => {
    const currentEditor = getEditor();

    const context =
      currentEditor && isEditable() && getParticipants().length
        ? getEditorMentionContext(currentEditor.state)
        : null;

    if (!context) {
      closeMentionMenu();

      return;
    }

    if (mentionMenu.context?.query !== context.query) {
      mentionMenu.selectedIndex = 0;
      mentionMenu.dismissedQuery = null;
    }

    mentionMenu.context = context;
    handleMentionChange(context.query);
    positionMentionMenu();
  };

  /** Переводит выбранную slash-команду в обычный ввод @ с общим меню участников. */
  const insertMentionTrigger = (): void => {
    const currentEditor = getEditor();

    if (!currentEditor || !isEditable()) return;

    const { $from } = currentEditor.state.selection;

    if (!$from.parent.inlineContent || $from.parent.type.spec.code) return;

    currentEditor.chain().focus().insertContent('@').run();
    syncMentionMenu();
  };

  /** Вставляет только актуального участника в тот же spanNode/data-user-id, что и чат. */
  const selectMention = (item: unknown): void => {
    const currentEditor = getEditor();
    const selectedKey = mentionConfig.getKey(item, 0);
    const participant = mentionItems.value.find(
      candidate => candidate.id === selectedKey
    );
    const context = currentEditor
      ? getEditorMentionContext(currentEditor.state)
      : null;

    // Чужой ID и устаревший диапазон не должны перезаписывать новое содержимое.
    if (!currentEditor || !participant || !context || !isEditable()) return;

    closeMentionMenu();
    currentEditor
      .chain()
      .focus()
      .insertContentAt(
        { from: context.from, to: context.to },
        {
          type: 'spanNode',
          attrs: {
            content: mentionConfig.getInsertLabel(participant),
            class: 'link',
            ...mentionConfig.getInsertAttrs(participant)
          }
        }
      )
      .run();
  };

  /** Повторяет управление меню чата: стрелки, Enter для выбора и Escape для закрытия. */
  const handleMentionKeydown = (event: KeyboardEvent): boolean => {
    if (!isMentionMenuVisible.value) return false;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      mentionMenu.selectedIndex =
        (mentionMenu.selectedIndex + delta + mentionItems.value.length) %
        mentionItems.value.length;
    } else if (event.key === 'Enter') {
      selectMention(mentionItems.value[mentionMenu.selectedIndex]);
    } else if (event.key === 'Escape') {
      mentionMenu.dismissedQuery = mentionMenu.context?.query ?? null;
    } else {
      return false;
    }

    event.preventDefault();
    event.stopPropagation();

    return true;
  };

  watch(mentionItems, items => {
    mentionMenu.selectedIndex = Math.min(
      mentionMenu.selectedIndex,
      Math.max(0, items.length - 1)
    );
    positionMentionMenu();
  });

  // Участники могут загрузиться после начала ввода: открываем @ без повторного символа.
  watch(getParticipants, (): void => {
    if (getEditor()?.isFocused) syncMentionMenu();
  });

  return {
    mentionItems,
    mentionConfig,
    handleMentionChange,
    mentionMenu,
    isMentionMenuVisible,
    syncMentionMenu,
    closeMentionMenu,
    positionMentionMenu,
    selectMention,
    insertMentionTrigger,
    handleMentionKeydown
  };
};
