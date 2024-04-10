import { comparison } from '@/js/';
import { moreMinusNum } from '@/js/methods';

export default {
  data() {
    return {
      sclad_arr: [],
      shipments_arr: [],

      allKolvo: 0,
      allKolvoSclad: 0,
      allKolvoLeftToDo: 0
    };
  },
  methods: {
    returnCountIzd(item, izd, type) {
      if (type == 'prod') return item.kol || 0;
      if (type == 'material') return item.shipments_material || 0;

      try {
        let count = 0;
        const list = item.list_cbed_detal
          ? JSON.parse(item.list_cbed_detal)
          : [];
        const listTwo = item.list_hidden_cbed_detal
          ? JSON.parse(item.list_hidden_cbed_detal)
          : [];
        const arr = [].concat(list, listTwo);
        for (const obj of arr) {
          if (obj.type == type && obj.obj.id == izd.id)
            count += Number(obj.kol);
        }
        return count;
      } catch (err) {
        console.error(err);
      }
    },
    /**
     * Подсчитываем все количество по заказам
     * и количество для каждого заказа индивидуально
     * @param {*} izd
     */
    counAllKolvoIzd(izd) {
      for (const item in this.shipments_arr) {
        this.shipments_arr[item].kolvoIzd = this.returnCountIzd(
          this.shipments_arr[item],
          izd.izd,
          izd.type
        );
        if (this.shipments_arr[item].status !== 'Отгружено') {
          this.allKolvo += this.shipments_arr[item].kolvoIzd;
        }
      }
    },
    sortedShipmentsAndWorkings(_, scladWodking = []) {
      // sorted by date
      let variables;
      for (const ship1 in this.shipments_arr) {
        for (const ship2 in this.shipments_arr) {
          if (
            comparison(
              this.shipments_arr[ship1]?.date_shipments,
              this.shipments_arr[ship2]?.date_shipments,
              '<'
            )
          ) {
            variables = this.shipments_arr[ship1];
            this.shipments_arr[ship1] = this.shipments_arr[ship2];
            this.shipments_arr[ship2] = variables;
          }
        }

        if (!this.shipments_arr[ship1]) continue;
        this.shipments_arr = this.shipments_arr.filter(
          el => el?.status && el.status !== 'Отгружено'
        );
      }

      if (!scladWodking?.length) return null;

      for (const work of scladWodking) {
        if (work?.working?.ban || work.ban) continue;

        this.sclad_arr.push(work);
        this.allKolvoSclad += Number(work.count_shipments);

        const countLeftToDo = moreMinusNum(
          work.count_shipments - work.count_create
        );
        if (countLeftToDo) this.allKolvoLeftToDo += countLeftToDo;
      }
    }
  }
};
