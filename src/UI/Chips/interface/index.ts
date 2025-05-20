export interface IChipProps<T> {
  name: string;
  type?: 'radio' | 'checkbox';
  value: T;
}
