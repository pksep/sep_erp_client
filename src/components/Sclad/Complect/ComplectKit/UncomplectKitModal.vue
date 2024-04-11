<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <div v-for="(item, inx) of assembles" :key="inx" class="block">
            <h3>Набор для разкомплектовки № {{ inx + 1 }}</h3>
            <p>
              <strong>Наименование: </strong>
              <span>{{ item?.cbed?.name }}</span>
            </p>
            <p>
              <strong>Обозначение: </strong>
              <span>{{ item?.cbed?.articl }}</span>
            </p>

            <h3>Скомплектованные наборы</h3>

            <table>
              <thead>
                <td>№</td>
                <td>№ Набора</td>
                <td>Кол-во в наборе</td>
                <td>Передано на сборку</td>
                <td>Разкомплектовать</td>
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
                  <td class="center">
                    <input
                      type="number"
                      :max="kit.kolvo_collected"
                      min="0"
                      :disabled="kit.kolvo_collected <= 0"
                      v-model="kit.uncomplectQuntity"
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            <p>
              Наборы не разкомплектуются если поле "Разкомплектовать" будут
              равняться нулю
            </p>

            <div class="btn-control" v-if="hasAcess">
              <button class="btn-small btn-add" @click="startToWokring(inx)">
                Разкомплектовать
              </button>
            </div>
            <hr />
          </div>
        </div>
      </div>
    </div>
  </div>

  <Loader v-if="loader" />
</template>
<script>
import { showMessage } from '@/js';
import { mapActions, mapGetters } from 'vuex';
import MixModal from '@/mixins/mixmodal';

export default {
  props: {
    arr: []
  },
  data() {
    return {
      loader: false,
      assembles: []
    };
  },
  mixins: [MixModal],
  computed: {
    ...mapGetters(['hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess(
        'sclad',
        'changeEverything',
        'completeSets',
        true
      );
    }
  },
  methods: {
    ...mapActions(['fetchAssenblyKitBan']),

    async startToWokring(inx) {
      const { assembly_kits, id: assembly_id } = this.assembles[inx];

      for (const kit of assembly_kits) {
        const { uncomplectQuntity, id } = kit;
        if (!uncomplectQuntity) continue;

        this.loader = true;
        const res = await this.fetchAssenblyKitBan({
          kit_id: id,
          uncomplect_quntity: uncomplectQuntity
        });
        this.loader = false;

        this.assembles = this.assembles.filter(a => assembly_id != a.id);

        if (res) showMessage('', 'Сборочный набор изменен', 's');
        else showMessage('', 'Произошла ошибка при обновлении', 'e');

        if (this.assembles.length <= 0) return this.destroyModalF();
      }
    }
  },
  async mounted() {
    this.loader = true;

    this.assembles = this.arr.map(item => {
      item.assembly_kits = item.assembly_kits.map(kit => {
        kit.uncomplectQuntity = kit.kolvo_collected;
        return kit;
      });

      return item;
    });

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
