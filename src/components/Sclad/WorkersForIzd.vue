<template>
<div class="right-menu-modal">
	<div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
	<div :class='destroyModalRight'>
		<div :style="hiddens" >

			<div class="block">
				<p><span>Артикул: </span><strong>{{ izd?.articl }}</strong></p>
				<p><span>Наименование: </span><strong>{{ izd?.name }}</strong></p>
				<p><span>Всего заказано: </span><strong>{{ shipments_kolvo }}</strong></p>
				<p><span>Всего Сделано: </span><strong>{{ create_kolvo }}</strong></p>
			</div>
			<h3 v-if="type">{{ worker?.type == "metall" ? "Металлообработки" : "Сборки" }}</h3>
			<table>
				<tbody class="fixed_table_85">
					<tr>
						<th>№</th>
						<th>№ Заказа</th>
						<th>Дата Заказа</th>
						<th>Кол-во в задании</th>
						<th>Перенести в архив</th>
					</tr>
				</tbody>
				<tr 
					v-for="(work, inx) of komplect" 
					:key='inx'
					class='td-row'>
					<th class="center">{{ inx + 1 }}</th>
					<td class='center'>{{ work.number_order }}</td>
					<td class="center">{{ work.date_order }}</td>
					<td class='center'>
						<input
							type="number"
							min="1"
							v-model="work.kolvo"
							@change="e => changeKolShipments(e?.target?.value, inx)">
					</td>
					<td class='center_block checkbox_parent' style="border: none; border-bottom: 1px solid #e4e4e4ce">
						<p class="checkbox_block_del" @click='delPos(work)'></p>
					</td>
				</tr>
			</table>

		</div>
	</div>
	<Loader v-if='loader' />
</div>
</template>
<script>
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
import { mapActions, mapMutations} from 'vuex';
	
export default {
	props: {
		metall: [],
		ass: [],
		izd: null
	},
	data() {
		return {
			komplect: [],
			loader: false,
			shipments_kolvo: 0,
			create_kolvo: 0,
			type: '', // ass || metall
			work: null,
		}
	},
	mixins: [MixModal],
	methods: {
		...mapActions([
			'fetchBannedWorkers',
			'fetchMetalloworkingDelete',
			'fetchOneWorking',
			'fetchAssemblyDelete',
			'fetchUpdateAssemble',
			'fetchUpdateMetaloworking'
		]),
		...mapMutations([
			'deleteOneWorkign',
		]),
		async delPos(pos) {
			if (!pos?.id) return false;
			this.loader = true;
			
			let res;
			if (this.type == 'metall')
				res = await this.fetchMetalloworkingDelete(pos.id);
			else res = await this.fetchAssemblyDelete(pos.id);

			this.loader = false;
			if (res) {
				this.komplect = this.komplect.filter(el => el.id !== pos.id);
				return showMessage('', 'Заказ склада перенесен в архив', 's');
			} else showMessage('', 'Произошла ошибка', 'e');

		},
		async changeKolShipments(val, inx) {
			setTimeout(async() => {
				this.loader = true;
				this.komplect[inx].kolvo = val;
				const _id = this.komplect[inx].id;


				console.log(this.komplect[inx])

				const data = {
					kolvo_shipments : val
				}

				let res;
				if (this.type == 'ass') {
					data['cbed_id'] = this.komplect[inx]?.cbed_id;
					data['ass_id'] = _id;
					data['ass_type'] = this.work.type_izd;
					res = await this.fetchUpdateAssemble(data);
				}
				if (this.type == 'metall') {
					data['detal_id'] = this.komplect[inx]?.detal_id;
					data['metal_id'] = _id;
					res = await this.fetchUpdateMetaloworking(data);
				}

				res ? showMessage('', 'Успешно', 's') :
					showMessage('', 'Произошла ошибка при изменении', 'e');

				this.loader = false;
			}, 2000);
		}
	},
	async mounted() {
		this.work = null;
		if (this.ass) this.work = this.ass;
		else {
			this.work = this.metall;
			this.type = 'metall';
		}

		if (this.work.childrens) {
			this.komplect = JSON.parse(JSON.stringify(this.work.childrens));
			this.komplect.push(this.work);
		}

		for (const item of this.komplect) {
			this.shipments_kolvo += item?.kolvo_for_parent ? Number(item.kolvo_for_parent) : item.kolvo_shipments;
			this.create_kolvo += item.kolvo_create;
			item.kolvo = item?.kolvo_for_parent ? Number(item.kolvo_for_parent) : item.kolvo_shipments;
		}

		console.log(this.komplect)
	},
}
</script>

<style scoped>
.out-btn-control {
	width: 96%;
}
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