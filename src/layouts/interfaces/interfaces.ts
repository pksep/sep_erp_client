import { EditorsEnum } from './enums/enums';
import type { listDetalType } from '@/components/BaseDetal/interfaces/interfaces';

export interface ICreatorProps {
  title: string;
  is: EditorsEnum;
}

export interface IBaseModalProps {
  openModal?: boolean;
  list?: listDetalType;
  isDisabled?: boolean;
  title: string;
}
