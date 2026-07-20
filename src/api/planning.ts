import serverApi from '@/utils/api/server-api';
import {
  CalculatePlanningData,
  PlanningOrderAccordionNode
} from '@pksep/zod-shared';

const usePlanning = () => {
  const fetchGetPlanningOrderDocuments = async (
    dto: CalculatePlanningData
  ): Promise<PlanningOrderAccordionNode[]> => {
    const response = await serverApi.post(`/planning/orders`, dto, {
      parsed: true
    });

    return response;
  };

  return { fetchGetPlanningOrderDocuments };
};

export default usePlanning;
