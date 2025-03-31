import { OptionsObject } from 'sep-yui';

export interface IOption<T> {
  key: T;
  value: string;
}

export interface IOptionWithHint extends OptionsObject {
  hint: string;
}
