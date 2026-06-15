export type AliasItem = {
  id: number;
  alias: string;
};

export const isAliasItem = (value: unknown): value is AliasItem =>
  typeof value === 'object' &&
  value !== null &&
  'id' in value &&
  typeof value.id === 'number' &&
  'alias' in value &&
  typeof value.alias === 'string';

export const isAliasItemArray = (value: unknown): value is AliasItem[] =>
  Array.isArray(value) && value.every(isAliasItem);

export const getAliases = <TItem extends { aliases?: unknown }>(
  item: TItem | null | undefined
): AliasItem[] => (item && isAliasItemArray(item.aliases) ? item.aliases : []);
