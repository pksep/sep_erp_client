<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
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
              <span>{{ item?.KOLVO_COLLECTED }}</span>
            </p>
            <p>
              <strong>Передано: </strong>
              <span>{{ item?.KOLVO_SUBMITTED }}</span>
            </p>
            <p>
              <strong>Осталось: </strong>
              <span>{{ item?.KOLVO_COLLECTED - item?.KOLVO_SUBMITTED }}</span>
            </p>

            <h3>Поля для заполнения</h3>

            <table>
              <thead>
                <td>№</td>
                <td>№ Набора</td>
                <td>Кол-во в наборе</td>
                <td>Передано на сборку</td>
                <td>Получатель</td>
                <td>Выделить</td>
              </thead>
              <tbody>
                <tr v-for="(kit, inxKit) of item.assembly_kits" :key="kit.id">
                  <td class="center">{{ inxKit + 1 }}</td>
                  <td class="cetner">
                    {{
                      kit?.number_order ||
                      new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </td>
                  <td class="center">{{ kit.kolvo_collected }}</td>
                  <td class="center">{{ kit.kolvo_submitted }}</td>
                  <td class="center hover href" @click="selectUser(kit)">
                    {{ showReceivingInitial(kit) }}
                  </td>
                  <td class="center">
                    <input
                      type="number"
                      :max="kit.kolvo_collected - kit.kolvo_submitted"
                      min="0"
                      :disabled="kit.kolvo_collected - kit.kolvo_submitted <= 0"
                      v-model="kit.setValue"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <p>
              кол-во наборов для передачи (не более, чем скомплектовано, по
              умолчанию кол-во, равное кол-ву наборов):
            </p>
            <p>
              <button class="btn-small">Распечатать накладную</button>
            </p>
            <p>
              <label for="id_add_files" class="btn-small"
                >ПРИКРЕПИТЬ СКАН НАКЛАДНОЙ</label
              >
              <input
                name="id_add_files"
                id="id_add_files"
                type="file"
                style="display: none"
                @change="e => addDock(e, inx)"
              />
            </p>

            <div class="btn-control" v-if="hasAcess">
              <button class="btn-small btn-add" @click="startToWokring(inx)">
                ПРОВЕСТИ
              </button>
            </div>
            <hr />
          </div>
        </div>
      </div>
    </div>
  </div>

  <ModalUsersList
    v-if="keyModalUser"
    :key="keyModalUser"
    :get_one="true"
    @unmount="unmount_user"
  />
  <AddFile
    v-if="docFiles.length"
    :key="keyWhenModalGenerate"
    :parametrs="docFiles"
    @unmount="unmount_add_file"
    :return_files="'push'"
    :typeGetFile="'getfile'"
  />
  <Loader v-if="loader" />
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js';
import MixModal from '@/mixins/mixmodal';
import AddFile from '@/components/FileBase/AddFile';
import { mapGetters, mapActions } from 'vuex';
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
      keyWhenModalGenerate: 0
    };
  },
  computed: {
    ...mapGetters(['getUsers', 'hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess(
        'sclad',
        'changeEverything',
        'completeSets',
        true
      );
    }
  },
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
      if (user) this.selectKit.receiving_user_id = user.id;
      else this.selectKit.receiving_user_id = null;
    },
    addDock(val, inx) {
      if (!val?.target?.files) return null;
      [...val.target.files].forEach(f => this.docFiles.push(f));

      (this.keyWhenModalGenerate = random(1, 999)), 1000;
      this.selectUserIndex = inx;
    },
    selectUser(kit) {
      this.keyModalUser = random(1, 999);
      this.selectKit = kit;
    },
    showReceivingInitial(kit) {
      if (!kit) return 'Не выбран';

      for (const item of this.getUsers) {
        if (item.id === kit?.receiving_user_id) return item.login;
      }

      return 'Не выбран';
    },
    async startToWokring(inx) {
      const fd = this.assembles[inx]?.fd
        ? this.assembles[inx]?.fd
        : new FormData();
      const { assembly_kits } = this.assembles[inx];

      for (const kit of assembly_kits) {
        const { description, receiving_user_id, setValue, id } = kit;
        if (!setValue) continue;

        fd.append('description', description || '');
        fd.append('receiving_user_id', receiving_user_id || 0);
        fd.append('id_kit', id);
        fd.append('added_quantity', kit.setValue);

        this.loader = true;
        const res = await this.fetchUpdateAssembleKit(fd);
        this.loader = false;

        if (res) return showMessage('', 'Сборочный набор изменен', 's');
        else return showMessage('', 'Произошла ошибка при обновлении', 'e');
      }
    }
  },
  async mounted() {
    this.loader = true;

    this.assembles = this.arr.map(item => {
      item.assembly_kits = item.assembly_kits.map(kit => {
        kit.setValue = 0;
        return kit;
      });

      return item;
    });
    await this.getAllUsers({ light: true, checked_caсhе: false });

    this.loader = false;
  }
};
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
