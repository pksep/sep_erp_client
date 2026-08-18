import { IRole } from '@/stores/interfaces/roles/interface';
import { useRolesStore } from '@/stores/roles';
import { showMessage } from '@/utils';
import { CreateRoleDtoZodType } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { ref } from 'vue';

const useDolznUser = () => {
  const rolesStore = useRolesStore();
  const { allRoles } = storeToRefs(rolesStore);
  const choosedRole = ref<IRole | null>(null);

  const handleChoose = (role: IRole | null): void => {
    choosedRole.value = role;
  };

  const updateRole = async (
    name: string,
    description?: string
  ): Promise<void> => {
    if (!choosedRole.value) {
      showMessage('', 'Выберите роль', 'w');
      return;
    }

    const res = await rolesStore.editRoleById({
      id: choosedRole.value.id,
      description: description || choosedRole.value.description,
      name
    });

    if (res === null) {
      showMessage('', `Ошибка обновления пользователя ${name}`, 'e');
    } else {
      showMessage('', `Пользователь ${name} обновлен`, 's');
      choosedRole.value = allRoles.value.find(role => res.id === role.id);
    }
  };

  const createRole = async (data: CreateRoleDtoZodType): Promise<void> => {
    const res = await rolesStore.createRole(data);

    if (res === null) {
      showMessage('', `Ошибка создания`, 'e');
    } else {
      showMessage('', `Пользователь ${data.name} создан`, 's');
    }
  };

  const fetchRoles = async (): Promise<void> => {
    await rolesStore.fetchRoles();
  };

  /** Архивирует выбранную несистемную роль. */
  const archiveRole = async (): Promise<void> => {
    // Повторная проверка исключает программный вызов без выбранной роли.
    if (!choosedRole.value) {
      showMessage('', 'Выберите роль', 'w');
      return;
    }

    // Интерфейс не должен отправлять запрос архивирования системной роли.
    if (choosedRole.value.is_system) {
      showMessage(
        '',
        'Системную роль «Администратор» нельзя архивировать',
        'w'
      );
      return;
    }

    const res = await rolesStore.archiveRole(choosedRole.value.id);

    if (res) {
      choosedRole.value = null;
      showMessage('', 'Роль перенесена в архив', 's');
    } else {
      showMessage('', 'Не удалось архивировать роль', 'e');
    }
  };

  return {
    choosedRole,
    allRoles,

    handleChoose,
    updateRole,
    createRole,
    fetchRoles,
    archiveRole
  };
};

export default useDolznUser;
