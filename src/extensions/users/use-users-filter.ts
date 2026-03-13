import useUsers from '@/api/users';
import { IOption } from '@/components/interface';
import { useUsersStore } from '@/stores/users';
import { ModelUser } from '@pksep/zod-shared';
import { reactive } from 'vue';

const useUsersFilter = () => {
  const { fetchGetUsersByTypeOperation } = useUsers();
  const { getAllUsers } = useUsersStore();
  const state = reactive<{
    options: IOption<string>[];
    optionsByTypeOperationId: Record<number, IOption<string>[]>;
    users: ModelUser[];
  }>({
    options: [],
    optionsByTypeOperationId: {},
    users: []
  });

  const loadUsersForFilter = async (typeOperationId?: number) => {
    let options: IOption<string>[] = [];
    const res = await getAllUsers({ light: true, checkedCache: true });

    state.users = res || [];

    if (res) {
      options = res.map(user => ({
        key: String(user.id),
        value: user.login
      }));
    }

    if (typeOperationId) {
      const usersByOperation =
        await fetchGetUsersByTypeOperation(typeOperationId);

      options.forEach(user => {
        if (usersByOperation.find(u => String(u.id) === user.key)) {
          user.used = true;
        }
      });

      options = options.sort(a => (a.used ? -1 : 1));
    }

    state.optionsByTypeOperationId[typeOperationId] = options;

    state.options = options;
  };

  const resetParams = (): void => {
    state.options = [];
    state.optionsByTypeOperationId = {};
    state.users = [];
  };

  const getUserById = (id: string | number): ModelUser | undefined => {
    id = +id;

    return state.users.find(user => user.id === id);
  };

  return {
    state,
    loadUsersForFilter,
    resetParams,
    getUserById
  };
};

export default useUsersFilter;
