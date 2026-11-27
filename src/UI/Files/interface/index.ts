import { IDataTestidProp } from '@/utils/types/types';

export interface IBaseImageProps extends IDataTestidProp {
  src: string | undefined | null;
  alt?: string | undefined | null;
  scrolledElement?: HTMLElement | undefined | null;
  /** Общий кеш сам управляет временем жизни переданного object URL. */
  revokeObjectUrl?: boolean;
}
