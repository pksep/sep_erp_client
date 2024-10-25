import { IzdType } from '@sep-erp-server/zod-shared';

export class GetAssemblyWaybillDto {
  readonly assemblyId: number;
  readonly typeIzd: IzdType;
}
