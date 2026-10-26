import type {
  CheckNameUniqueRoleDtoZodType,
  CreateRoleDtoZodType,
  ModelRole,
  UpdateRoleDtoZodType
} from '@pksep/zod-shared';

/** Контракт существующих маршрутов справочника ролей. */
export interface IRolesApi {
  /** Загружает все активные роли. */
  fetchRoles(): Promise<ModelRole[]>;

  /** Загружает роль по идентификатору. */
  getRoleByPk(id: number): Promise<ModelRole>;

  /** Возвращает идентификатор роли с таким именем или ноль. */
  checkNameExisting(data: CheckNameUniqueRoleDtoZodType): Promise<number>;

  /** Архивирует роль и возвращает изменённую модель. */
  archiveRole(id: number): Promise<ModelRole>;

  /** Создаёт роль с прежним составом полей. */
  createRole(data: CreateRoleDtoZodType): Promise<ModelRole>;

  /** Обновляет название и описание роли. */
  editRoleById(data: UpdateRoleDtoZodType): Promise<ModelRole>;
}
