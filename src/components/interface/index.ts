import { OptionsObject } from '@pksep/yui';

export interface IOption<T> {
  key: T;
  value: string;
  used?: boolean;
  disabled?: boolean;
}

export interface IOptionWithHint extends OptionsObject {
  hint: string;
}

export interface ITagOption<T> {
  label: string;
  value: T;
  type: string;
}
