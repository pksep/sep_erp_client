import useCalendar from '@/extensions/use-calendar';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

const useProviderSupplyForm = () => {
  const { date, handleChange: handleCalendar } = useCalendar({
    defaultDate: new Date()
  });

  const state = reactive<{
    description: string;
    documents: ModelDocuments[];
    numberAccount: string;
    sum: number;
    nds: number;
  }>({
    description: '',
    documents: [],
    numberAccount: '',
    sum: 0,
    nds: 0
  });

  return {
    state,
    date,
    handleCalendar
  };
};

export default useProviderSupplyForm;
