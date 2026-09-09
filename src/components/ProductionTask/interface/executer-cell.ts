export interface IProductionTaskExecuterCellProps {
  splitDisabledReason?: string;
}

export interface IProductionTaskExecuterCellEmit {
  (e: 'split'): void;
}
