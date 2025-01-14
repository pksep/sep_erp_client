import {
  moreMinusNum,
  comparisonTimestamp,
  ActionObjectTypes,
  EntityTypes
} from '@sep-erp-server/zod-shared';
import { ReturnCountIzdTypeType } from '@/extensions/interface/interface';

const shipmentForIzd = state => {
  const ReturnCountIzdType = (
    item: any,
    izd: any,
    type: ReturnCountIzdTypeType
  ): number => {
    if (type === ActionObjectTypes.product) return item.kol || 0;
    if (type == ActionObjectTypes.material) return item.shipments_material || 0;

    try {
      let count = 0;
      const list = item.product.listCbed.map(cbed => {
        return {
          ...cbed,
          type: ActionObjectTypes.cbed,
          quantity: cbed.quantity * item.kol
        };
      });

      const listTwo = item.product.listDetal.map(detal => {
        return {
          ...detal,
          type: ActionObjectTypes.detal,
          quantity: detal.quantity * item.kol
        };
      });

      const arr = [].concat(list, listTwo);

      for (const obj of arr) {
        if (obj.type == type && obj.id == izd.id)
          count += Number(obj.kol || obj.quantity);
      }
      return count;
    } catch (err) {
      console.error(err);
    }
  };
  /**
   * Подсчитываем все количество по заказам
   * и количество для каждого заказа индивидуально
   * @param {*} izd
   */
  const counAllKolvoIzd = (izd: any): void => {
    for (const item in state.shipmentsList) {
      state.shipmentsList[item].kolvoIzd = ReturnCountIzdType(
        state.shipmentsList[item],
        izd.izd,
        izd.type
      );
      if (state.shipmentsList[item].status !== 'Отгружено') {
        if (izd.type === EntityTypes.product) {
          state.allKolvo +=
            state.shipmentsList[item].kolvoIzd || state.shipmentsList[item].kol;
        } else {
          state.allKolvo = izd?.izd?.shipments_kolvo || 0;
        }
      }
    }
  };

  const sortedShipmentsAndWorkings = (
    _,
    stockOrders: any[] = []
  ): null | void => {
    // sorted by date

    let variables;
    for (const ship1 in state.shipmentsList) {
      for (const ship2 in state.shipmentsList) {
        if (
          comparisonTimestamp(
            state.shipmentsList[ship1]?.date_by_urgency,
            state.shipmentsList[ship2]?.date_by_urgency,
            '<'
          )
        ) {
          variables = state.shipmentsList[ship1];
          state.shipmentsList[ship1] = state.shipmentsList[ship2];
          state.shipmentsList[ship2] = variables;
        }
      }

      if (!state.shipmentsList[ship1]) continue;
      state.shipmentsList = state.shipmentsList.filter(
        el => el?.status && el.status !== 'Отгружено'
      );
    }

    recalculateScladOrders(stockOrders);
  };

  const recalculateScladOrders = (stockOrders: any[] = []): void => {
    state.allKolvoSclad = 0;
    state.allKolvoLeftToDo = 0;
    state.stockOrders = [];

    for (const stockOrder of stockOrders) {
      if (stockOrder?.stock_order?.ban || stockOrder.ban) continue;

      state.stockOrders.push(stockOrder);
      state.allKolvoSclad += Number(stockOrder.count_shipments);

      const countLeftToDo = moreMinusNum(
        stockOrder.count_shipments - stockOrder.count_create
      );
      if (countLeftToDo) state.allKolvoLeftToDo += countLeftToDo;
    }
  };

  return {
    sortedShipmentsAndWorkings,
    counAllKolvoIzd,
    ReturnCountIzdType,
    recalculateScladOrders
  };
};

export default shipmentForIzd;
