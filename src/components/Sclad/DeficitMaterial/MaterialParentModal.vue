<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Принадлежность материала.</h3>
        <div class="block">
          <p>
            <strong>Поставщики: </strong><span>{{ this.countProviders }}</span>
          </p>
          <p>
            <strong>Инстремент: </strong><span>{{ this.countTools }}</span>
          </p>
          <p>
            <strong>Оборудование: </strong
            ><span>{{ this.countEquipment }}</span>
          </p>
          <p>
            <strong>Сотрудник: </strong><span>{{ this.countUsers }}</span>
          </p>

          <div class="table_block">
            <p><strong>Изделие</strong>: {{ products.length }}</p>
            <table v-if="products.length">
              <tbody>
                <tr>
                  <th colspan="3" rowspan="1">Изделие</th>
                  <th class="tooltip" rowspan="2">
                    Материал
                    <p class="tooltiptext">Кол-во материала на 1 ед.</p>
                  </th>
                </tr>
                <tr>
                  <th>Наименование</th>
                  <th>Дефицит</th>
                  <th class="tooltip">Дефицит по заказам покупателя</th>
                </tr>
              </tbody>
              <tbody v-for="product of products" :key="product">
                <tr>
                  <td :rowspan="product.materialList.length + 2" class="center">
                    {{ product.name }}
                  </td>
                  <td :rowspan="product.materialList.length + 2" class="center">
                    {{
                      -(
                        Number(product.min_remaining) +
                        Number(product.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td :rowspan="product.materialList.length + 2" class="center">
                    {{ -Number(product.shipments_kolvo) }}
                  </td>
                </tr>
                <tr v-for="mat of product.materialList" :key="mat">
                  <td class="center">
                    {{ Math.round(mat.kol) + ' ' + returnEz(mat.ez) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table_block">
            <p><strong>Сборка</strong>: {{ cbeds.length }}</p>
            <table v-if="cbeds.length">
              <tbody>
                <tr>
                  <th colspan="3" rowspan="1">Сборочная единица</th>
                  <th class="tooltip" rowspan="2">Изделие</th>
                  <th class="tooltip" rowspan="2">
                    Материал
                    <p class="tooltiptext">Кол-во материала на 1 ед.</p>
                  </th>
                </tr>
                <tr>
                  <th>Наименование</th>
                  <th>Дефицит</th>
                  <th class="tooltip">Дефицит по заказам покупателя</th>
                </tr>
              </tbody>
              <tbody v-for="cbed of cbeds" :key="cbed">
                <tr>
                  <td :rowspan="cbed.materialList.length + 2" class="center">
                    {{ cbed.name }}
                  </td>
                  <td :rowspan="cbed.materialList.length + 2" class="center">
                    {{
                      -(
                        Number(cbed.min_remaining) +
                        Number(cbed.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td :rowspan="cbed.materialList.length + 2" class="center">
                    {{ -Number(cbed.shipments_kolvo) }}
                  </td>
                  <td
                    :rowspan="cbed.materialList.length + 2"
                    class="center type-issue tooltip"
                  >
                    Изделий: {{ cbed.products.length }}
                    <p class="tooltiptext">
                      <span v-for="(item, inx) of cbed.products" :key="item">
                        {{ inx + 1 }}. {{ item.name }}
                      </span>
                    </p>
                  </td>
                </tr>
                <tr v-for="mat of cbed.materialList" :key="mat">
                  <td class="center">
                    {{ Math.round(mat.kol) + ' ' + returnEz(mat.ez) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table_block">
            <p><strong>Деталь</strong>: {{ detals.length }}</p>
            <table v-if="detals.length">
              <tbody>
                <tr>
                  <th colspan="3" rowspan="1">Деталь</th>
                  <th class="tooltip" rowspan="2">Изделие</th>
                  <th class="tooltip" rowspan="2">
                    Материал
                    <p class="tooltiptext">Кол-во материала на 1 ед.</p>
                  </th>
                </tr>
                <tr>
                  <th>Наименование</th>
                  <th>Дефицит</th>
                  <th class="tooltip">Дефицит по заказам покупателя</th>
                </tr>
              </tbody>
              <tbody v-for="detal of detals" :key="detal">
                <tr>
                  <td :rowspan="detal.materialList.length + 2" class="center">
                    {{ detal.name }}
                  </td>
                  <td :rowspan="detal.materialList.length + 2" class="center">
                    {{
                      -(
                        Number(detal.min_remaining) +
                        Number(detal.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td :rowspan="detal.materialList.length + 2" class="center">
                    {{ -Number(detal.shipments_kolvo) }}
                  </td>
                  <td
                    :rowspan="detal.materialList.length + 2"
                    class="center type-issue tooltip"
                  >
                    Изделий: {{ detal.products.length }}
                    <p class="tooltiptext">
                      <span v-for="(item, inx) of detal.products" :key="item">
                        {{ inx + 1 }}. {{ item.name }}
                      </span>
                    </p>
                  </td>
                </tr>
                <tr v-for="mat of detal.materialList" :key="mat">
                  <td class="center">
                    {{ Math.round(mat.kol) + ' ' + returnEz(mat.ez) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapActions } from 'vuex';
import MixModal from '@/mixins/mixmodal';

export default {
  props: {
    mat_id: {
      type: Number
    }
  },
  data() {
    return {
      parents: [],

      products: [],
      cbeds: [],
      detals: [],

      countProviders: 0,
      countUsers: 0,
      countEquipment: 0,
      countTools: 0
    };
  },
  mixins: [MixModal],
  methods: {
    ...mapActions(['fetchMatRemParent']),
    returnEz(ez) {
      let str = '(шт)';
      if (ez == 1) str = '(шт)';
      if (ez == 2) str = '(л)';
      if (ez == 3) str = '(кг)';
      if (ez == 4) str = '(м)';
      if (ez == 5) str = '(м.куб)';

      return str;
    }
  },
  async mounted() {
    if (!this.mat_id) return this.destroyModalF();

    this.parents = await this.fetchMatRemParent(this.mat_id);
    if (!this.parents) return this.destroyModalF();
    console.log('this.parents: ', this.parents);

    this.products = this.parents.filter(el => el.type == 'prod');
    this.cbeds = this.parents.filter(el => el.type == 'cbed');
    this.detals = this.parents.filter(el => el.type == 'detal');

    console.log('this.product: ', this.products);
    console.log('this.cbeds: ', this.cbeds);
    console.log('this.detals: ', this.detals);

    for (const item of this.parents) {
      if (item.type == 'provider' && item.count)
        this.countProviders == item.count;
    }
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
.block {
  display: flex;
  flex-direction: column;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
textarea {
  height: 130px;
}
.table_block {
  margin-top: 50px;
  display: flex;
  flex-direction: column;
  padding-top: 5px;
  padding-bottom: 5px;
}
.tooltiptext {
  top: 100px;
  left: 100px;
  height: fit-content;
  width: 100px;
  display: flex;
  flex-direction: column;
}
.tooltiptext > span {
  margin-top: 5px;
}
</style>
