import { EditorsEnum } from './enums/enums';
import type { listDetalType } from '@/components/BaseDetal/interfaces/interfaces';
import type { listCbedType } from '@/components/CbEd/interfaces/interfaces';
import { ActionsEnum } from '@/layouts/enums/enums';

export interface ICreatorProps {
  title: string;
  is: EditorsEnum;
  state?: any;
  action: ActionsEnum;
}

export interface IBaseModalProps {
  openModal?: boolean;
  list?: listDetalType | listCbedType[] | any[];
  isDisabled?: boolean;
  title: string;
}
