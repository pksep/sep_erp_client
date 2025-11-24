import serverApi from '@/utils/api/server-api';

const useDetal = () => {
  /**
   * Возвращает родительские ПЗ по id детали
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (id: number) => {
    const res = await serverApi.get(`/detal/relatives/production/task/${id}`, {
      parsed: true
    });
    return res;
  };

  return { fetchGetRelativesProductionTask };
};

export default useDetal;
