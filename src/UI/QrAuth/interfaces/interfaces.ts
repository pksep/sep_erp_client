import { IYModal } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

export interface IQrAuthProps extends IDataTestidProp, IYModal {
  value?: string;
}

export interface IQrLoginCodeResponse {
  code: string;
  expires_at: string;
}
