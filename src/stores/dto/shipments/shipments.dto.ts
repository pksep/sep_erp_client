export class ShipmentsListPagination {
  page: number;
  light: boolean;
  searchString?: string;
  modelsInclude: string = '[]';
  attributes: string[];
}
