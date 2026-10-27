import serverApi from '@/utils/api/server-api';
import type { IRolesApi } from '@/api/interface/roles.interface';
import type {
  CheckNameUniqueRoleDtoZodType,
  CreateRoleDtoZodType,
  ModelRole,
  UpdateRoleDtoZodType
} from '@pksep/zod-shared';

/** Возвращает клиент существующих маршрутов справочника ролей. */
const useRolesApi = (): IRolesApi => {
  /** Загружает все активные роли. */
  const fetchRoles = async (): Promise<ModelRole[]> => {
    // Сервер исключает архивные роли и сортирует остальные по ID.
    const response = await serverApi.get('/roles/', { parsed: true });

    return response;
  };

  /** Получает роль по первичному ключу. */
  const getRoleByPk = async (id: number): Promise<ModelRole> => {
    // Используем прежний маршрут с серверным кешем роли.
    const response = await serverApi.get(`/roles/one/${id}`, { parsed: true });

    return response;
  };

  /** Проверяет уникальность имени с учётом серверного кеша. */
  const checkNameExisting = async (
    data: CheckNameUniqueRoleDtoZodType
  ): Promise<number> => {
    // Ноль означает свободное имя, положительное число — ID найденной роли.
    const response = await serverApi.post('/roles/name/unique', data, {
      parsed: true
    });

    return response;
  };

  /** Архивирует роль без физического удаления. */
  const archiveRole = async (id: number): Promise<ModelRole> => {
    // Сервер проверяет системную роль и выставляет ban = true.
    const response = await serverApi.delete(`/roles/${id}`, { parsed: true });

    return response;
  };

  /** Создаёт роль с названием и описанием. */
  const createRole = async (data: CreateRoleDtoZodType): Promise<ModelRole> => {
    // Состав тела сохраняет прежний контракт store и серверного DTO.
    const response = await serverApi.post(
      '/roles/',
      { name: data.name, description: data.description },
      { parsed: true }
    );

    return response;
  };

  /** Обновляет название и описание выбранной роли. */
  const editRoleById = async (
    data: UpdateRoleDtoZodType
  ): Promise<ModelRole> => {
    // Передаём те же id, description и name в действующий POST-маршрут.
    const response = await serverApi.post(
      '/roles/update',
      { id: data.id, description: data.description, name: data.name },
      { parsed: true }
    );

    return response;
  };

  // Store использует только маршруты справочника, разрешения роли живут отдельно.
  return {
    fetchRoles,
    getRoleByPk,
    checkNameExisting,
    archiveRole,
    createRole,
    editRoleById
  };
};

export default useRolesApi;
