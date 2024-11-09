import {
  moreMinusNum,
  comparisonTimestamp,
  ActionObjectTypes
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
      const list = item.list_cbed_detal ? JSON.parse(item.list_cbed_detal) : [];
      const listTwo = item.list_hidden_cbed_detal
        ? JSON.parse(item.list_hidden_cbed_detal)
        : [];
      const arr = [].concat(list, listTwo);

      for (const obj of arr) {
        if (obj.type == type && obj.obj.id == izd.id)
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
    for (const item in state.shipments_arr) {
      state.shipments_arr[item].kolvoIzd = ReturnCountIzdType(
        state.shipments_arr[item],
        izd.izd,
        izd.type
      );
      if (state.shipments_arr[item].status !== 'Отгружено') {
        state.allKolvo +=
          state.shipments_arr[item].kolvoIzd || state.shipments_arr[item].kol;
      }
    }
  };
  const sortedShipmentsAndWorkings = (
    _,
    scladWodking: any[] = []
  ): null | void => {
    // sorted by date

    let variables;
    for (const ship1 in state.shipments_arr) {
      for (const ship2 in state.shipments_arr) {
        if (
          comparisonTimestamp(
            state.shipments_arr[ship1]?.date_shipments,
            state.shipments_arr[ship2]?.date_shipments,
            '<'
          )
        ) {
          variables = state.shipments_arr[ship1];
          state.shipments_arr[ship1] = state.shipments_arr[ship2];
          state.shipments_arr[ship2] = variables;
        }
      }

      if (!state.shipments_arr[ship1]) continue;
      state.shipments_arr = state.shipments_arr.filter(
        el => el?.status && el.status !== 'Отгружено'
      );
    }

    if (!scladWodking?.length) return null;

    for (const work of scladWodking) {
      if (work?.stock_order?.ban || work.ban) continue;

      state.sclad_arr.push(work);
      state.allKolvoSclad += Number(work.count_shipments);

      const countLeftToDo = moreMinusNum(
        work.count_shipments - work.count_create
      );
      if (countLeftToDo) state.allKolvoLeftToDo += countLeftToDo;
    }
  };
  return { sortedShipmentsAndWorkings, counAllKolvoIzd, ReturnCountIzdType };
};

export default shipmentForIzd;
