/** Единый тестовый интерфейс трёх каталогов с одинаковыми правилами страниц. */
export interface ICatalogTableHarness {
  load(page: number, search: string, guard?: () => boolean): Promise<unknown>;
  schedule(search: string): void;
  ids(): number[];
  count(): number;
  clear(): void;
}
