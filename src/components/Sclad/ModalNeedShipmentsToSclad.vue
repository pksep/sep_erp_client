<template>
<div class="right-menu-modal">
	<div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
	<div :class='destroyModalRight'>
		<div :style="hiddens" >

			<div>
				<table>
					<tr>
						<th rowspan="2">№</th>
						<th>Тип</th>
						<th colspan="2">Кол-во</th>
						<th>Потребность</th>
						<th rowspan="2">Итого</th>
					</tr>
					<tr>
						<th>Наименование</th>
						<th>ЗП</th>
						<th>ЗС</th>
						<th>На 1 шт</th>
					</tr>
					<tbody v-for="(cbed, inx) of cbeds" :key="cbed.id">
						<tr>
							<td rowspan="2" class="center">{{ inx + 1 }}</td>
							<td class="center">СБ</td>
							<td rowspan="2" class="center">{{ cbed.shipments_kolvo }}</td>
							<td rowspan="2" class="center">{{ cbed.assemble_kolvo }}</td>
							<td rowspan="2" class="center">{{ getCountForIzd(cbed) }}</td>
							<td rowspan="2" class="center">{{ getAllCount(cbed) }}</td>
						</tr>
						<tr>
							<td>{{ cbed.name }}</td>
						</tr>
					</tbody>
					<tbody v-for="(product, inx) of products" :key="product.id">
						<tr>
							<td rowspan="2" class="center">{{ inx + cbeds.length }}</td>
							<td class="center">СБ</td>
							<td rowspan="2" class="center">{{ product.shipments_kolvo }}</td>
							<td rowspan="2" class="center">{{ product.assemble_kolvo }}</td>
							<td rowspan="2" class="center">{{ getCountForIzd(product) }}</td>
							<td rowspan="2" class="center">{{ getAllCount(product) }}</td>
						</tr>
						<tr>
							<td>{{ product.name }}</td>
						</tr>
					</tbody>
				</table>
			</div>

			<MiniLoader v-if='loader' />
		</div>
	</div>
</div>
</template>
<script>
import { mapActions} from 'vuex';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
	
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
		}
	},
	mixins: [MixModal],
	methods: {
		...mapActions([
			'fetchParentNeedToScladShipments'
		]),
		getCountForIzd(izd) {
			const prefix = this.type == 'detal' ? 'det' : 'cb';

			for (const item of izd.childrens) {
				console.log(item)
				if (item[prefix].id === this.id) {
					console.log(item[prefix]);
					return Number(item.kol);
				}
			}
		},
		getAllCount(cbed) {
			const count = this.getCountForIzd(cbed);
			if (cbed.assemble_kolvo > cbed.shipments_kolvo)
				return cbed.assemble_kolvo * count;
			return cbed.shipments_kolvo * count;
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
		console.log("data: ", data)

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