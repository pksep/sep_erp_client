<template>
<div class="right-menu-modal informat">
  <div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
  <div :class='destroyModalRight'>
    <div :style="hiddens" > 

      <div>
        <div v-for="(item, inx) of assembles" :key="inx" class="block">
          <h3>Отметка о передачи набора на сборку № {{ inx + 1 }}</h3>
					<p>
						<strong>Наименование: </strong>
						<span>{{ item?.cbed?.name }}</span>
					</p>
					<p>
						<strong>Обозначение: </strong>
						<span>{{ item?.cbed?.articl }}</span>
					</p>

					<p>
						<strong>Необходимо: </strong>
						<span></span>
					</p>
					<p>
						<strong>Передано: </strong>
						<span>{{ item?.kit?.kolvo_submitted }}</span>
					</p>
					<p>
						<strong>Осталось: </strong>
						<span>{{ item?.kit?.kolvo_collected - item?.kit?.kolvo_submitted }}</span>
					</p>

					<p>
						<strong>Дата исполнения: </strong>
						<span></span>
					</p>

					<h3>Поля для заполнения</h3>
					<div class="flex">
						<p>
							<strong>Получатель: </strong>
							<span>{{ showUserInitial(item?.kit) }}</span>
						</p>
						<p>
							<strong>Изменить выбор: </strong>
							<img src="@/assets/img/link.jpg" @click='selectUser(inx)' class='link_img' atl='Показать' v-if='!item?.kit?.receiving_user' />
						</p>
					</div>
					<p>кол-во наборов для передачи (не более, чем скомплектовано, по умолчанию кол-во, равное кол-ву наборов):</p>
					<p>
						<button class="btn-small">Распечатать накладную</button>
					</p>
					<p>
						<label for="id_add_files" class="btn-small">ПРИКРЕПИТЬ СКАН НАКЛАДНОЙ</label>
						<input name="id_add_files" id="id_add_files" type="file" style="display:none;" @change='e => addDock(e, inx)' />
					</p>

					<div class="btn-control">
						<button class="btn-small btn-add" @click='startToWokring(inx)'>ПРОВЕСТИ</button>
					</div>
					<hr>

        </div>
      </div>
      
			</div>
		</div>
	</div>
	
	<ModalUsersList
		v-if='keyModalUser'
		:key='keyModalUser'
		:get_one="true"
		@unmount='unmount_user'
	/>
	<AddFile
    v-if="docFiles.length"
    :key='keyWhenModalGenerate'
    :parametrs='docFiles'
    @unmount='unmount_add_file'
    :return_files="'push'"
    :typeGetFile='"getfile"'
  />
  <Loader v-if="loader"/>
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js';
import MixModal from '@/mixins/mixmodal';
import AddFile from '@/components/FileBase/AddFile';
import { mapGetters, mapMutations, mapActions } from 'vuex';
import ModalUsersList from '@/components/Users/ModalListUser';

export default {
  props: {
		arr: []
	},
  data() {
    return {
      loader: false,
			keyModalUser: 0,
			selectUserIndex: 0,
			assembles: [],
			docFiles: [],
			keyWhenModalGenerate: 0,
    }
  },
  computed: mapGetters(['getUsers']),
  mixins: [MixModal],
  components: {
		ModalUsersList,
		AddFile
  },
  methods: { 
    ...mapActions(['getAllUsers', 'fetchUpdateAssembleKit']),
		unmount_add_file(fd) {
			if (fd?.formData) this.assembles[this.selectUserIndex].fd = fd.formData;
			else this.assembles[this.selectUserIndex].fd = new FormData();
		},
		unmount_user(user) {
			if (user) this.assembles[this.selectUserIndex].kit.receiving_user_id = user.id;
			else this.assembles[this.selectUserIndex].kit.receiving_user_id = null;
		},
		addDock(val, inx) {
			if (!val?.target?.files) return null;
      [...val.target.files].forEach(f => this.docFiles.push(f));

			this.keyWhenModalGenerate = random(1, 999), 1000;
			this.selectUserIndex = inx;
		},
		selectUser(inx) {
			this.keyModalUser = random(1, 999);
			this.selectUserIndex = inx;
		},
		showUserInitial(kit) {
			if (!kit) return 'Не выбран';
			for (const item of this.getUsers) {
				if (item.id === kit?.receiving_user_id)
					return item.login;
			}

			return 'Не выбран';
		},
		async startToWokring(inx) {
			const { kit } = this.assembles[inx];
			if (!kit.id) return showMessage('', 'Не удалось отправить данные', 'i');
			
			const fd = this.assembles[inx]?.fd ? this.assembles[inx]?.fd : new FormData();

			const { description, receiving_user_id } = kit;
			fd.append('description', description || '');
			fd.append('receiving_user_id', receiving_user_id || 0);
			fd.append('id_kit', kit.id);

			this.loader = true;
			const res = await this.fetchUpdateAssembleKit(fd);
			this.loader = false;

			if (res) return showMessage('', 'Сборочный набор изменен', 's');
			else return showMessage('', 'Произошла ошибка при обновлении', 'e');
		},
		submitted({ assembly_kits }) {
			return assembly_kits.reduce((acc, cur) => acc + cur.kolvo_submitted, 0)
		},
		collected({ assembly_kits }) {
			return assembly_kits.reduce((acc, cur) => acc + cur.kolvo_collected, 0)
		},
		leftSubmitted({ assembly_kits }) {
			return this.collected({ assembly_kits }) - this.submitted({ assembly_kits });
		}
  },
  async mounted() {
		this.loader = true;
		
		this.assembles = this.arr.map((item) => {
			const [kit] = item.assembly_kits;
			console.log(kit);
			item.kit = kit;
			return item;
		});
		await this.getAllUsers({ light: true, checked_caсhе: false });

    this.loader = false;
  },
}
</script>

<style scoped>
.block {
	margin-top: 10px;
}

.flex {
	flex-direction: column;
}
label {
	text-align: center;
	padding: 10px;
}
</style>