import type { ComputedRef, CSSProperties } from 'vue';
import type { IFileImageCardFile } from './file-image-card';

/** Позиция карточки в полной сетке, независимо от числа смонтированных соседей. */
export interface IVirtualFileGridItem {
  /** Переиспользуемый экземпляр карточки; ID документа остаётся в file. */
  slot: number;
  file: IFileImageCardFile;
  index: number;
  style: CSSProperties;
}

/** Окно карточек и высота всей загруженной сетки для прокрутки страницы. */
export interface IVirtualFileGrid {
  items: ComputedRef<IVirtualFileGridItem[]>;
  gridStyle: ComputedRef<CSSProperties>;
  visibleRange: ComputedRef<{ start: number; end: number }>;
  /** Сохраняет позицию окна после добавления файлов в сетку. */
  restoreScrollPosition: (scrollTop: number) => void;
}
