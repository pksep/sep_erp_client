<template>
	<div>
		<h3>Задачи на отгрузку</h3>
		<div class="block header_block">
			<DatePicterRange
				@unmount='changeDatePicterRange'
				v-if="key_data_pickter"
				:set_ranges="range"
			/>
			
			<strong style="margin-left: 10px;">Фильтр по статусу: </strong>
			<SortStatus :key='status_sort_key'/>
			<SortBuyer :key="sort_buyer_key" />
		</div>
		<div>
			<Pagination
				:len="count_pagination"
				style="margin-top: 10px;"
				@unmount="unmount_pagination"
			/>
			<div style='width: fit-content;'>
				<TableShipments
					:is_print='is_print'
					:shipmentsArr='getShipments'
					v-if="!loader"
					:key="new_request_for_table"
					@unmount='unmount_table_shipments'
				/>
			</div>
		</div>

		<div class="container__out-btn-control">
			<div class="btn-control out-btn-control wh_80p">
				<button class="btn-small btn-del" @click='() => promtKeys = random(1, 999)'>
					В Архив
				</button>
				<button class="btn-small" @click='printPage'>
					Печать
				</button>
				<button
					class="btn-small"
					@click='clearFiltersF'>
					Сбросить все фильтры
				</button>
				<button class="btn-small" @click='edit'>
					Изменить
				</button>
				<button class="btn-small btn-add" @click='$router.push(`/addorder/false/false/${0}`)'>
					Создать заказ
				</button>
			</div>
		</div>
		<PromptMiniModal
      v-if="promtKeys"
      :text="'Перенести в архив?'"
      :key="promtKeys"
      @unmount="unmount_promt"
    />
		<Loader v-if='loader' />
	</div>
</template> 
<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import DatePicterRange from '@/components/DatePicterRange';
import PromptMiniModal from '@/components/PromptMiniModal';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import SortBuyer from '@/components/IssueShipment/SortBuyer';
import SortStatus from '@/components/IssueShipment/SortStatus';
import TableShipments from '@/components/IssueShipment/TableKomplect';

export default {
	data() {
		return {
			selectShipments: null,
			tr: null,
			sort_buyer_key: 0,
			is_print: false,
			status_sort_key: 0,
			promtKeys: null,
			random: random,

			count_pagination: 0,
			new_request_for_table: 0,
			key_data_pickter: 0,
			range: null,

			loader: false,
		}	
	},
	computed: mapGetters(['getShipments']),
	components: {
		DatePicterRange,
		TableShipments,
		SortStatus,
		PromptMiniModal,
		SortBuyer
	},
	methods: {
		...mapActions(['fetchAllShipmentsPagination', 'fetchDeleteShipments', 'fetchShipmentsStatusCount']),
		...mapMutations(['clearFilters', 'filterShipmentsData']),
		unmount_table_shipments(select_shipemnts) {
			if (!select_shipemnts) return false;
			this.selectShipments = select_shipemnts;
		},
		async clearFiltersF() {
      this.loader = true;
			this.sort_buyer_key = random(1, 999);

      this.clearFilters();
      await this.fetchAllShipmentsPagination(0);
			this.new_request_for_table = random(1, 999);
			this.status_sort_key = random(1, 999);

      this.loader = false;
    }, 
		printPage() {
			this.is_print = true;
			setTimeout(() => this.is_print = false);
		},
		changeDatePicterRange(range) {
      this.filterShipmentsData(range);
			this.key_data_pickter = random(1, 999);
			this.range = range;
    },
		async archive() {
			if (!this.selectShipments) return showMessage('', 'Выберите задачу', 'w');
			this.loader = true;
			await this.fetchDeleteShipments(this.selectShipments.id);
			this.loader = false;
		},
		async unmount_promt(result) {
			this.promtKeys = null;
			this.loader = true;
			if (result) await this.archive();
			this.loader = false;
		},
		edit() {
			if (!this.selectShipments) return showMessage('', 'Выберите задачу', 'w');
			this.$router.push({ path: `/addorder/true/false/${this.selectShipments.id}` });
		},
		async unmount_pagination(el) {
			this.loader = true;
			await this.fetchAllShipmentsPagination(el);
			this.new_request_for_table = random(1, 999);

			this.status_sort_key = random(1, 999);
			this.new_request_for_table = random(1, 999);

			this.range = {
				start: new Date(),
				end: new Date()
			}
			this.key_data_pickter = random(1, 999);

			this.loader = false;
		}
	},
	async mounted() {
		this.loader = true;

		this.count_pagination = await this.fetchShipmentsStatusCount();
		await this.fetchAllShipmentsPagination(0);

		this.status_sort_key = random(1, 999);
		this.new_request_for_table = random(1, 999);
		this.key_data_pickter = random(1, 999);

		this.loader = false;
	}
}
</script>

<style scoped>
.osob {
	display: flex;
	flex-direction: column;
	flex-wrap: wrap;
}
.osob * {
	margin: 0px;
}
</style>