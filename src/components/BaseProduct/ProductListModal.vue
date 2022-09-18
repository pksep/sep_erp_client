<template>
  <div class="right-menu-modal">
    <div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
    <div :class='destroyModalRight'>
      <div :style="hiddens" >
        <h3>Принадлежность</h3>
				<div class="block">
					<h3>Изделие</h3>
					<table>
						<tr>
							<th>Артикул</th>
							<th>Наименование</th>
							<th>ЕИ</th>
							<th style='width: 50px;'>Кол-во на изделие</th>
						</tr>
            <tr v-for='product of $props.parametrs.products' :key='product'>
              <td>{{ product.articl }}</td>
              <td>{{ product.name }}</td>
              <td>шт</td>
              <td class='center'>
                {{ parseIzd(product) }}
              </td>
            </tr>
					</table>
          <div v-if='$props.parametrs.cbeds'>
            <h3>Сборочная единица</h3>
            <table>
              <tr>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во на изделие</th>
              </tr>
              <tr v-for='cbed of $props.parametrs.cbeds' :key='cbed'>
                <td>{{ cbed.articl }}</td>
                <td>{{ cbed.name }}</td>
                <td>шт</td>
                <td class='center'>
                  {{  parseIzd(cbed) }}
                </td>
              </tr>
            </table>
          </div>
				</div>
      </div>
    </div>
  </div>
</template>
<script>
import MixModal from '@/mixins/mixmodal';

export default {
  props: ['parametrs'],
  data() {
  },
  mixins: [MixModal],
  methods: {
    parseIzd(cb) {
      let izdelie;

      if (this.$props.parametrs.type == 'cb' && cb.listCbed) 
        izdelie = JSON.parse(cb.listCbed)
      else if (this.$props.parametrs.type == 'det' && cb.listDetal) 
        izdelie = JSON.parse(cb.listDetal)
      else return 0;

      for (const izd of izdelie) {
        if (this.$props.parametrs.type == 'cb') {
          if (izd.cb.id == this.$props.parametrs.id) return izd.kol;
        }
        if (this.$props.parametrs.type == 'det') {
          if (izd.det.id == this.$props.parametrs.id) return izd.kol;
        }
      }
    }
  },
}
</script>

<style scoped>
textarea {
  height: 130px;
}
table{
  width: 100%;
}
</style>