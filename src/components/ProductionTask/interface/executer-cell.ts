export interface IProductionTaskExecuterCellProps {
  splitLabel?: string;
  splitDisabledReason?: string;
}

export interface IProductionTaskExecuterCellBindings
  extends IProductionTaskExecuterCellProps {
  onSplit: () => void;
}

export interface IProductionTaskExecuterCellEmit {
  (e: 'split'): void;
}
