import { afterEach, describe, expect, it } from 'bun:test';
import { JSDOM } from 'jsdom';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import TaskImage from '../src/components/TiptapEditor/TaskImage';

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

// jsdom не рассчитывает геометрию, но события и транзакции обрабатывает настоящий Tiptap.
for (const [property, style] of [
  ['offsetWidth', 'width'],
  ['offsetHeight', 'height']
] as const) {
  Object.defineProperty(window.HTMLElement.prototype, property, {
    configurable: true,
    get(this: HTMLElement): number {
      return Number.parseFloat(this.style[style]) || 0;
    }
  });
}

const editors: Editor[] = [];
const source = '/test-photo.png';

/** Создаёт реальный редактор с теми же параметрами изменения размеров. */
const createEditor = (content = `<img src="${source}" alt="Фото">`): Editor => {
  const element = document.createElement('div');
  document.body.appendChild(element);

  const editor = new Editor({
    element,
    content,
    extensions: [
      StarterKit,
      TaskImage.configure({
        resize: {
          enabled: true,
          directions: ['bottom-right'],
          minWidth: 32,
          minHeight: 32,
          alwaysPreserveAspectRatio: true
        }
      })
    ]
  });
  editors.push(editor);

  return editor;
};

/** Завершает загрузку изображения с заданным исходным размером. */
const loadImage = (
  editor: Editor,
  width = 1600,
  height = 900
): HTMLImageElement => {
  const image = editor.view.dom.querySelector('img');

  if (!image) throw new Error('Image node missing');

  Object.defineProperties(image, {
    naturalWidth: { value: width, configurable: true },
    naturalHeight: { value: height, configurable: true }
  });
  image.dispatchEvent(new window.Event('load'));

  return image;
};

afterEach((): void => {
  editors.splice(0).forEach(editor => editor.destroy());
  document.body.replaceChildren();
});

describe('task description photos', (): void => {
  it.each([
    [1600, 900, 320, 180],
    [900, 1600, 135, 240],
    [80, 60, 80, 60]
  ])(
    'fits %s × %s without changing the saved description',
    (width, height, expectedWidth, expectedHeight): void => {
      const editor = createEditor();
      const before = editor.getHTML();
      let updates = 0;
      editor.on('update', () => {
        updates += 1;
      });

      const image = loadImage(editor, width, height);

      expect(image.style.width).toBe(`${expectedWidth}px`);
      expect(image.style.height).toBe(`${expectedHeight}px`);
      expect(editor.getHTML()).toBe(before);
      expect(updates).toBe(0);
    }
  );

  it('commits one change on release, preserves ratio and restores size after reopening', (): void => {
    const editor = createEditor();
    const image = loadImage(editor);
    const before = editor.getHTML();
    const handle = editor.view.dom.querySelector('[data-resize-handle]');
    let updates = 0;
    editor.on('update', () => {
      updates += 1;
    });

    handle?.dispatchEvent(
      new window.MouseEvent('mousedown', {
        bubbles: true,
        clientX: 320,
        clientY: 180
      })
    );
    document.dispatchEvent(
      new window.MouseEvent('mousemove', { clientX: 480, clientY: 250 })
    );

    expect(image.style.width).toBe('480px');
    expect(image.style.height).toBe('270px');
    expect(editor.getHTML()).toBe(before);
    expect(updates).toBe(0);

    document.dispatchEvent(new window.MouseEvent('mouseup'));

    expect(updates).toBe(1);
    expect(editor.getHTML()).toContain('width="480"');
    expect(editor.getHTML()).toContain('height="270"');
    expect(editor.getHTML()).not.toContain('data-resize');

    const reopened = loadImage(createEditor(editor.getHTML()));

    expect(reopened.style.width).toBe('480px');
    expect(reopened.style.height).toBe('270px');
    expect(reopened.getAttribute('src')).toBe(source);
  });

  it('undo and redo restore the displayed dimensions', (): void => {
    const editor = createEditor();
    loadImage(editor);
    editor
      .chain()
      .setNodeSelection(0)
      .updateAttributes('image', { width: 480, height: 270 })
      .run();

    expect(loadImage(editor).style.width).toBe('480px');
    expect(editor.commands.undo()).toBe(true);
    expect(loadImage(editor).style.width).toBe('320px');
    expect(editor.commands.redo()).toBe(true);
    expect(loadImage(editor).style.width).toBe('480px');
  });

  it('keeps the saved size when loading a read-only description', (): void => {
    const editor = createEditor(
      `<img src="${source}" width="640" height="360">`
    );
    editor.setEditable(false);

    expect(loadImage(editor).style.width).toBe('640px');
    expect(editor.view.dom.querySelector('[data-resize-handle]')).toBeNull();
  });
});
