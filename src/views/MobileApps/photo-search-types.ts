import PATH_TO_SERVER from '@/utils/path';
import type { PhotoObjectType } from './interface/photo-search';

export const photoSearchTypes = {
  material: { title: 'Материал', catalog: 'materials' },
  detal: { title: 'Деталь', catalog: 'detals' },
  cbed: { title: 'Сборка', catalog: 'cbeds' },
  product: { title: 'Изделие', catalog: 'products' }
};

export const weakPhotoMatchThreshold = 55;

/** Сверяет тип карточки из ссылки со справочниками фотопоиска. */
export function isPhotoObjectType(value: unknown): value is PhotoObjectType {
  return typeof value === 'string' && Object.hasOwn(photoSearchTypes, value);
}

/** Открывает сохранённую миниатюру через проверку прав владельца. */
export function photoSearchHistoryImage(id: number): string {
  return `${PATH_TO_SERVER}api/photo-search/history/${id}/photo`;
}
