import useUsers from '@/api/users';
import { IOption } from '@/components/interface';
import { useUsersStore } from '@/stores/users';
import { reactive } from 'vue';

const useUsersFilter = () => {
  const { fetchGetUsersByTypeOperation } = useUsers();
  const { getAllUsers } = useUsersStore();
  const state = reactive<{
    users: IOption<string>[];
  }>({
    users: []
  });

  const loadUsersForFilter = async (typeOperationId?: number) => {
    let options: IOption<string>[] = [];
    const res = await getAllUsers({ light: true, checkedCache: true });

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

    state.users = options;
  };

  return {
    state,
    loadUsersForFilter
  };
};

export default useUsersFilter;
