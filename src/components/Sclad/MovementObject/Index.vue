<template>
	<div>
		<h3>Движение Изделий, Сборок, Деталей</h3>
		<div class="block">
			<div v-if="setObject">
				<strong>Артикул:</strong><br>
				<span>{{ setObject?.articl }}</span>
			</div>
			<div v-if="setObject">
				<strong>Напименование: </strong><br>
				<span>{{ setObject?.name }}</span>
			</div>
			<button class="btn" @click='openBaseProduct'>Выбрать</button>
		</div>

		<div class="range_block">
			<DatePicterRange
				@unmount='changeDatePicterRange'
			/>
		</div>

		<table id="defizd_table" v-if="movementObjectsHistory.length">
			<tbody class='fixed_table_85'>
				<tr>
					<th>№</th>
					<th>Приход</th>
					<th>Расход</th>
					<th>Остаток</th>
				</tr>
			</tbody>
			<tbody>
				<tr v-for='(hist, inx) of movementObjectsHistory' :key='hist.id'
					class='td-row'
					@click='setIzdels(product)'>

					<td class='center'>{{ inx+1 }}</td>
					<td class="center">{{ hist.coming || 0 }}</td>
					<td class="center">{{ hist.consumption || 0 }}</td>
					<td class="center">{{ hist.remainder || 0 }}</td>
					
				</tr>
			</tbody>
		</table>
		<h3 v-else>Истории о перемещении не найдено</h3>

		<BaseProductAllModal
			v-if="showBaseProductKey"
			:key="showBaseProductKey"
			:enum="'three'"
			@unmount="selectedObjectModal" />
		<Loader v-if='loader' />
	</div>
</template>

<script>
import { random } from 'lodash';
import DatePicterRange from '@/components/DatePicterRange';
import BaseProductAllModal from '@/components/BaseProduct/BaseProductAllModal';
import { mapActions, mapGetters } from 'vuex';

export default {
	data() {
		return {
			setObject: null,
			select_type: '',
			showBaseProductKey: null,

			loader: false,
		}
	},
	components: { DatePicterRange, BaseProductAllModal },
	computed: mapGetters(['movementObjectsHistory']),
	methods: {
		...mapActions(['fetchOneObjectHistory']),

		openBaseProduct() {
			this.showBaseProductKey = random(1, 999);
			console.log(this.showBaseProductKey)
		},
		async selectedObjectModal(obj) {
			if (obj && obj.obj) this.setObject = obj.obj;

			const { type } = obj;
			this.select_type = type;
			if (type == 'product') this.select_type = 'prod';

			this.loader = true;
			await this.fetchOneObjectHistory({
				type: this.select_type,
				object_id: this.setObject.id
			});
			this.loader = false;
		}
	}
	
}
</script>

<style scoped>
.block {
	display: flex;
	flex-direction: row;
	width: fit-content;
	justify-content: space-between;
	align-items: center;
}

.range_block {
	margin-top: 20px;
	margin-bottom: 20px;;
}

.block>.btn {
	margin: 0px;
}
.block>div {
	margin-right: 50px
}
</style>