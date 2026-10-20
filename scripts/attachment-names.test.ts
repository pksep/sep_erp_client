import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { compile } from '@vue/compiler-dom';
import { parse } from '@vue/compiler-sfc';
import { escapeHtml } from '@vue/shared';
import { renderToString } from '@vue/server-renderer';
import postcss from 'postcss';
import * as Vue from 'vue';
import type { ICommentDocument } from '../src/components/Comments/interfaces/comment-document';

const taskSource = readFileSync(
  new URL(
    '../src/components/TiptapEditor/FileAttachmentView.vue',
    import.meta.url
  ),
  'utf8'
);
const commentsSource = readFileSync(
  new URL('../src/components/Comments/CommentAttachments.vue', import.meta.url),
  'utf8'
);
const pickerStyles = readFileSync(
  new URL(
    '../src/components/Comments/styles/comment-attachment-names.css',
    import.meta.url
  ),
  'utf8'
);

/** Исполняет настоящий шаблон Vue без браузера, рабочей базы или загрузки документов. */
async function renderTemplate(
  source: string,
  context: Record<string, unknown>
): Promise<string> {
  const { descriptor, errors } = parse(source);
  expect(errors).toEqual([]);
  expect(descriptor.template).not.toBeNull();
  const { code } = compile(descriptor.template!.content, { mode: 'function' });
  // Внешние визуальные компоненты заменяются тегами, а выражения шаблона остаются настоящими.
  const render: (
    context: Record<string, unknown>,
    cache: unknown[]
  ) => Vue.VNode = new Function('Vue', code)({
    ...Vue,
    resolveComponent: (name: string): string => name
  });

  return renderToString(
    Vue.createSSRApp({
      render: (): Vue.VNode =>
        render(
          {
            isDownloading: false,
            downloadAttachment: (): void => {},
            ...context
          },
          []
        )
    })
  );
}

/** Создаёт контекст сохранённого комментария, не меняя его метаданные. */
function commentContext(
  documents: ICommentDocument[]
): Record<string, unknown> {
  return {
    props: { dataTestid: 'CommentAttachments' },
    visibleDocuments: documents.filter(document => !document.ban),
    fileDocuments: documents.filter(document => !document.ban),
    mediaDocuments: [],
    mediaSliderItems: [],
    isMediaSliderEnabled: false,
    getDocumentKey: (document: ICommentDocument): string => String(document.id),
    openDocument: (): void => {},
    downloadDocument: (): void => {},
    downloadingFiles: new Set<string>()
  };
}

/** Читает реальные декларации CSS, чтобы регрессия не вернула скрытие имени. */
function declarations(
  source: string,
  selector: string
): Record<string, string> {
  const result: Record<string, string> = {};
  const css = postcss.parse(source);

  css.walkRules(rule => {
    if (rule.selector.replace(/\s+/g, ' ') !== selector) return;

    rule.walkDecls(declaration => {
      result[declaration.prop] = declaration.value;
    });
  });

  return result;
}

const names = [
  'Акт согласования документа с очень длинным наименованием и приложениями.pdf',
  'Very_long_unbroken_document_name_'.repeat(8) + '.docx',
  'Расчёт.редакция.2026.октябрь.финальный.xlsx',
  'Длинное имя без расширения документа',
  'Документ & приложение <версия 2>.pdf',
  '.длинное_скрытое_имя_документа'
];

describe('full attachment names', () => {
  it.each(names)(
    'keeps the entire task document name: %s',
    async (fileName): Promise<void> => {
      const html = await renderTemplate(taskSource, {
        node: {
          attrs: {
            src: 'https://example.invalid/document',
            fileName,
            fileSize: 123
          }
        },
        editor: { isEditable: false },
        formatSize: (): string => '123 B'
      });

      expect(html).toContain(escapeHtml(fileName));
      expect(html).toContain('file-attachment__download');
      expect(html).not.toContain('target="_blank"');
      expect(html).not.toContain('file-attachment__remove');
    }
  );

  it.each(names)(
    'keeps the original comment document name: %s',
    async (originalName): Promise<void> => {
      const document: ICommentDocument = {
        id: 1,
        name: 'stored-object.pdf',
        original_name: originalName,
        path: 'https://example.invalid/document'
      };
      const html = await renderTemplate(
        commentsSource,
        commentContext([document])
      );

      expect(html).toContain(escapeHtml(originalName));
      expect(html).not.toContain('stored-object.pdf');
      expect(html).not.toContain(' ... ');
      expect(document.original_name).toBe(originalName);
    }
  );

  it('uses the full saved name for legacy comments without original_name', async (): Promise<void> => {
    const document: ICommentDocument = {
      id: 2,
      name: names[0],
      path: 'https://example.invalid/legacy'
    };
    const html = await renderTemplate(
      commentsSource,
      commentContext([document])
    );

    expect(html).toContain(escapeHtml(document.name));
  });

  it('does not display banned attachments', async (): Promise<void> => {
    const document: ICommentDocument = {
      id: 3,
      name: names[0],
      path: 'https://example.invalid/hidden',
      ban: true
    };

    expect(
      await renderTemplate(commentsSource, commentContext([document]))
    ).not.toContain(escapeHtml(document.name));
  });

  it('preserves the remove control for editable task documents and the fallback name', async (): Promise<void> => {
    const html = await renderTemplate(taskSource, {
      node: {
        attrs: {
          src: 'https://example.invalid/document',
          fileName: '',
          fileSize: 123
        }
      },
      editor: { isEditable: true },
      deleteNode: (): void => {},
      formatSize: (): string => '123 B'
    });

    expect(html).toContain('Файл');
    expect(html).toContain('file-attachment__remove');
    expect(html).toContain('title="Удалить"');
  });

  it.each([
    {
      label: 'task',
      source: taskSource,
      nameSelector: '.file-attachment__name',
      bodySelector: '.file-attachment__info'
    },
    {
      label: 'comment',
      source: commentsSource,
      nameSelector: '.comment-attachments__file-name',
      bodySelector: '.comment-attachments__file-body'
    }
  ])(
    'wraps the full $label name without clipping',
    ({ source, nameSelector, bodySelector }): void => {
      const styles = parse(source)
        .descriptor.styles.map(style => style.content)
        .join('\n');
      const name = declarations(styles, nameSelector);
      const body = declarations(styles, bodySelector);

      expect(name['white-space']).toBe('normal');
      expect(name['overflow-wrap']).toBe('anywhere');
      expect(name['text-overflow']).toBeUndefined();
      expect(name.overflow).toBeUndefined();
      expect(name['line-clamp']).toBeUndefined();
      expect(name['-webkit-line-clamp']).toBeUndefined();
      expect(body['min-width']).toBe('0');
      expect(body.flex).toBe('1');
    }
  );

  it('wraps both the basename and extension in comment and reply attachment pickers', (): void => {
    const scope = ':is(.comments-container, .comment-reply-editor)';
    const name = declarations(
      pickerStyles,
      `${scope} .attach-modal__attachment-name`
    );
    const base = declarations(
      pickerStyles,
      `${scope} .attach-modal__attachment-name-base`
    );

    expect(name.display).toBe('block');
    expect(name['max-width']).toBe('100%');
    expect(name['white-space']).toBe('normal');
    expect(name['overflow-wrap']).toBe('anywhere');
    expect(base['white-space']).toBe('normal');
    expect(base['overflow-wrap']).toBe('anywhere');
    expect(base.overflow).toBe('visible');
    expect(base['text-overflow']).toBe('clip');
    postcss.parse(pickerStyles).walkRules(rule => {
      // Поправка не должна стать глобальной для всех редакторов библиотеки.
      expect(rule.selector.startsWith(scope)).toBe(true);
    });
  });

  it('loads the same picker fix for comments and standalone replies', (): void => {
    for (const path of ['CommentsPanel.vue', 'CommentItem.vue']) {
      const source = readFileSync(
        new URL(`../src/components/Comments/${path}`, import.meta.url),
        'utf8'
      );

      expect(source).toContain(
        "import './styles/comment-attachment-names.css';"
      );
    }
  });
});
