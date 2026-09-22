import { IFullUser } from '@/stores/interfaces/users';
import { useUsersStore } from '@/stores/users';
import { isArrayFullUser } from '@/utils/guards/users/is-full-user';
import { handleScroll } from '@/utils/pagination';
import { IPaginationReturnData, ModelUser } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted } from 'vue';
import { ref, watch } from 'vue';

const useUsersTable = (callbacks: { search?: () => Promise<void> } = {}) => {
  const usersStore = useUsersStore();

  const { getUsersPaginate, getUserBan, getUsersCount } =
    storeToRefs(usersStore);
  const currentPage = ref<number>(1);
  const users = ref<IFullUser[]>([]);
  const searchStr = ref<string>('');
  const totalCount = ref<number>(0);
  const state = ref<{
    isScrolling: boolean;
    isArchiveUsers: boolean;
    isLoading: boolean;
    isPaginating: boolean;
    isErrorFetch: boolean;
  }>({
    isScrolling: false,
    isArchiveUsers: false,
    isLoading: false,
    isPaginating: false,
    isErrorFetch: false
  });
  const roleId = ref<number>(null);

  watch(
    () => searchStr.value,
    async newSearchString => {
      searchStr.value = newSearchString;
      currentPage.value = 1;
      usersStore.clearUsersFromPagination();
      await fetchUsersWithSkeleton();
      await callbacks.search?.();
    }
  );

  watch(
    () => roleId.value,
    async () => {
      searchStr.value = '';
      currentPage.value = 1;
      usersStore.clearUsersFromPagination();
      await fetchUsersWithSkeleton();
      await callbacks.search?.();
    }
  );

  /**
   * Загружает текущую страницу сотрудников с активными фильтрами.
   */
  const fetchUsersWithPagination =
    async (): Promise<IPaginationReturnData<ModelUser> | null> => {
      // Скрываем предыдущую ошибку перед каждой новой попыткой загрузки.
      state.value.isErrorFetch = false;

      try {
        // Запрашиваем страницу сотрудников с текущими фильтрами.
        const res = await usersStore.getAllUsersPagination({
          light: false,
          searchSring: searchStr.value,
          ban: state.value.isArchiveUsers,
          page: currentPage.value,
          ids: [],
          roleId: roleId.value
        });

        totalCount.value = res.count;

        if (res.rows.length === 0) {
          // Успешный пустой ответ должен очистить таблицу, а не оставить старые строки.
          users.value = [];
        } else if (isArrayFullUser(getUsersPaginate.value)) {
          // Заменяем отображаемый список только после успешного ответа с валидными строками.
          users.value = getUsersPaginate.value;
        }
        return res;
      } catch {
        // Показываем ошибку таблицы, сохраняя ранее загруженных сотрудников.
        state.value.isErrorFetch = true;
        return null;
      }
    };

  /**
   * Загружает первую страницу сотрудников с полным skeleton.
   */
  const fetchUsersWithSkeleton = async (): Promise<void> => {
    // Полный skeleton показываем только на время загрузки первой страницы.
    state.value.isLoading = true;

    try {
      // Выполняем существующую загрузку сотрудников.
      await fetchUsersWithPagination();
    } finally {
      // Снимаем skeleton независимо от результата запроса.
      state.value.isLoading = false;
    }
  };

  /**
   * Загружает следующую страницу сотрудников без управления skeleton.
   */
  const paginationFetch = async (): Promise<void> => {
    currentPage.value++;
    const result = await fetchUsersWithPagination();

    // Возвращаем страницу назад, если пагинация завершилась ошибкой.
    if (!result) currentPage.value = Math.max(1, currentPage.value - 1);
  };

  /**
   * Загружает следующую страницу сотрудников и показывает skeleton пагинации.
   */
  const paginationWithSkeleton = async (): Promise<void> => {
    // При полной загрузке нижний skeleton не нужен.
    state.value.isPaginating = !state.value.isLoading;

    try {
      // Добавляем следующую страницу к текущему списку.
      await paginationFetch();
    } finally {
      // Снимаем skeleton пагинации после завершения запроса.
      state.value.isPaginating = false;
    }
  };

  /**
   * Обрабатывает scroll таблицы сотрудников и запускает догрузку.
   * @param event Событие прокрутки таблицы.
   */
  const callPagination = async (event: Event): Promise<void> => {
    // handleScroll сам проверяет, достигнут ли низ таблицы.
    await handleScroll({
      event,
      fetchFunction: paginationWithSkeleton,
      itemsCount: getUsersCount.value,
      itemsLength: getUsersPaginate.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  onMounted(() => {
    usersStore.clearUsersFromPagination();
  });

  return {
    callPagination,
    fetchUsersWithPagination,
    fetchUsersWithSkeleton,
    users,
    searchStr,
    roleId,
    getUsersCount,
    getUserBan,
    getUsersPaginate,
    state,
    totalCount,
    paginationFetch,
    paginationWithSkeleton
  };
};

export default useUsersTable;
