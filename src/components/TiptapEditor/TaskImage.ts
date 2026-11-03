import Image from '@tiptap/extension-image';
import type { NodeViewRenderer } from '@tiptap/core';

/** Использует штатные маркеры Tiptap, сохраняя размеры в обычных атрибутах img. */
export default Image.extend({
  addNodeView(): NodeViewRenderer | null {
    const createNodeView = this.parent?.();

    if (!createNodeView) return null;

    return props => {
      const nodeView = createNodeView(props);
      const image =
        nodeView.dom instanceof HTMLElement
          ? nodeView.dom.querySelector('img')
          : null;

      if (!image) return nodeView;

      let imageNode = props.node;

      /** Применяет сохранённый размер или компактный просмотр, не увеличивая маленькие фото. */
      const syncSize = (): void => {
        const { width, height } = imageNode.attrs;

        if (width) {
          image.style.width = `${width}px`;
          image.style.height = height ? `${height}px` : '';

          return;
        }

        if (!image.naturalWidth || !image.naturalHeight) {
          return;
        }

        const scale = Math.min(
          1,
          320 / image.naturalWidth,
          240 / image.naturalHeight
        );

        // Только отображение: открытие старой задачи не меняет её описание/историю.
        image.style.width = `${Math.round(image.naturalWidth * scale)}px`;
        image.style.height = `${Math.round(image.naturalHeight * scale)}px`;
      };

      if (image.complete) syncSize();
      image.addEventListener('load', syncSize);

      const update = nodeView.update?.bind(nodeView);

      nodeView.update = (node, decorations, innerDecorations): boolean => {
        const updated = update?.(node, decorations, innerDecorations) ?? false;

        if (updated) {
          // Штатный node view меняет размеры при перетаскивании, но не при undo/redo.
          imageNode = node;
          syncSize();
        }

        return updated;
      };

      const destroy = nodeView.destroy?.bind(nodeView);

      nodeView.destroy = (): void => {
        image.removeEventListener('load', syncSize);
        destroy?.();
      };

      return nodeView;
    };
  }
});
