import PATH_TO_SERVER from '@/utils/path';

export const photoSearchTypes = {
  material: { title: 'Материал', catalog: 'materials', route: 'material-edit' },
  detal: { title: 'Деталь', catalog: 'detals', route: 'detal-edit' },
  cbed: { title: 'Сборка', catalog: 'cbeds', route: 'cbed-edit' },
  product: { title: 'Изделие', catalog: 'products', route: 'product-edit' }
};

/** Открывает исходник или миниатюру через защищённый маршрут ERP. */
export function photoSearchHistoryImage(id: number, preview = false): string {
  const url = `${PATH_TO_SERVER}api/photo-search/history/${id}/photo`;

  return preview ? `${url}?preview=true` : url;
}
