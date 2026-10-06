import { Node, mergeAttributes } from '@tiptap/core';
import type { Attributes } from '@tiptap/core';
import type { DOMOutputSpec, TagParseRule } from '@tiptap/pm/model';

/** Совместимый с чатом inline-узел: имя и ID переживают сохранение и повторное чтение HTML. */
export const MentionNode = Node.create({
  name: 'spanNode',
  inline: true,
  group: 'inline',
  atom: true,
  selectable: false,

  /** Сохраняет идентификатор отдельно от отображаемой подписи участника. */
  addAttributes(): Attributes {
    return {
      class: { default: 'link' },
      content: {
        default: '',
        parseHTML: (element): string => element.textContent ?? ''
      },
      userId: {
        default: null,
        parseHTML: (element): string | null =>
          element.getAttribute('data-user-id'),
        renderHTML: (attributes): Record<string, string> =>
          typeof attributes.userId === 'string' && attributes.userId
            ? { 'data-user-id': attributes.userId }
            : {}
      }
    };
  },

  /** Читает тот же маркер упоминания, который создаёт ContentEditor чата. */
  parseHTML(): TagParseRule[] {
    return [{ tag: 'span[data-span]' }];
  },

  /** Экранирование подписи выполняет штатный сериализатор, не вставка сырого HTML. */
  renderHTML({ node, HTMLAttributes }): DOMOutputSpec {
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-span': '',
        contenteditable: 'false',
        class: 'link'
      }),
      String(node.attrs.content ?? '')
    ];
  }
});
