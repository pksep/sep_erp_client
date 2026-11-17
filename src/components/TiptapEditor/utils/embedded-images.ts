import type { Editor } from '@tiptap/core';
import type { IEmbeddedImageUploadOptions } from '../interface/embedded-images';

/** Декодирует старую фотографию локально, без запроса и перекодирования изображения. */
function getEmbeddedImageFile(source: string, index: number): File {
  const value = source.trim();
  const separator = value.indexOf(',');
  const header = value.slice(0, separator);
  const mimeType = header.slice(5).split(';')[0].toLowerCase();
  const encoded = value.slice(separator + 1);
  const base64 = /;base64(?:;|$)/i.test(header);
  const decoded = base64
    ? atob(decodeURIComponent(encoded))
    : decodeURIComponent(encoded);
  const bytes = base64
    ? Uint8Array.from(decoded, character => character.charCodeAt(0))
    : new TextEncoder().encode(decoded);
  const extension = mimeType.split('/')[1]?.split('+')[0] || 'png';

  return new File([bytes], `image-${index + 1}.${extension}`, {
    type: mimeType
  });
}

/** Находит старые фотографии, бинарное содержимое которых хранится внутри описания. */
export function getEmbeddedImageSources(editor: Editor): string[] {
  const sources = new Set<string>();

  editor.state.doc.descendants(node => {
    if (
      node.type.name === 'image' &&
      /^data:image\//i.test(String(node.attrs.src).trim())
    ) {
      sources.add(String(node.attrs.src));
    }
  });

  return [...sources];
}

/** Сохраняет исходные байты штатной загрузкой и меняет только адреса ещё существующих фото. */
export async function uploadEmbeddedTaskImages(
  editor: Editor,
  options: IEmbeddedImageUploadOptions
): Promise<void> {
  const sources = getEmbeddedImageSources(editor);

  for (const [index, source] of sources.entries()) {
    if (editor.isDestroyed || !options.canApply()) return;

    let publicUrl = options.uploadedSources.get(source);

    if (!publicUrl) {
      const file = getEmbeddedImageFile(source, index);
      publicUrl = await options.uploadFile(file);
      options.uploadedSources.set(source, publicUrl);
    }

    if (editor.isDestroyed || !options.canApply()) return;

    // Во время загрузки пользователь мог поменять размер, текст или удалить фотографию.
    const transaction = editor.state.tr;

    editor.state.doc.descendants((node, position) => {
      if (node.type.name === 'image' && node.attrs.src === source) {
        transaction.setNodeMarkup(position, undefined, {
          ...node.attrs,
          src: publicUrl
        });
      }
    });

    if (transaction.docChanged) {
      // Служебная смена адреса не создаёт отдельный шаг отмены редактирования.
      editor.view.dispatch(transaction.setMeta('addToHistory', false));
    }
  }
}
