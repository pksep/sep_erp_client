import type { ModelDocuments } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

/** Данные документа, необходимые для отображения карточки изображения. */
export interface IFileImageCardFile
  extends Pick<ModelDocuments, 'id' | 'name' | 'path' | 'size'> {
  ava?: ModelDocuments['ava'];
  ban?: ModelDocuments['ban'];
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
  folder_id?: number | null;
  has_ties?: boolean;
  /** Готовая серверная миниатюра; оригинальный path остаётся для открытия и скачивания. */
  thumbnail_path?: string | null;
}

export interface IFileImageCardProps extends IDataTestidProp {
  file: IFileImageCardFile;
  draggable?: boolean;
}

export type TFileImageCardAction =
  | 'open'
  | 'edit'
  | 'assign'
  | 'accessories'
  | 'move'
  | 'removeFromFolder'
  | 'archive';

export interface IFileImageCardEmit {
  (event: TFileImageCardAction, file: IFileImageCardFile): void;
}
