import { ShComplitSchema } from '@sep-erp-server/zod-shared';

export interface IOrderComplitTableProps {
  shComplits: (typeof ShComplitSchema)[];
}
