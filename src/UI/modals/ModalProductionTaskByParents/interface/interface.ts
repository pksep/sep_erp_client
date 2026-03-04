import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { IzdType } from '@pksep/zod-shared';

export interface IModalProductionTaskByParentsProps extends IYModal {
  type: IzdType;
  id: number | null | undefined;
}

export interface IModalProductionTaskByParentsEmit extends IYModalEmit {}
