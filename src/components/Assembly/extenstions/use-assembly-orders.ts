import { ITableAssemblyShipmentOrderItem } from '@/components/Assembly/interfaces/interfaces';
import shipmentForIzd from '@/extensions/use-shipments-for-Izd';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import {
  ActionEntityTypes,
  dateToFormat,
  IzdType,
  ModelAssemble,
  ModelShipments
} from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

const useAssemblyOrders = () => {
  const cbedStore = useCbedStore();
  const productStore = useProductStore();

  const state = reactive<{
    shipmentOrders: ITableAssemblyShipmentOrderItem[];
    storageOrders: ITableAssemblyShipmentOrderItem[];
    assemble: ModelAssemble;
    shipmentsList: ModelShipments[];
    allKolvoSclad: number;
    allKolvoLeftToDo: number;
  }>({
    shipmentOrders: [],
    storageOrders: [],
    assemble: null,
    shipmentsList: [],
    allKolvoLeftToDo: 0,
    allKolvoSclad: 0
  });

  const { ReturnCountIzdType } = shipmentForIzd(state);

  /**
   * Возвращает отформатированный заказ
   * @param data
   * @returns
   */
  const getShipmentOrder = (
    data: ModelShipments
  ): ITableAssemblyShipmentOrderItem | null => {
    if (!state.assemble) return null;
    return {
      id: data.id,
      companyName: data?.company?.name || '',
      dateShipments: dateToFormat(data.date_shipments),
      dateUrgency: dateToFormat(data.date_by_urgency),
      numberOrder: data.number_order,
      quantity: data.kol
    };
  };

  // /**
  //  * Возвращает отформатированный заказ склада
  //  * @param data
  //  * @returns
  //  */
  // const getStorageOrder = (): void => {};

  const setOrders = async (
    assemble: ModelAssemble,
    shipments: ModelShipments[] = []
  ): Promise<void> => {
    state.assemble = assemble;
    if (assemble.type_izd === IzdType.cbed) {
      const entity = await cbedStore.fetchIncludesCbed({
        includes: ['shipments'],
        id: assemble.cbed.id
      });

      if (entity) shipments = entity.shipments;
    }

    if (assemble.type_izd === IzdType.product) {
      const entity = await productStore.fetchIncludesProduct({
        includes: ['shipments'],
        id: assemble.cbed.id
      });

      if (entity) shipments = entity.shipments;
    }

    if (shipments) {
      for (const shipment of shipments) {
        if (assemble.type_izd === ActionEntityTypes.cbed) {
          shipment.kol = ReturnCountIzdType(
            shipment,
            assemble.cbed,
            ActionEntityTypes.cbed
          );
        }

        state.shipmentsList.push(shipment);
      }
    }

    state.shipmentOrders = state.shipmentsList.map(getShipmentOrder);
  };

  return {
    state,
    setOrders
  };
};

export default useAssemblyOrders;
