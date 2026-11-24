import type { ComputedRef, CSSProperties, Ref } from 'vue';
import type { IFileImageCardFile } from './file-image-card';

export interface IFileImageVirtualGridOptions {
  files: Readonly<Ref<IFileImageCardFile[]>>;
  gridElement: Readonly<Ref<HTMLElement | null>>;
}

export interface IFileImageVirtualRow {
  index: number;
  files: IFileImageCardFile[];
  style: CSSProperties;
}

export interface IFileImageVirtualGrid {
  rows: ComputedRef<IFileImageVirtualRow[]>;
  gridStyle: ComputedRef<CSSProperties>;
  holdDragRow: (index: number) => void;
  releaseDragRow: () => void;
  holdFocusRow: (index: number) => void;
  releaseFocusRow: () => Promise<void>;
}
