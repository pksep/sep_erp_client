/** В форме могут быть несохранённые изменения. В чат передаётся только ссылка на запись. */
export interface ActiveErpCard {
  type: 'product' | 'cbed' | 'detal' | 'material';
  entityId: number;
}

export interface ActiveErpCardSelection {
  windowId: string;
  card: ActiveErpCard | null;
}
