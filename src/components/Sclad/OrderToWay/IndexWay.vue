<template>
  <div class="main">
    <h3>Заказано / в пути</h3>
    <div v-if="getOneSubtypeMaterial.length || getWorkings.length">
      <div
        class="scroll-table table_material"
        v-if="getOneSubtypeMaterial.length"
      >
        <TableObjects @unmount="unmount_table" />

        <table>
          <tr>
            <th>№</th>
            <th>Наименование</th>
            <th>ЕИ</th>
            <th style="width: 10px">Планируемый приход</th>
            <th>Дата прихода</th>
            <th style="width: 120px">
              План. остаток после план прихода и план. расхода
            </th>
            <th>Поставщик</th>
            <th>№ счета</th>
          </tr>
          <tr
            v-for="(subtypeMaterial, inx) of getOneSubtypeMaterial"
            :key="subtypeMaterial"
          >
            <td class="center">{{ (inxMet = inx + 1) }}</td>
            <td
              @click="e => setMaterial(subtypeMaterial, e.target)"
              class="td-row"
            >
              {{ subtypeMaterial.name }}
            </td>
            <td class="center" v-html="getComing(subtypeMaterial, 'ez')"></td>
            <td class="center">{{ getComing(subtypeMaterial, 'kol') }}</td>
            <td class="center">
              {{
                subtypeMaterial.dev ? subtypeMaterial.dev.date_shipments : ''
              }}
            </td>
            <td class="center">{{ materialOstat(subtypeMaterial) }}</td>
            <td>
              {{
                subtypeMaterial && subtypeMaterial.dev
                  ? subtypeMaterial.dev.provider.name
                  : ''
              }}
            </td>
            <td
              @click="
                subtypeMaterial.dev
                  ? openCheck(subtypeMaterial.dev.documents)
                  : false
              "
              class="select_span_href"
            >
              {{ subtypeMaterial.dev ? subtypeMaterial.dev.number_check : '' }}
            </td>
          </tr>
        </table>
      </div>

      <div class="scroll-table" v-if="getWorkings.length">
        <table>
          <tr class="fixed_table_10">
            <th>№</th>
            <th>№ Заказа</th>
            <th>Дата создания</th>
            <th>Тип Заказа</th>
            <th>Наименование поставщика</th>
            <th>№ счета и Дата</th>
            <th>Сумма, руб.</th>
            <th>Дата прихода</th>
            <th>Статус</th>
            <th>Подробнее</th>
          </tr>
          <tbody v-for="(works, inx) of getWorkings" :key="works">
            <tr class="td-row" @click="setWorkers(works)">
              <td class="center">{{ (inxWork = inx + 1 + inxMet) }}</td>
              <td class="center">{{ works.number_order }}</td>
              <!-- Номер заказа -->
              <td class="center">{{ works.date_order }}</td>
              <!-- Дата заказа -->
              <td class="center bold">
                {{ works.type == 'metall' ? 'M' : 'С' }}
              </td>
              <!-- Тип Заказа -->
              <td class="center">склад</td>
              <!-- Поставщик -->
              <td class="center">{{ works.date_order }}</td>
              <!-- Номер счета и дата -->
              <td class="center">-</td>
              <!-- Сумма -->
              <td class="center">
                {{
                  returnShipmentsKolvo(works?.shipments) != '-'
                    ? returnShipmentsKolvo(works?.shipments)
                    : works.date_shipments
                }}
              </td>
              <!-- Дата прихода -->
              <td>В работе</td>
              <!-- Статус -->
              <td class="center tooltip">
                <!-- Подробнее -->
                <div class="tooltiptext">
                  <table>
                    <tbody>
                      <tr>
                        <th>Артикул</th>
                        <th>Наименование</th>
                        <th>Кол-во</th>
                        <th>Примечание</th>
                      </tr>
                    </tbody>
                    <tbody
                      v-for="obj of works.metall?.length
                        ? works.metall
                        : works.assemble"
                      :key="obj"
                    >
                      <tr>
                        <td>{{ obj?.detal?.articl || obj?.cbed?.articl }}</td>
                        <td>{{ obj?.detal?.name || obj?.cbed?.name }}</td>
                        <td>{{ obj?.kolvo_shipments }}</td>
                        <td>{{ obj?.description }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small">Печать отчета</button>
      </div>
    </div>
    <div v-else class="center">Ничего не найдено...</div>
    <Loader v-if="loader" />

    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles"
      :key="keyWhenModalGenerateFileOpen"
    />
  </div>
</template>

<script>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { returnShipmentsDate } from '@/js/operation';
import OpensFile from '@/components/FileBase/OpenFile';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import TableObjects from '@/components/Sclad/MatEqInstrTechTable';

export default {
  data() {
    return {
      span: null,
      instansLet: 0,

      material: null,
      span_material: null,

      itemFiles: null,
      keyWhenModalGenerateFileOpen: random(1, 999),

      loader: false,

      select_worker: null,
      inxMet: 0,
      inxWork: 0
    };
  },
  computed: mapGetters([
    'getOneSubtypeMaterial',
    'alltypeMaterials',
    'allSubTypeMaterial',
    'getWorkings'
  ]),
  components: {
    OpensFile,
    TableObjects
  },
  methods: {
    ...mapActions(['fetchGetAllShipmentsMaterial', 'fetchAllWorkings']),
    ...mapMutations([
      'getInstansMaterial',
      'filterByNameMaterial',
      'clearCascheMaterial'
    ]),
    unmount_working(_id) {
      if (!_id) return false;
      this.select_worker = null;
    },
    setWorkers(workers) {
      console.log(workers);
    },
    instansMaterial(instans, span) {
      if (this.instansLet == instans) return 0;

      this.span = eSelectSpan(this.span, span);

      this.getInstansMaterial(instans);
      this.instansLet = instans;
    },
    clickMat(mat) {
      this.filterByNameMaterial(mat);
    },
    setMaterial(material, span) {
      if (
        this.material &&
        this.material.id == material.id &&
        this.span_material
      ) {
        this.material = null;
        return (this.span_material = null);
      }

      this.span_material = eSelectSpan(this.span_material, span);
      this.material = material;
    },
    returnShipmentsKolvo(shipments, znach_return = 1) {
      return returnShipmentsDate(shipments, znach_return);
    },
    getComing(mat, type) {
      if (!mat.dev) return 0;
      try {
        const pars_str = JSON.parse(mat.dev.product);
        for (const prod of pars_str) {
          if (prod.id == mat.id) {
            if (type == 'kol') return prod.kol;
            if (type == 'ez') return prod.ez;
          }
        }
      } catch (e) {
        console.error(e);
      }
    },
    materialOstat(material) {
      const res = material.shipments_kolvo - this.getComing(material, 'kol');
      return res < 0 ? -res : res;
    },
    openCheck(documents) {
      if (!documents || documents.length == 0) return 0;
      this.itemFiles = documents[0];
      this.keyWhenModalGenerateFileOpen = random(1, 999);
    }
  },
  async mounted() {
    this.loader = true;
    this.clearCascheMaterial();
    await this.fetchGetAllShipmentsMaterial();
    await this.fetchAllWorkings();
    this.loader = false;
  }
};
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
.main {
  width: fit-content;
}
.else {
  font-size: 30px;
  margin: 60px;
}
</style>
