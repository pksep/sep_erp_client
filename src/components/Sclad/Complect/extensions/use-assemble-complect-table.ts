import {
  ITableComplectItem,
  ITableComplitKit
} from '@/components/Sclad/Complect/interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  compareShipmentWorkingDate,
  dateToFormat,
  IzdType,
  ModelAssemble,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { nextTick, onMounted, onUnmounted, reactive, watch } from 'vue';

const useAssembleComplectTable = (options?: IExtenstionOptions) => {
  const assembleStore = useAssembleStore();
  const usersStore = useUsersStore();

  const { getAssembles, getAssemblesCount } = storeToRefs(assembleStore);
  const { getUsers } = storeToRefs(usersStore);

  const state = reactive<{
    items: ITableComplectItem[];
    isScrolling: boolean;
    page: number;
    searchString: string;
    type: 'all' | 'changed';
    isShowDeactivate: boolean;
    countDisactiveKit: number;
  }>({
    items: [],
    isScrolling: false,
    page: 1,
    searchString: '',
    type: 'all',
    isShowDeactivate: false,
    countDisactiveKit: 0
  });

  watch([() => state.searchString, () => state.isShowDeactivate], async () => {
    clearPagination();
    await nextTick();
    await fetchComplects();
  });

  watch(
    () => state.type,
    () => {
      state.isShowDeactivate = state.type === 'changed';
    }
  );

  const fetchComplects = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      await assembleStore.fetchAssemblePlan({
        type: IzdType.cbed,
        isShowDeactivate: state.isShowDeactivate,
        page: state.page,
        searchString: state.searchString
      });

      state.items = getAssembles.value.map(getTableComplectItem);
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const clearPagination = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      state.page = 1;
      assembleStore.clearAssemble();
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;
    await fetchComplects();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getAssemblesCount.value,
      itemsLength: getAssembles.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const resetTable = (): void => {
    clearPagination();
    state.searchString = '';
  };

  const getTableComplectItem = (
    assemble: ModelAssemble & { precentCreated: string }
  ): ITableComplectItem => {
    let readness = 0;

    if (assemble.collected) {
      const result = (assemble.collected / assemble.kolvo_shipments) * 100;
      readness = Math.ceil(result);
    }

    let kits = null;

    if (assemble.assembly_kits && assemble.assembly_kits.length) {
      kits = assemble.assembly_kits.map<ITableComplitKit>(kit => ({
        count: kit.kolvo_collected,
        id: kit.id,
        dataExecute: new Date(kit?.createdAt).toLocaleDateString('ru-RU'),
        executerId: kit.responsible_id,
        executer: getInitalUser(kit.responsible_id) || '-'
      }));
    }

    return {
      image: assemble?.cbed?.ava_path || '',
      designation: assemble.cbed?.designation,
      name: assemble.cbed?.name,
      discontinued: assemble?.cbed?.discontinued || false,
      ordred: assemble.cbed?.production_ordered,
      dateUrgency: dateToFormat(assemble?.shipment?.date_by_urgency),
      dataShipment: compareShipmentWorkingDate(assemble),
      operations: assemble?.cbed?.techProcesses?.operations?.length || 0,
      status: Number(assemble.precentCreated),
      entityId: assemble.cbed_id,
      readness,
      complited: assemble?.collected,
      remaining: moreMinusNum(
        assemble.kolvo_shipments - assemble.kolvo_create - assemble.collected
      ),
      id: assemble.id,
      deficits: assemble.cbed.deficit,
      kits
    };
  };

  const getInitalUser = (userId: number): string =>
    getUsers.value.find(user => user.id === userId)?.login || '';

  const getDisactiveCount = async (): Promise<void> => {
    state.countDisactiveKit = await assembleStore.fetchСountDisactiveKits(
      IzdType.cbed
    );
  };

  onMounted(async () => {
    await Promise.all([
      getDisactiveCount(),
      usersStore.getAllUsers({ light: true, checkedCache: false })
    ]);
  });

  onUnmounted(() => {
    resetTable();
  });

  return {
    state,
    fetchComplects,
    clearPagination,
    paginationFetch,
    callPagination,
    resetTable
  };
};

export default useAssembleComplectTable;
