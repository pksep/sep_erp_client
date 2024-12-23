import { EditorsEnum } from './enums/enums';
import type { listDetalType } from '@/components/BaseDetal/interfaces/interfaces';
import type { listCbedType } from '@/components/CbEd/interfaces/interfaces';

export interface ICreatorProps {
  title: string;
  is: EditorsEnum;
}

export interface IBaseModalProps {
  openModal?: boolean;
  list?: listDetalType | listCbedType[] | any[];
  isDisabled?: boolean;
  title: string;
}
