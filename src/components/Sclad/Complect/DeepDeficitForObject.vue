<template>
  <div class="right-menu-modal">
    <div :class='destroyModalLeft' @click="destroyModalF()"></div>
    <div :class='destroyModalRight'>
      <div :style="hiddens" id="print_body_deep_deficit">
        
				<div v-if="izdel">
					<h3>
						Полный дефицит на комплектацию
						{{ assembly?.type_izd === 'cbed' ? 'Сборки' : 'Изделия' }}
					</h3>

					<div>
						<table class="fix_height">
							<tr>
								<th class="th_black">Изображение</th>
								<th class='th_black'>Обозначение сборки</th>
								<th class='th_black'>Наименование сборки</th>
								<th class='th_black'>Дата отгрузки</th>
								<th class='th_black'>Необходимое кол-во <br/> (с учетом)</th>
							</tr>
							<tr>
								<td class="td_img">
									<img v-if="ava" :src="ava" alt="Изображение">
									<img v-else src="@/assets/img/not_fount_img.jpg" alt="Изображение отсутствует">
								</td>
								<td class="center" npo-copy npo-copy-content>{{ izdel?.articl }}</td>
								<td class="center" npo-copy npo-copy-content>{{ izdel?.name }}</td>
								<td class="center">
									{{
										returnFirstDate(izdel?.shipments) == '-'
											? returnFirstDate(izdel?.workings)
												: returnFirstDate(izdel?.shipments)
									}}
								</td>
								<td class="center">
									{{ leftToDo() }}
								</td>
							</tr>
						</table>
					</div>

					<h3>Комплектация</h3>

					<table v-if='!loader' style='width: 100%;'>
						<tr class="fixed_table">
							<th class="th_black" colspan="2">Принадлежность</th>
							<th class="th_black" rowspan="2">Артикул</th>
							<th class="th_black" rowspan="2">Наименование</th>
							<th class="th_black" rowspan="2">Ед.</th>
							<!-- <th class="th_black" rowspan="2">Потребность</th> -->
							<th class="th_black" rowspan="2">Общая потребность на склад</th>
							<th class="th_black" colspan="5">На складе</th>
							<th class="th_black" rowspan="2">Статус</th>
						</tr>
						<tr>
							<th>Наименование</th>
							<th>Артикул</th>

							<th>Свободное кол-во</th>
							<th>Кол-во</th>
							<th>Дефицит</th>
							<th>В наборах</th>
							<th>Место</th>
						</tr>
						<tr v-if="izdel.cbs.length">
							<td colspan="12" class="center">
								<h3>Сборки</h3>
							</td>
						</tr>
						<tr
							v-for='item of izdel.cbs'
							:key='item?.id'
							class="td-row"
						>
							<td>{{ item.parent_name }}</td>
							<td>{{ item.parent_articl }}</td>
							<td
								class="hover"
							>{{ item.art }}</td>
							<td
								class="hover"
								@dblclick="setObject(item, 'cbed')"
							>{{ item.name }}</td>
							<td class='center'>ШТ</td>
							<!-- <td class="center">{{ Number(izdel?.assemble_kolvo) * Number(item.kol) }}</td> Потребность -->
							<td class='center'>{{ item.deficit }}</td> <!-- Обзая потребность на склад -->
							<td class='center'>{{ freeQuantity(item) }}</td> <!-- Свободное Кол-во -->
							<td class='center'>{{ item.quantity }}</td> <!-- Кол-во -->
							<td class="center">{{ item.deficit }}</td> <!-- Дефицит -->
							<td class="center">{{ item?.in_kit }}</td> <!-- В наборах -->
							<td class="center">-</td>
							<td
								:class="
									getStatus(item?.metalloworking_kolvo, item?.deficit_by_sclad, item?.detal_kolvo) ?
									'success_operation center' : 'work_operation center'"
								>
								{{ getStatus(item.metalloworking_kolvo, item.deficit_by_sclad, item.detal_kolvo) ? trueStatus() : falseStatus()  }}
							</td> <!-- Статус -->
						</tr>
						<tr v-if="izdel.dets.length">
							<td colspan="12" class="center">
								<h3>Детали</h3>
							</td>
						</tr>
						<tr
							v-for='item of izdel.dets'
							:key='item?.id'
							class="td-row"
						>
							<td>{{ item.parent_name }}</td>
							<td>{{ item.parent_articl }}</td>

							<td>{{ item.art }}</td>
							<td
								class="hover"
								@dblclick="setObject(item, 'detal')"
							>{{ item.name }}</td>
							<td class='center'>ШТ</td>
							<!-- <td class="center">{{ Number(izdel?.assemble_kolvo) * Number(item.kol) }}</td> Потребность -->
							<td class='center'>{{ item.deficit }}</td> <!-- Обзая потребность на склад -->
							<td class='center'>{{ freeQuantity(item) }}</td> <!-- Свободное Кол-во -->
							<td class='center'>{{ item.quantity }}</td> <!-- Кол-во -->
							<td class="center">{{ item.deficit }}</td> <!-- Дефицит -->
							<td class="center">{{ item?.in_kit }}</td> <!-- В наборах -->
							<td class="center">-</td>
							<td
								:class="
									getStatus(item?.assemble_kolvo, item?.deficit_by_sclad, item?.cbed_kolvo) ?
									'success_operation center' : 'work_operation center'"
								>
								{{ getStatus(item.assemble_kolvo, item.deficit_by_sclad, item.cbed_kolvo) ? trueStatus() : falseStatus()  }}
							</td> <!-- Статус -->
						</tr>
						<tr v-if="izdel.pds.length">
							<td colspan="12" class="center">
								<h3>Покупные Детали</h3>
							</td>
						</tr>
						<tr
							v-for='item of izdel.pds'
							:key='item?.id'
							class="td-row"
						>
							<td>{{ item.parent_name }}</td>
							<td>{{ item.parent_articl }}</td>

							<td>{{ item.art }}</td>
							<td
								class="hover"
								@dblclick="setObject(item, 'pd')"
							>{{ item.name }}</td>
							<td class='center'>
								<span v-if="item.ez == 1"> шт</span> 
								<span v-if="item.ez == 2"> л </span>
								<span v-if="item.ez == 3"> кг</span> 
								<span v-if="item.ez == 4"> м </span>
								<span v-if="item.ez == 5"> м.куб</span>
							</td>
							<!--  <td class="center">{{ Number(izdel?.assemble_kolvo) * Number(item.kol) }}</td> Потребность -->
							<td class='center'>{{ item.deficit }}</td> <!-- Обзая потребность на склад -->
							<td class='center'>{{ freeQuantity(item) }}</td> <!-- Свободное Кол-во -->
							<td class='center'>{{ item.quantity }}</td> <!-- Кол-во -->
							<td class="center">{{ item.deficit }}</td> <!-- Дефицит -->
							<td class="center">{{ item?.in_kit }}</td> <!-- В наборах -->
							<td class="center">-</td>
							<td :class="item?.deliveries_kolvo && morePlusNums(item?.quantity - (item?.kolForIzd * Number(izdel?.assemble_kolvo) * Number(item.kol))) > 0 ?
									'success_operation center' : 'work_operation center' ">
								{{
									item?.deliveries_kolvo &&
										morePlusNums(item?.quantity - (item?.kolForIzd * Number(izdel?.assemble_kolvo) * Number(item?.kol))) > 0 
										? trueStatus()
											: falseStatus()
								}}
							</td>
						</tr>
						<tr v-if="izdel.mats.length">
							<td colspan="12" class="center">
								<h3>Материалы</h3>
							</td>
						</tr>
						<tr
							v-for='item of izdel.mats'
							:key='item?.id'
							class="td-row"
						>
							<td>{{ item.parent_name }}</td>
							<td>{{ item.parent_articl }}</td>
							
							<td>{{ item.art }}</td>
							<td
								class="hover"
								@dblclick="setObject(item, 'mat')"
							>{{ item.name }}</td>
							<td class='center'>
								<span v-if="item.ez == 1"> шт</span> 
								<span v-if="item.ez == 2"> л </span>
								<span v-if="item.ez == 3"> кг</span> 
								<span v-if="item.ez == 4"> м </span>
								<span v-if="item.ez == 5"> м.куб</span>
							</td>
							<!-- <td class="center">{{ Number(izdel?.assemble_kolvo) * Number(item.kol) }}</td> Потребность -->
							<td class='center'>{{ item.deficit }}</td> <!-- Обзая потребность на склад -->
							<td class='center'>{{ freeQuantity(item) }}</td> <!-- Свободное Кол-во -->
							<td class='center'>{{ item.quantity }}</td> <!-- Кол-во -->
							<td class="center">{{ item.deficit }}</td> <!-- Дефицит -->
							<td class="center">{{ item?.in_kit }}</td> <!-- В наборах -->
							<td class="center">-</td>
							<td :class="item?.deliveries_kolvo && morePlusNums(item?.quantity - (item?.kolForIzd * Number(izdel?.assemble_kolvo) * Number(item?.kol))) > 0 ?
									'success_operation center' : 'work_operation center' ">
								{{
									item?.deliveries_kolvo &&
										morePlusNums(item?.quantity - (item?.kolForIzd * Number(izdel?.assemble_kolvo) * Number(item?.kol))) > 0 
										? trueStatus()
											: falseStatus()
								}}
							</td>
						</tr>
					</table>
				</div>

				<MiniLoader v-else />

				<div class="container__out-btn-control">
          <div id='btnelement' class="btn-control out-btn-control wh_70p">
            <button class="btn-status" @click='destroyModalF'>Закрыть</button>
            <button class="btn-status btn-black" @click='printInit()'>Вывести на печать</button>
          </div>
        </div>
        
       </div>
    </div>

		<DetalModal
      v-if='parametrs_detal'
      :id='parametrs_detal'
      :key='detalModalKey'
		/>
		<CbedModalInfo
			v-if='parametrs_cbed'
			:id='parametrs_cbed'
			:key='cbedModalKey'
		/>
	</div>
</template>

<script>
import print from 'print-js';
import { random } from 'lodash';
import { mapActions } from 'vuex';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
import { lessPlusNum } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { returnShipmentsDate } from '@/js/operation';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import DetalModal from '@/components/BaseDetal/DetalModal';
import ComplectationCbed from '@/components/Assembly/ComplectationTable';

export default {
  props: {
    assembly: {
			type: Object
		},
		prevIzd: {
			example: {
				id: Number,
				type: String
			}
		}
  },
  data() {
    return {
			izdel: null,
			loader: true,

			parametrs_detal: null,
			detalModalKey: null,
			parametrs_cbed: null,
			cbedModalKey: null,

			material_arr: {
        one: [],
        two: [],
        free: [],
      },
      izd_cbed_arr: [],
      /**
       * this.izd_detal_arr = [{
       *  kol: Number,
       *  obj: {name: String, articl: String, type: String, id: Number, obj: {...}},
       *  type: String,
       *  ava_path: String,
       *  CB: {ava_path: String, articl: String}
       * }]
       */
      izd_detal_arr: [],
      detals: [],
    }
  },
	computed: {
		ava() {
			if (!this.assembly?.cbed?.ava_path) return false;

			const reuslt = PATH_TO_FILE_CDN + this.assembly?.cbed?.ava_path;
			return reuslt;
		}
	},
  mixins: [MixModal],
  components: {
		DetalModal,
		CbedModalInfo,
    ComplectationCbed,
  },
  methods: {
		...mapActions([
			'getOneCbEdById',
			'getOneDetal',
			'fetchGetOnePPM',
			'getAllChildrensListProduct',
			'getAllChildrensListCbed'
		]),
		async pushingComplect() {
			this.izdel.cbs = [];
			this.izdel.dets = [];
			this.izdel.pds = [];
			this.izdel.mats = [];

			// if (this.izdel.listCbed) {
			// 	const cb = JSON.parse(this.izdel.listCbed)
			// 	for(let iz of cb) {
			// 		const cbed = await this.getOneCbEdById(iz.cb.id)
			// 		if(!cbed) continue;
			// 		this.izdel.cbs.push({
			// 			type: 'СБ',
			// 			art: iz.art,
			// 			name: iz.cb.name,
			// 			kol: iz.kol,
			// 			ez: iz.ez,
			// 			quantity: cbed.cbed_kolvo,
			// 			...cbed
			// 		});
			// 	}
			// }
			// if (this.izdel.listDetal) {
			// 	const det = JSON.parse(this.izdel.listDetal);
			// 	for (const iz of det) {
			// 		const detal = await this.getOneDetal(iz.det.id);
			// 		if (!detal) continue;

					// this.izdel.dets.push({
					// 	type: 'Д',
					// 	art: iz.art,
					// 	name: iz.det.name,
					// 	kol: iz.kol,
					// 	ez: iz.ez,
					// 	quantity: detal.detal_kolvo,
					// 	...detal
					// });
			// 	}
			// }

			// if (this.izdel.materialList) {
			// 	const ml = JSON.parse(this.izdel.materialList);

			// 	for (const iz of ml) {
			// 		const mat = await this.fetchGetOnePPM({id: iz.mat.id, light: true});
			// 		if (!mat) continue;

			// 		this.izdel.mats.push({
			// 			type: 'РМ',
			// 			art: iz.art,
			// 			name: iz.mat.name,
			// 			kol: iz.kol,
			// 			ez: iz.ez,
			// 			deficit: mat.quantity - mat.shipments_kolvo,
			// 			...mat
			// 		})
			// 	}
			// }

			const attributes_cbeds = ["id", "name", "articl", "deficit", "cbed_kolvo", "in_kit", "shipments_kolvo", "deficit_by_sclad", "assemble_kolvo"];
			const attributes_detals = ["id", "name", "articl","deficit", "detal_kolvo", "in_kit", "shipments_kolvo", "deficit_by_sclad", "metalloworking_kolvo"];
  		const attributes_materials = ["id", "name", "deficit", "quantity", "in_kit", "shipments_kolvo", "instance_type"];
			const includes_detals = ["materials"];

			const { detals, cbeds, materials } = this.assembly.type_izd === 'prod' ?
				await this.getAllChildrensListProduct({
					product_id: this.izdel.id,
					is_appended_materials: true,
					is_appended_parent_attr: true,
					
					attributes_cbeds: attributes_cbeds,
					attributes_detals: attributes_detals,
					attributes_materials: attributes_materials,

					includes_detals: includes_detals
				})
        :
				await this.getAllChildrensListCbed({
					cbed_id: this.izdel.id,
					is_appended_materials: true,

					attributes_detals: attributes_detals,
					attributes_materials: attributes_materials,

					includes_detals: includes_detals
				});

			for (const detal of detals) {
				this.izdel.dets.push({
					art: detal.articl,
					name: detal.name,
					quantity: detal.detal_kolvo,
					...detal
				});
			}

			for (const cbed of cbeds) {
				this.izdel.cbs.push({
					art: cbed.articl,
					name: cbed.name,
					quantity: cbed.cbed_kolvo,
					...cbed
				});
			}

			for (const mat of materials) {
				if (mat.instance_type === 2) {
					this.izdel.pds.push(mat);
				}
				else this.izdel.mats.push(mat);
			}

		},
		setObject(obj, type) {
			if (!obj.id) return;

 			console.log(type, obj);
			if (type === 'detal') {
				this.parametrs_detal = obj?.id;
				this.detalModalKey = random(1, 999);
			}
			if (type === 'cbed') {
				this.parametrs_cbed = obj?.id;
				this.cbedModalKey = random(1, 999);
			}
		},
		returnFirstDate(shipments, znach_return = 1) {
      return returnShipmentsDate(shipments, znach_return);
    },
		leftToDo() {
			const result = moreMinusNum(this.assembly?.kolvo_shipments - this.assembly?.KOLVO_COLLECTED);
			return result;
		},
		freeQuantity({ quantity, deficit }) {
			return moreMinusNum(quantity - deficit);
		},
		falseStatus() {
      return 'Не заказано';
    },
    trueStatus() {
      return 'Заказано';
    },
		getStatus(workings, deficit_by_sclad, kolvo) {
      return (workings + kolvo) >= deficit_by_sclad;
    },
		morePlusNums(nums) {
      return lessPlusNum(nums);
    },
		printInit() {
      print({
        printable: 'print_body_deep_deficit',
        style: 'td { color: red; }',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Полный дефицит на комплектацию',
        font_size: '10pt',
        maxWidth: '100%',
        ignoreElements: ['btnelement'],
      });
    },
	},
  async mounted() {
		if (!this.assembly?.cbed)
			return this.destroyModalF('unmount');

		this.izdel = this.assembly.cbed;
		
		try {
			this.loader = true;
			await this.pushingComplect();
			this.loader = false;
		} catch (err) {
			console.error(err);
		}

		this.loader = false;
  }
}
</script>

<style scoped>
.td_img>img {
	width: 125px;
	height: 125px;
}
.header_block {
	display: flex;
	align-items: flex-start;
}
td>h3 {
	margin: 5px;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden>div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 80vw;
}
.left-block-modal {
  width: 20vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu>div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 80vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 20vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 80vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
      opacity: 0;
}
  to {
    opacity: 0;
  }
}
</style>