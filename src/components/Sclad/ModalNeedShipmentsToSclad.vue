<template>
<div class="right-menu-modal">
	<div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
	<div :class='destroyModalRight'>
		<div :style="hiddens" >

			<div>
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
					<tbody v-for="(cbed, inx) of cbeds" :key="cbed.id">
						<tr>
							<td class="center">{{ inx + 1 }}</td>
							<td class="center"><strong>СБ</strong></td>
							<td>{{ cbed.name }}</td>
							<td class="center">
								<img src="@/assets/img/link.jpg" @click='showShipments(cbed, "cbed")' class='link_img' atl='Показать' />
							</td>
							<td class="center">{{ cbed.shipments_kolvo }}</td>
							<td class="center">{{ cbed.assemble_kolvo }}</td>
							<td class="center">{{ getCountForIzd(cbed) }}</td>
							<td class="center">{{ getCountForIzd(cbed) * cbed.assemble_kolvo }}</td>
						</tr>
						<tr>
							
						</tr>
					</tbody>
					<tbody v-for="(product, inx) of products" :key="product.id">
						<tr>
							<td class="center">{{ inx + cbeds.length }}</td>
							<td class="center"><strong>Изд.</strong></td>
							<td>{{ product.name }}</td>
							<td class="center">
								<img src="@/assets/img/link.jpg" @click='showShipments(product, "prod")' class='link_img' atl='Показать' />
							</td>
							<td class="center">{{ product.shipments_kolvo }}</td>
							<td class="center">{{ product.assemble_kolvo }}</td>
							<td class="center">{{ getCountForIzd(product) }}</td>
							<td class="center">{{ getCountForIzd(product) * product.assemble_kolvo }}</td>
						</tr>
					</tbody>
				</table>
			</div>

			<MiniLoader v-if='loader' />
			<ShipmentsModal
				v-if='shipments_key'
				:key='shipments_key'
				:izd='izd_for_shipments'
			/>
		</div>
	</div>
</div>
</template>
<script>
import { random } from 'lodash';
import { mapActions} from 'vuex';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
	
export default {
	props: {
		type: String,
		id: Number,
	},
	data() {
		return {
			loader: false,

			products: [],
			cbeds: [],
			izd: null,

			shipments_key: null,
			izd_for_shipments: null,
		}
	},
	components: {
		ShipmentsModal
	},
	mixins: [MixModal],
	methods: {
		...mapActions([
			'fetchParentNeedToScladShipments'
		]),
		getCountForIzd(izd) {
			const prefix = this.type == 'detal' ? 'det' : 'cb';

			for (const item of izd.childrens) {
				if (item[prefix].id === this.id) {
					console.log(item[prefix]);
					return Number(item.kol);
				}
			}
		},
		showShipments(izd, type) {
			this.izd_for_shipments = { izd, type };
      this.shipments_key = random(1, 999);
		}
	},
	async mounted() {
		this.loader = true;

		const data = await this.fetchParentNeedToScladShipments({
			type: this.type, 
			id: this.id
		});
		if (!data) {
			showMessage('', 'Произошла ошибка', 'e');
			return this.destroyModalF();
		}

		this.products = data.products;
		this.cbeds = data.cbeds;
		this.izd = data.izd;

		this.loader = false;
	},
}
</script>

<style scoped>
table{ 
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
</style>