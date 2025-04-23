import { TDefaultAccess } from '@/stores/interfaces/roles/interface';

export class FetchUpdateAccessesRoleDto {
  id: number;
  accesses: TDefaultAccess;
}
