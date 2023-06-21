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
					<th>Дата и время создания</th>
					<th>Приход</th>
					<th>Расход</th>
					<th>Остаток</th>
				</tr>
			</tbody>
			<tbody>
				<tr v-for='(hist, inx) of movementObjectsHistory' :key='hist.id'
					class='td-row'>

					<td class='center'>{{ inx+1 }}</td>
					<td class="center">{{ new Date(hist.createdAt).toLocaleString("ru-RU") }}</td>
					<td :class="'center ' + (hist.coming ? 'href' : '')" @click="openComing(hist)">{{ hist.coming || 0 }}</td>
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
		<UpdateComingModal
      :key='key_up_coming'
      v-if='key_up_coming'
      :waybill_id='waybill_id'
    />
		<Loader v-if='loader' />
	</div>
</template>

<script>
import { random } from 'lodash';
import { showMessage } from '../../../js';
import { mapActions, mapGetters } from 'vuex';
import DatePicterRange from '@/components/DatePicterRange';
import BaseProductAllModal from '@/components/BaseProduct/BaseProductAllModal';
import UpdateComingModal from '@/components/Sclad/ComingToSclad/UpComingModal';

export default {
	data() {
		return {
			setObject: null,
			select_type: '',
			showBaseProductKey: null,

			loader: false,

			waybill_id: null,
			key_up_coming: null
		}
	},
	components: {
		UpdateComingModal,
		DatePicterRange,
		BaseProductAllModal
	},
	computed: mapGetters(['movementObjectsHistory']),
	methods: {
		...mapActions(['fetchOneObjectHistory', 'fetchComingByHistory']),

		openBaseProduct() {
			this.showBaseProductKey = random(1, 999);
		},
		openComing(hist) {
			console.log(hist)
			const { waybill_id } = hist;
			if (!waybill_id) return showMessage('', 'Приход не найден', 'w');
			console.log(waybill_id);

			this.waybill_id = waybill_id;
      this.key_up_coming = random(1, 999);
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
#defizd_table {
	width: 700;
}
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