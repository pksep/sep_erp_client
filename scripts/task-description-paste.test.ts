import { afterEach, describe, expect, it } from 'bun:test';
import { JSDOM } from 'jsdom';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { PasteGuard } from '../src/components/TiptapEditor/PasteGuard';
import { TASK_DESCRIPTION_MAX_LENGTH } from '../src/views/TaskBoard/utils/task-description';

const { window } = new JSDOM('<!doctype html><html><body></body></html>');

for (const key of [
  'window',
  'document',
  'navigator',
  'HTMLElement',
  'Node',
  'MutationObserver'
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: key === 'window' ? window : Reflect.get(window, key)
  });
}

Object.defineProperty(globalThis, 'getComputedStyle', {
  configurable: true,
  value: window.getComputedStyle.bind(window)
});

const editors: Editor[] = [];
const messages: string[] = [];

/** Создаёт настоящий редактор с той же схемой фото и защитой вставки, что в задаче. */
function createEditor(
  content = '<p>Сохранённый текст</p>',
  maxLength = TASK_DESCRIPTION_MAX_LENGTH
): Editor {
  const editor = new Editor({
    element: document.body.appendChild(document.createElement('div')),
    content,
    extensions: [
      StarterKit,
      Image.configure({ allowBase64: true }),
      PasteGuard.configure({
        maxLength,
        onRejected: (message: string): void => {
          messages.push(message);
        }
      })
    ]
  });
  editors.push(editor);
  editor.commands.setTextSelection(editor.state.selection.from);

  return editor;
}

/** Проходит через настоящий разбор HTML буфера и ProseMirror handlePaste. */
function paste(editor: Editor, html: string): void {
  editor.view.pasteHTML(html, new window.Event('paste') as ClipboardEvent);
}

afterEach(() => {
  editors.splice(0).forEach(editor => editor.destroy());
  messages.length = 0;
  document.body.innerHTML = '';
});

describe('task description paste', () => {
  for (const src of [
    'data:image/png;base64,' + 'a'.repeat(210000),
    'blob:https://docs.google.com/photo',
    'file:///photo.png'
  ]) {
    it(`rejects ${src.slice(0, 25)} without changing selection, text or undo history`, () => {
      const editor = createEditor();
      editor.commands.selectAll();
      const previous = editor.getHTML();
      const selection = editor.state.selection;
      paste(editor, `<p>Текст из документа</p><img src="${src}">`);
      expect(editor.getHTML()).toBe(previous);
      expect(editor.state.selection.eq(selection)).toBe(true);
      expect(editor.can().undo()).toBe(false);
      expect(messages).toHaveLength(1);
      expect(messages[0]).toContain('Прикрепить файл');
    });
  }

  it('preserves normal formatting and permanent photos', () => {
    const editor = createEditor();
    editor.commands.selectAll();
    paste(
      editor,
      '<p><strong>Текст</strong></p><img src="https://files.example/photo.png">'
    );
    expect(editor.getHTML()).toContain('<strong>Текст</strong>');
    expect(editor.getHTML()).toContain('https://files.example/photo.png');
    expect(messages).toEqual([]);
  });

  it('rejects an oversized final document and keeps the previous content', () => {
    const editor = createEditor('<p>' + 'a'.repeat(100) + '</p>', 150);
    const previous = editor.getHTML();
    paste(editor, '<p>' + 'b'.repeat(60) + '</p>');
    expect(editor.getHTML()).toBe(previous);
    expect(messages[0]).toContain('меньший фрагмент');
  });

  it('counts replacement and Unicode like the server, not raw clipboard markup', () => {
    const editor = createEditor('<p>' + 'a'.repeat(100) + '</p>', 20);
    editor.commands.selectAll();
    paste(
      editor,
      `<p style="${'color:red;'.repeat(200)}">${'😀'.repeat(13)}</p>`
    );
    expect(Array.from(editor.getHTML())).toHaveLength(20);
    expect(messages).toEqual([]);
  });

  it('allows exactly the server limit and rejects one more character', () => {
    const editor = createEditor('<p></p>');
    paste(editor, '<p>' + 'x'.repeat(TASK_DESCRIPTION_MAX_LENGTH - 7) + '</p>');
    expect(editor.getHTML()).toHaveLength(TASK_DESCRIPTION_MAX_LENGTH);
    expect(messages).toEqual([]);
    paste(editor, 'x');
    expect(editor.getHTML()).toHaveLength(TASK_DESCRIPTION_MAX_LENGTH);
    expect(messages).toHaveLength(1);
  });

  it('keeps existing embedded photos readable when loading old content', () => {
    const editor = createEditor('<img src="data:image/png;base64,AA==">');
    expect(editor.getHTML()).toContain('data:image/png;base64,AA==');
    expect(messages).toEqual([]);
  });

  it('does not intercept editors which did not opt into the guard', () => {
    const editor = createEditor('<p></p>', 0);
    paste(editor, '<img src="data:image/png;base64,AA==">');
    expect(editor.getHTML()).toContain('data:image/png;base64,AA==');
    expect(messages).toEqual([]);
  });
});
