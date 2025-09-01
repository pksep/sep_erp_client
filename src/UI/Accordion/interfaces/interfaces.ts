import { IDataTestidProp } from '@/utils/types/types';

export interface BadAccordionProps extends IDataTestidProp {
  open?: boolean;
  title: string;
  type?: 'default' | 'white' | 'minor';
}

export interface IAccordionEmit {
  (e: 'unmount-toggle', isOpen: boolean): void;
}
