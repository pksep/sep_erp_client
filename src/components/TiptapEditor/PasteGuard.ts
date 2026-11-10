import { Extension } from '@tiptap/core';
import { DOMSerializer, type Slice } from '@tiptap/pm/model';
import { Plugin } from '@tiptap/pm/state';
import type { IEditorPasteGuardOptions } from './interface/editor-paste-guard';

export const EMBEDDED_IMAGE_PASTE_MESSAGE =
  'Не удалось вставить фотографию из документа. Сохраните её как файл и добавьте через «Прикрепить файл» или перетащите в описание. Содержимое задачи не изменено.';

/** Защищает описание задачи от встроенных фотографий и слишком большой вставки. */
export const PasteGuard = Extension.create<IEditorPasteGuardOptions>({
  name: 'pasteGuard',

  /** По умолчанию расширение не включается другими потребителями редактора. */
  addOptions(): IEditorPasteGuardOptions {
    return { maxLength: 0, onRejected: (): void => {} };
  },

  /** Проверяет результат вставки до изменения документа и истории отмены. */
  addProseMirrorPlugins(): Plugin[] {
    const { maxLength, onRejected } = this.options;
    if (maxLength <= 0) return [];

    return [
      new Plugin({
        props: {
          handlePaste(view, _event, slice): boolean {
            if (hasEmbeddedImage(slice)) {
              onRejected(EMBEDDED_IMAGE_PASTE_MESSAGE);

              return true;
            }

            // Считаем итоговый HTML после очистки форматирования самим редактором.
            const nextDocument = view.state.tr.replaceSelection(slice).doc;
            const container = view.dom.ownerDocument.createElement('div');
            container.appendChild(
              DOMSerializer.fromSchema(view.state.schema).serializeFragment(
                nextDocument.content,
                { document: view.dom.ownerDocument }
              )
            );
            if (Array.from(container.innerHTML).length > maxLength) {
              onRejected(
                'Описание слишком большое. Вставьте меньший фрагмент текста, а фотографии добавьте через «Прикрепить файл».'
              );

              return true;
            }

            return false;
          },
          handleDrop(_view, _event, slice, moved): boolean {
            // Внутреннее перемещение старой фотографии не меняет её содержимое.
            if (moved || !hasEmbeddedImage(slice)) return false;

            onRejected(EMBEDDED_IMAGE_PASTE_MESSAGE);

            return true;
          }
        }
      })
    ];
  }
});

/** Находит фотографии, содержимое или временный адрес которых нельзя сохранить в описании. */
function hasEmbeddedImage(slice: Slice): boolean {
  let found = false;
  slice.content.descendants(node => {
    if (
      node.type.name === 'image' &&
      /^(?:data|blob|file):/i.test(String(node.attrs.src).trim())
    ) {
      found = true;
    }

    return !found;
  });

  return found;
}
