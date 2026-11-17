import { afterEach, describe, expect, it } from 'bun:test';
import { JSDOM } from 'jsdom';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import TaskImage from '../src/components/TiptapEditor/TaskImage';
import {
  getEmbeddedImageSources,
  uploadEmbeddedTaskImages
} from '../src/components/TiptapEditor/utils/embedded-images';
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
        allowBase64: true,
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

describe('legacy task photo uploads', (): void => {
  const embedded = `data:image/png;base64,${Buffer.alloc(160000, 42).toString('base64')}`;
  const publicUrl = 'https://files.example/task/photo.png';

  it('makes a resized legacy description fit the server limit without changing its image bytes or formatting', async (): Promise<void> => {
    const editor = createEditor(
      `<p><strong>Текст задачи</strong></p><img src="${embedded}" alt="Фото" title="Подпись">`
    );
    expect(editor.getHTML().length).toBeGreaterThan(TASK_DESCRIPTION_MAX_LENGTH);
    editor.commands.setNodeSelection(editor.state.doc.child(0).nodeSize);
    editor.commands.updateAttributes('image', { width: 480, height: 270 });
    const uploads: File[] = [];

    await uploadEmbeddedTaskImages(editor, {
      uploadedSources: new Map(),
      canApply: (): boolean => true,
      uploadFile: async (file: File): Promise<string> => {
        uploads.push(file);

        return publicUrl;
      }
    });

    expect(uploads).toHaveLength(1);
    expect(uploads[0].type).toBe('image/png');
    expect(new Uint8Array(await uploads[0].arrayBuffer())).toEqual(
      new Uint8Array(Buffer.alloc(160000, 42))
    );
    expect(editor.getHTML().length).toBeLessThan(TASK_DESCRIPTION_MAX_LENGTH);
    expect(editor.getHTML()).toContain('<strong>Текст задачи</strong>');
    expect(editor.getHTML()).toContain(publicUrl);
    expect(editor.getHTML()).toContain('alt="Фото"');
    expect(editor.getHTML()).toContain('title="Подпись"');
    expect(editor.getHTML()).toContain('width="480"');
    expect(editor.getHTML()).toContain('height="270"');
  });

  it('keeps newer edits and image dimensions made while an upload is pending', async (): Promise<void> => {
    const editor = createEditor(`<img src="${embedded}" width="320" height="180">`);
    let finishUpload: (url: string) => void = (): void => {};
    let uploadStarted: () => void = (): void => {};
    const started = new Promise<void>(resolve => { uploadStarted = resolve; });
    const upload = uploadEmbeddedTaskImages(editor, {
      uploadedSources: new Map(),
      canApply: (): boolean => true,
      uploadFile: (): Promise<string> => new Promise(resolve => {
        finishUpload = resolve;
        uploadStarted();
      })
    });
    await started;
    editor.commands.updateAttributes('image', { width: 640, height: 360 });
    editor.commands.insertContentAt(editor.state.doc.content.size, '<p>Дополнение</p>');
    finishUpload(publicUrl);
    await upload;

    expect(editor.getHTML()).toContain('width="640"');
    expect(editor.getHTML()).toContain('height="360"');
    expect(editor.getHTML()).toContain('Дополнение');
    expect(editor.getHTML()).toContain(publicUrl);
  });

  it('does not reinsert a photo removed during upload or write to another document', async (): Promise<void> => {
    const editor = createEditor(`<img src="${embedded}">`);
    let current = true;

    await uploadEmbeddedTaskImages(editor, {
      uploadedSources: new Map(),
      canApply: (): boolean => current,
      uploadFile: async (): Promise<string> => {
        editor.commands.setContent('<p>Другая задача</p>', { emitUpdate: false });
        current = false;

        return publicUrl;
      }
    });

    expect(editor.getHTML()).toBe('<p>Другая задача</p>');
  });

  it('uploads repeated images once and reuses the result when an embedded source returns', async (): Promise<void> => {
    const editor = createEditor(`<img src="${embedded}"><img src="${embedded}">`);
    const uploadedSources = new Map<string, string>();
    let calls = 0;
    const options = {
      uploadedSources,
      canApply: (): boolean => true,
      uploadFile: async (): Promise<string> => { calls += 1; return publicUrl; }
    };

    await uploadEmbeddedTaskImages(editor, options);
    editor.commands.setContent(`<img src="${embedded}">`, { emitUpdate: false });
    await uploadEmbeddedTaskImages(editor, options);

    expect(calls).toBe(1);
    expect(getEmbeddedImageSources(editor)).toEqual([]);
    expect(editor.getHTML()).toContain(publicUrl);
  });

  it('keeps resizing undo and redo available after replacing the embedded source', async (): Promise<void> => {
    const editor = createEditor(`<img src="${embedded}">`);
    editor.commands.setNodeSelection(0);
    editor.commands.updateAttributes('image', { width: 480, height: 270 });
    const options = {
      uploadedSources: new Map<string, string>(),
      canApply: (): boolean => true,
      uploadFile: async (): Promise<string> => publicUrl
    };

    await uploadEmbeddedTaskImages(editor, options);
    expect(editor.commands.undo()).toBe(true);
    await uploadEmbeddedTaskImages(editor, options);
    expect(editor.getHTML()).not.toContain('width="480"');
    expect(editor.commands.redo()).toBe(true);
    await uploadEmbeddedTaskImages(editor, options);
    expect(editor.getHTML()).toContain('width="480"');
    expect(editor.getHTML()).toContain(publicUrl);
  });

  it('does not restore a deleted photo when its upload completes', async (): Promise<void> => {
    const editor = createEditor(`<img src="${embedded}">`);

    await uploadEmbeddedTaskImages(editor, {
      uploadedSources: new Map(),
      canApply: (): boolean => true,
      uploadFile: async (): Promise<string> => {
        editor.commands.setContent('<p>Фото удалено</p>', { emitUpdate: false });

        return publicUrl;
      }
    });

    expect(editor.getHTML()).toBe('<p>Фото удалено</p>');
  });

  it('preserves the entire original description when the storage rejects a file', async (): Promise<void> => {
    const editor = createEditor(`<p>Описание</p><img src="${embedded}" width="480" height="270">`);
    const before = editor.getHTML();

    await expect(uploadEmbeddedTaskImages(editor, {
      uploadedSources: new Map(),
      canApply: (): boolean => true,
      uploadFile: async (): Promise<string> => { throw new Error('storage unavailable'); }
    })).rejects.toThrow('storage unavailable');

    expect(editor.getHTML()).toBe(before);
  });

  it('leaves ordinary image URLs and untouched or inactive editors unchanged', async (): Promise<void> => {
    const editor = createEditor();
    let calls = 0;
    const options = {
      uploadedSources: new Map<string, string>(),
      canApply: (): boolean => false,
      uploadFile: async (): Promise<string> => { calls += 1; return publicUrl; }
    };

    await uploadEmbeddedTaskImages(editor, options);
    editor.commands.setContent(`<img src="${embedded}">`, { emitUpdate: false });
    await uploadEmbeddedTaskImages(editor, options);

    expect(calls).toBe(0);
    expect(editor.getHTML()).toContain(embedded);
  });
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
