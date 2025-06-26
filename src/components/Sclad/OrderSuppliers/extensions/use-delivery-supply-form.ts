import useCalendar from '@/extensions/use-calendar';
import { ModelCompany, ModelDocuments } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

const useDeliverySupplyForm = () => {
  const { date, handleChange: handleCalendar } = useCalendar({
    defaultDate: new Date()
  });

  const state = reactive<{
    description: string;
    documents: ModelDocuments[];
    numberAccount: string;
    sum: number;
    nds: number;
    provider: ModelCompany | null;
  }>({
    description: '',
    documents: [],
    numberAccount: '',
    sum: 0,
    nds: 20,
    provider: null
  });

  const unmountDescription = (description: string): void => {
    state.description = description;
  };

  const unmountDocuments = (documents: ModelDocuments[]): void => {
    state.documents = documents;
  };

  const unmountChangeProvider = (provider: ModelCompany): void => {
    state.provider = provider;
  };

  /**
   * Обрабатывает очистку поставщика
   */
  const unmountClearProvider = (): void => {
    state.provider = null;
  };

  return {
    state,
    date,
    handleCalendar,
    unmountDescription,
    unmountDocuments,
    unmountClearProvider,
    unmountChangeProvider
  };
};

export default useDeliverySupplyForm;
