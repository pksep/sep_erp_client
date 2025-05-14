export interface IDeficitIzdTableProps {}

export interface IDeficitIzdTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
}
