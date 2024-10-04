<template>
  <div class="main">
    <h3>Заказано / в пути</h3>
    <div v-if="state.getAllMaterials.length || state.getWorkings.length">
      <div
        class="scroll-table table_material"
        v-if="state.getAllMaterials.length"
      >
        <TableObjects @unmount="unmount_table" />

        <table>
          <thead>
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
          </thead>
          <tbody>
            <tr
              v-for="(subtypeMaterial, inx) of state.getAllMaterials"
              :key="subtypeMaterial"
            >
              <td class="center">{{ (state.inxMet = inx + 1) }}</td>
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
                    ? subtypeMaterial?.dev?.provider?.name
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
                {{
                  subtypeMaterial.dev ? subtypeMaterial.dev.number_check : ''
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="scroll-table" v-if="state.getWorkings.length">
        <table>
          <thead>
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
          </thead>
          <tbody v-for="(works, inx) of state.getWorkings" :key="works">
            <tr class="td-row" @click="setWorkers(works)">
              <td class="center">
                {{ (state.inxWork = inx + 1 + state.inxMet) }}
              </td>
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
                        <th>Обозначение</th>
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
                        <td>
                          {{
                            obj?.detal?.designation || obj?.cbed?.designation
                          }}
                        </td>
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
    <Loader v-if="state.loader" />

    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@/utils/methods';
import { returnShipmentsDate } from '@/utils/operation';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import TableObjects from '@/components/Sclad/MatEqInstrTechTable';
import { reactive, onMounted, computed } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useWorkingStore } from '@/stores/working';

const workingsStore = useWorkingStore();
const materialStore = useMaterialStore();

const state = reactive({
  span: null,
  instansLet: 0,

  material: null,
  span_material: null,

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  select_worker: null,
  inxMet: 0,
  inxWork: 0,
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getWorkings: computed(() => workingsStore.getWorkings)
});

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const setWorkers = workers => {
  console.log(workers);
};

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const unmount_table = data => {
  console.log(data);
};

const setMaterial = (material, span) => {
  if (
    state.material &&
    state.material.id == material.id &&
    state.span_material
  ) {
    state.material = null;
    return (state.span_material = null);
  }

  state.span_material = eSelectSpan(state.span_material, span);
  state.material = material;
};

const returnShipmentsKolvo = (shipments, znach_return = 1) => {
  return returnShipmentsDate(shipments, znach_return);
};

const getComing = (mat, type) => {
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
};

const materialOstat = material => {
  const res = material.shipments_kolvo - getComing(material, 'kol');
  return res < 0 ? -res : res;
};

const openCheck = documents => {
  if (!documents || documents.length == 0) return 0;
  state.itemFiles = documents[0];
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

onMounted(async () => {
  state.loader = true;
  materialStore.clearCascheMaterial();
  await materialStore.fetchGetAllShipmentsMaterial();
  await workingsStore.fetchAllWorkings();
  state.loader = false;
});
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
