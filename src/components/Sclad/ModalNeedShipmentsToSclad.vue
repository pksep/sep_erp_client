<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <h3>Принадлежность</h3>

          <p>
            <strong>{{ type === 'detal' ? 'Деталь' : 'Сборка' }}: </strong>
            {{ izd?.name }}
          </p>
          <p>
            <strong>Артикул: </strong>
            {{ izd?.articl }}
          </p>
        </div>

        <div>
          <table>
            <tr>
              <th rowspan="2">№</th>
              <th rowspan="2">Тип</th>
              <th rowspan="2">Обозначение</th>
              <th rowspan="2">Наименование</th>
              <th rowspan="2">Заказы</th>
              <th colspan="2">Кол-во</th>
              <th>Потребность</th>
              <th rowspan="2">Итого по заказам склада</th>
            </tr>
            <tr>
              <th>ЗП</th>
              <th>ЗС</th>
              <th>На 1 шт</th>
            </tr>
            <tbody v-for="(item, inx) of parents" :key="item.id">
              <tr
                class="td-row"
                @dblclick="openModalInformation(item.type, item.id)"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td class="center">
                  <strong>
                    {{ item.type == 'cbed' ? 'СБ' : 'Изд.' }}
                  </strong>
                </td>
                <td>{{ item?.articl }}</td>
                <td>{{ item.name }}</td>
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="showShipments(item, item.type)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <td class="center">{{ item.shipments_kolvo }}</td>
                <td class="center">{{ item.assemble_kolvo }}</td>
                <td class="center">{{ item.needs_for_izd }}</td>
                <td class="center">{{ item.needs_for_izd_sclad }}</td>
              </tr>
              <tr></tr>
            </tbody>
          </table>
        </div>

        <p><strong>Итого: </strong>{{ all_needs_count }}</p>

        <MiniLoader v-if="loader" />
        <ShipmentsModal
          v-if="shipments_key"
          :key="shipments_key"
          :izd="izd_for_shipments"
          :acess="acess"
        />
        <CbedModalInfo
          v-if="modal_info_props_id && cbed_info_key"
          :id="modal_info_props_id"
          :key="cbed_info_key"
        />
        <ProductModalInfo
          v-if="modal_info_props_id && product_info_key"
          :id="modal_info_props_id"
          :key="product_info_key"
        />
      </div>
    </div>
  </div>
</template>
<script>
import { random } from 'lodash';
import { mapActions } from 'vuex';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';

export default {
  props: {
    type: String,
    id: Number,
    acess: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      loader: false,

      parents: [],
      izd: null,

      shipments_key: null,
      izd_for_shipments: null,

      all_needs_count: 0,

      cbed_info_key: null,
      product_info_key: null,

      modal_info_props_id: 0
    };
  },
  components: {
    ShipmentsModal,
    CbedModalInfo,
    ProductModalInfo
  },
  mixins: [MixModal],
  methods: {
    ...mapActions(['fetchNeedsByParents']),
    getCountForIzd(izd) {
      const prefix = this.type == 'detal' ? 'det' : 'cb';

      for (const item of izd.childrens) {
        if (item[prefix].id === this.id) {
          return Number(item.kol);
        }
      }
    },
    showShipments(izd, type) {
      this.izd_for_shipments = { izd, type };
      this.shipments_key = random(1, 999);
    },
    openModalInformation(type, _id) {
      console.log('_id:', _id, type);
      this.modal_info_props_id = _id;

      if (type == 'prod') this.product_info_key = random(1, 999);
      else if (type == 'cbed') this.cbed_info_key = random(1, 999);
    }
  },
  async mounted() {
    this.loader = true;

    const data = await this.fetchNeedsByParents({
      type: this.type,
      id: this.id
    });
    if (!data) {
      showMessage('', 'Произошла ошибка', 'e');
      return this.destroyModalF();
    }

    this.izd = data.izd;

    for (const item of data.products) {
      item.needs_for_izd = this.getCountForIzd(item);
      item.needs_for_izd_sclad = item.needs_for_izd * item.assemble_kolvo;

      item.type = 'prod';
      this.parents.push(item);

      this.all_needs_count += item.needs_for_izd_sclad;
    }

    for (const item of data.cbeds) {
      item.needs_for_izd = this.getCountForIzd(item);
      item.needs_for_izd_sclad = item.needs_for_izd * item.assemble_kolvo;

      item.type = 'cbed';
      this.parents.push(item);

      this.all_needs_count += item.needs_for_izd_sclad;
    }

    this.loader = false;
  }
};
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block * {
  margin: 3px;
}
input[type='number'] {
  width: 100px;
}
.block {
  display: flex;
  flex-direction: column;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
.content-modal-right-menu {
  width: 35%;
}
.left-block-modal {
  width: 65%;
}

@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 35vw !important;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 65vw !important;
  }
}
@keyframes width-replace {
  from {
    width: 65vw !important;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 35vw !important;
  }
  to {
    width: 0vw;
  }
}
</style>
