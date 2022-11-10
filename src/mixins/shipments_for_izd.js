import { comparison } from '@/js/';

export default {
  data() {
    return {
			sclad_arr: [],
      shipments_arr: [],
			allKolvo: 0,
			allKolvoSclad: 0
    }
  },
  methods: {
		returnCountIzd(item, izd, type) {
      if (type == 'prod') return item.kol || 0;
      if (type == 'material') return item.shipments_material || 0;

      try {
        let count = 0;
        const list = JSON.parse(item.list_cbed_detal);
        const listTwo = JSON.parse(item.list_hidden_cbed_detal);
        const arr = [].concat(list, listTwo);
        for (const obj of arr) {
          if (obj.type == type && obj.obj.id == izd.id) count += Number(obj.kol)  ;
        }
        return count;
      } catch (err) {console.error(err)}
    },
		/**
     * Подсчитываем все количество по заказам
     * и количество для каждого заказа индивидуально
     * @param {*} izd 
     */
    counAllKolvoIzd(izd) {
      for (const item in this.shipments_arr) {
        this.shipments_arr[item].kolvoIzd = this.returnCountIzd(this.shipments_arr[item], izd.izd, izd.type);
        if (this.shipments_arr[item].status !== 'Отгружено') this.allKolvo += this.shipments_arr[item].kolvoIzd;
      }
    },
		sortedShipmentsAndWorkings(izd, scladWodking = []) {
      // sorted by date 
      let variables;
      for (let ship1 in this.shipments_arr) {
        for (let ship2 in this.shipments_arr) {
          if (comparison(this.shipments_arr[ship1]?.date_shipments, 
            this.shipments_arr[ship2]?.date_shipments, '<')) {
              variables = this.shipments_arr[ship1];
              this.shipments_arr[ship1] = this.shipments_arr[ship2];
              this.shipments_arr[ship2] = variables;
            }
        }

        if (!this.shipments_arr[ship1]) continue;
        if (this.shipments_arr[ship1].to_sklad && this.shipments_arr[ship1].number_order.indexOf('C') == -1) {
          const char = this.shipments_arr[ship1].number_order.split('');
          char.unshift('C');
          this.shipments_arr[ship1].number_order = char.join('');
        } 

        this.shipments_arr = this.shipments_arr.filter(el => el?.status && el.status !== 'Отгружено');
      }

      if (!scladWodking?.length) return null;

      for (const item of scladWodking) {
        const types = izd.type == 'detal' ? item.metall : item.assemble;
        for (const work of types) {
          let find = false;
          if (izd.type === 'detal' && work.detal_id == izd.izd?.id) find = true;
          else if (izd.type === 'prod' && work.product_id == izd.izd?.id) find = true;
          else if (izd.type === 'cbed' && work.cbed_id == izd.izd?.id) find = true
          if (find) {
            if (work.status == 'Проведено' || work.status == 'В архиве') continue; 
            item.kolvo_shipments = work.kolvo_shipments;
            this.sclad_arr.push(item);
            this.allKolvoSclad += work.kolvo_shipments;
          }
        }
      }

    }
	}
}