<template>
  <div>

		<div class="scroll-table table_material">
			<table style="width: 200px;">
				<tr>
					<th>Категория</th>
				</tr>
				<tr class='td-row' @click='e => getCategory(e.target.parentElement, "all")'>
					<td>Все</td>
				</tr>
				<tr class='td-row' @click='e => getCategory(e.target.parentElement, "material")'>
					<td>Материалы </td>
				</tr>
				<tr class='td-row' @click='e => getCategory(e.target.parentElement, "instrument")'>
					<td>Инструмент</td>
				</tr>
				<tr class='td-row' @click='e => getCategory(e.target.parentElement, "equipment")'>
					<td>Обдование</td>
				</tr>
				<tr class='td-row' @click='e => getCategory(e.target.parentElement, "tech")'>
					<td>Техника и Инвенарь</td>
				</tr>
			</table>

			<table style="width: 150px;">
				<tr>
					<th>Тип</th>
				</tr>
				<tr 
					class='td-row' 
					v-for='typ of alltypeM' 
					:key='typ'
					@click='e => clickToSort(e.target, typ, "type", "material")'> 
					<td>{{ typ.name }}</td>
				</tr>
				<tr 
					class='td-row' 
					v-for='typ of allEquipmentType' 
					:key='typ'
					@click='e => clickToSort(e.target, typ, "type", "equipment")'> 
					<td>{{ typ.name }}</td>
				</tr>
				<tr 
					class='td-row' 
					v-for='typ of allTInstrument' 
					:key='typ'
					@click='e => clickToSort(e.target, typ, "type", "instrument")'> 
					<td>{{ typ.name }}</td>
				</tr>
				<tr 
					class='td-row' 
					v-for='typ of getTInventary' 
					:key='typ'
					@click='e => clickToSort(e.target, typ, "type", "tech")'> 
					<td>{{ typ.name }}</td>
				</tr>
			</table>

			<table style="width: 150px;">
				<tr>
					<th>Подтип</th>
				</tr>
				<tr 
					class='td-row' 
					v-for='p_type of allPodTypeM' 
					:key='p_type'
					@click='e => clickToSort(e.target, p_type, "podM", "material")'>
					<td>{{ p_type.name }}</td>
				</tr>
				<tr 
					class='td-row' 
					v-for='p_type of allEquipmentPType' 
					:key='p_type'
					@click='e => clickToSort(e.target, p_type, "podT", "equipment")'>
					<td>{{ p_type.name }}</td>
				</tr>
				<tr 
					class='td-row' 
					v-for='p_type of allPTInstrument' 
					:key='p_type'
					@click='e => clickToSort(e.target, p_type, "podT", "instrument")'>
					<td>{{ p_type.name }}</td>
				</tr>
				<tr 
					class='td-row' 
					v-for='p_type of getPTInventary' 
					:key='p_type'
					@click='e => clickToSort(e.target, p_type, "podT", "tech")'>
					<td>{{ p_type.name }}</td>
				</tr>
			</table>

			<table>
				<tr>
					<th>Наименование</th>
				</tr>
				<tr v-for='material of getOnePodMaterial' :key='material'>
					<td 
						@click='e => setProd(material, e.target, "mat")'
						class='td-row'> {{ material.name }}</td>
				</tr>
				<tr v-for='instrument of allPPTInstrument' :key='instrument'>
					<td 
						@click='e => setProd(instrument, e.target, "tools")'
						class='td-row'> {{ instrument.name }}</td>
				</tr>
				<tr v-for='equipment of allEquipment' :key='equipment'>
					<td 
						@click='e => setProd(equipment, e.target, "eq")'
						class='td-row'> {{ equipment.name }}</td>
				</tr>
				<tr v-for='inventary of getInventary' :key='inventary'>
					<td 
						@click='e => setProd(inventary, e.target, "inventary")'
						class='td-row'> {{ inventary.name }}</td>
				</tr>
			</table>
		</div>

    <Loader v-if='loader' />
  </div>
</template>
<script scoped>
import { eSelectSpan } from '@/js/methods';
import { returnTypePosition } from '@/js/methods';
import { mapActions, mapGetters, mapMutations } from 'vuex';

export default {
  props: ['parametrs'],
  data() {
    return {
			span_category: null,
      span_type: null,
			span_ptype: null,
      span_name: null,

      loader: false
    }
  },
  computed: mapGetters([
    'alltypeM', 
		'allPodTypeM', 
		'getOnePodMaterial', 
		'allTInstrument',
		'allPTInstrument',
		'allPPTInstrument',
		'allEquipmentType',
		'allEquipmentPType',
		'allEquipment',
		'getTInventary',
		'getPTInventary',
		'getInventary'
  ]),
  methods: {
    ...mapActions([
      'getAllTypeMaterial',
      'getAllPodTypeMaterial',
      'fetchPPMNoLight',
			'getAllNameInstrument',
			'fetchAllEquipment',
			'fetchAllNameInventary',
			'getAllEquipmentPType',
			'fetchAllEquipmentType',
			'getOneEquipmentPType',
			'fetchAllInstruments',
			'getPTInstrumentList',
			'getAllPTInstances',
			'fetchAllInventary',
			'fetchAllPInventary'
    ]),
		...mapMutations([
      'filterByNameMaterial',
      'clearCascheMaterial',
			'clearCascheInstrument',
			'clearCascheEquipment',
			'clearCascheInventary',
			'filterAllPTEquipment',
			'filterAllpInstrument',
			'filterNameInventaryByPT'
    ]),
		clickToSort(span, obj, type_click, type_object) {
			if (type_click == 'type')
				this.span_type = eSelectSpan(this.span_type, span);
			else
				this.span_ptype = eSelectSpan(this.span_ptype, span);

			switch (type_object) {
				case "material":
					this.filterByNameMaterial(obj);
				break;
				case "equipment":
					if (type_click == 'type')
						this.filterAllPTEquipment(obj);
					if (type_click == 'podT') 
						this.getOneEquipmentPType(obj.id);
					break;
				case "instrument":
					if (type_click == 'type') 
						this.filterAllpInstrument(obj);
					if (type_click == 'podT') 
						this.getAllPTInstances(obj.id);
					break;
				case "tech":
					if (type_click == 'type') 
						this.filterNameInventaryByPT(obj.inventary);
					if (type_click == 'podT') 
						this.filterNameInventaryByPT(obj.inventary);
					break;
			}
		},

    returnTypePosition(type) {
      return returnTypePosition(type)[0];
    },
    setProd(obj, span, type) {
			this.span_name = eSelectSpan(this.span_name, span);

      this.$emit('unmount', { obj, type })
    },
		async getCategory(e = null, type = 'all') {
			this.clearAllState();
			this.span_category = eSelectSpan(this.span_category, e);

			this.loader = true;
			switch (type) {
				case 'instrument':
					await this.getAllNameInstrument();
					await this.fetchAllInstruments();
					await this.getPTInstrumentList();
					break;
				case 'equipment':
					await this.fetchAllEquipment();
					await this.getAllEquipmentPType();
					await this.fetchAllEquipmentType();
					break;
				case 'tech':
					await this.fetchAllInventary();
					await this.fetchAllPInventary();
					await this.fetchAllNameInventary();
					break;
				default:  // all
					await this.getAllTypeMaterial();
					await this.getAllPodTypeMaterial();
					await this.fetchPPMNoLight();
			}

			this.loader = false;
		},
		clearAllState() {
			this.clearCascheMaterial();
			this.clearCascheInstrument();
			this.clearCascheEquipment();
			this.clearCascheInventary();
		},
  },
  async mounted() {
		this.getCategory();
  },
}
</script>

<style scoped>
.table_material {
  display: flex;
  height: 500px;
  width: 95%;
}
.checkbox_parent {
  height: 15px;
}
table {
  height: fit-content;
}
</style>