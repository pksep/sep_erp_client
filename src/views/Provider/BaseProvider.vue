<template>
  <div>
    <div class="flex-box-main">
      <div class="left-block-bprovider">
        <div>
          <h3>База поставщиков</h3>
          <div>
            <TableProvider
              :materialProviders="state.materialProviders"
              @unmount="setProvider"
              :attention="true"
              :hide_filter_responsibil="true"
            />
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <button
              class="btn-small btn-add"
              @click="$router.push({ path: '/baseprovider/addedit/add' })"
            >
              Создать
            </button>
            <button class="btn-small" @click="editProvider">
              Редактировать
            </button>
            <button class="btn-small" @click="banProvider">В архив</button>
          </div>
        </div>

        <div>
          <h3>Фильтр по материалу</h3>
          <div>
            <CustomTable
              ref="tableMaterialRef"
              :width="150"
              @unmount="unmount_table_material"
            />
          </div>
          <div class="btn-control">
            <button class="btn-small" @click="clearFilterByNode">
              Сбросить фильтр
            </button>
          </div>
        </div>
      </div>
      <div class="right-block-bprovider" v-if="state.provider">
        <h3>Подробная информация о поставщике</h3>
        <div class="block">
          <div class="first-block-description">
            <p>
              <span>Наименование: </span
              ><input type="text" :value="state.obj.name" />
            </p>
            <p>
              <span>ИНН: </span><input type="text" :value="state.obj.inn" />
            </p>
            <p>
              <span>КПП: </span><input type="text" :value="state.obj.cpp" />
            </p>
          </div>
          <div>
            <div class="block-d-r">
              <div>
                <div>
                  <h3>Реквизиты</h3>
                  <table class="table_rek">
                    <tbody>
                      <tr
                        class="td-row"
                        v-for="rek in state.obj.rekvisit"
                        :key="rek"
                      >
                        <th class="name_parg">{{ rek.name }}</th>
                        <td>{{ rek.description }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3>Контакты</h3>
                  <table class="table_rek">
                    <tr
                      class="td-row"
                      v-for="cont in state.obj.contact"
                      :key="cont"
                    >
                      <th>{{ cont.initial }}</th>
                      <th>{{ cont.description }}</th>
                    </tr>
                  </table>
                </div>
                <div>
                  <h3>Описание / примечание</h3>
                  <textarea
                    maxlength="250"
                    :value="state.obj.description"
                  ></textarea>
                  <h3>История изменений</h3>
                </div>
              </div>
              <div>
                <div>
                  <div>
                    <h3>Документы</h3>
                    <table style="width: 100%">
                      <thead>
                        <tr>
                          <th>Файл</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          class="td-row"
                          v-for="doc in state.obj.documents"
                          :key="doc"
                          @click="clickDoc(doc)"
                        >
                          <td>{{ doc.name }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3>Поставляемый материал</h3>
                  <TableMaterialFilter
                    :providerId="state.provider.id"
                    @unmount="unmount_table_material"
                    :width="120"
                  />
                </div>
              </div>
            </div>
            <div>
              <h3>Поставки поставщиков</h3>
              <div
                class="scroll-table"
                v-if="
                  state.provider.deliveries && state.provider.deliveries.length
                "
              >
                <table>
                  <thead>
                    <tr>
                      <th>№ Заказа</th>
                      <th>Дата создания</th>
                      <th>№ счета и Дата</th>
                      <th>Сумма, руб.</th>
                      <th>Дата прихода</th>
                      <th>Статус</th>
                      <th>Подробнее</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="deliv in state.provider.deliveries"
                      :key="deliv"
                      @click="openDeliveries(deliv)"
                      class="td-row"
                    >
                      <td>{{ deliv.id }}</td>
                      <td>{{ deliv.date_create }}</td>
                      <td>{{ deliv.number_check }}</td>
                      <td>{{ deliv.count }}</td>
                      <td>{{ deliv.date_shipments }}</td>
                      <td>{{ deliv.status }}</td>
                      <td class="center tooltip" @mousemove="getDetals(deliv)">
                        <div class="tooltiptext toltip_position">
                          <table>
                            <thead>
                              <tr>
                                <th>Обозначение</th>
                                <th>Наименование</th>
                                <th>ЕИ</th>
                                <th>Кол-во</th>
                                <th>Сумма, руб (за шт.)</th>
                                <th>Примечание</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr
                                v-for="material of state.detals_order"
                                :key="material"
                                class="td-row"
                              >
                                <td>{{ material.designation }}</td>
                                <td>{{ material.name }}</td>
                                <td v-html="material.ez"></td>
                                <td>{{ material.kol }}</td>
                                <td class="tooltip">
                                  {{ material.sum }}
                                  <span class="tooltiptext toltip_position_two"
                                    >Общая сумма:
                                    {{
                                      Number(material.kol) *
                                      Number(material.sum)
                                    }}</span
                                  >
                                </td>
                                <td>{{ material.description }}</td>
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
              <div v-else>Поставок нет</div>
            </div>
          </div>
        </div>
        <div>
          <div class="btn-control block endgroup">
            <button class="btn-black">
              Печать подробной информации о поставщике
            </button>
          </div>
        </div>
      </div>
    </div>
    <router-view />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalAddOrder
      :key="state.keyDelivModal"
      v-if="state.param_deliv"
      :only_view="true"
      :order_parametr="state.param_deliv"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalAddOrder from '@/components/Sclad/OrderSuppliers/ModalAddOrder';
import CustomTable from '@/components/BaseProvider/TableMaterila';
import TableProvider from '@/components/BaseProvider/TableProvider';
import TableMaterialFilter from '@/components/BaseProvider/TableMaterialFilter';
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useProvidersStore } from '@/stores/providers';
import { useAuthStore } from '@/stores/auth';

const providerStore = useProvidersStore();
const authStore = useAuthStore();
const router = useRouter();
const state = reactive({
  obj: {
    name: '',
    inn: '',
    cpp: '',
    description: '',
    contact: [],
    rekvisit: [],
    documents: []
  },
  materialProviders: [],
  materials: [],
  provider: null,
  id_product: null,
  table_key: random(1, 999),
  is_empty: false,

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  keyDelivModal: random(10, 999),
  param_deliv: null,

  loader: false,
  detals_order: [],
  getSetProvider: computed(() => providerStore.getSetProvider),
  allProvider: computed(() => providerStore.allProvider),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProvider', 'changeEverything')
  )
});
const tableMaterialRef = ref(null);

const unmount_table_material = providers => {
  state.materialProviders = providers;
};

const openDeliveries = deliv => {
  state.param_deliv = deliv;
  state.keyDelivModal = random(1, 999);
};

const setProvider = provider => {
  if (!provider) return false;
  if (state.getSetProvider?.id !== provider.id) {
    providerStore.setProviderState(provider);
    state.materials = provider.materials;
    if (state.materials.length) {
      state.table_key = random(1, 999);
      state.id_product = provider.id;
      state.is_empty = false;
    } else {
      state.is_empty = true;
      state.table_key = random(1, 999);
    }

    state.provider = provider;
    state.obj.name = provider.name;
    state.obj.inn = provider.inn;
    state.obj.cpp = provider.cpp;
    state.obj.description = provider.description;
    if (provider.contacts) state.obj.contact = JSON.parse(provider.contacts);

    if (provider.rekvisit) state.obj.rekvisit = JSON.parse(provider.rekvisit);

    if (provider.documents) state.obj.documents = provider.documents;
  }
};

const clickDoc = files => {
  if (files) {
    state.itemFiles = files;
    state.keyWhenModalGenerateFileOpen = random(1, 999);
  }
};

const banProvider = async () => {
  if (!state.provider.id) return 0;
  await providerStore.fetchProviderBan(state.provider.id);
};

const editProvider = () => {
  if (!state.provider) return 0;
  router.push({ path: `/provider/edit/${state.provider.id}` });
};

const clearFilterByNode = () => {
  tableMaterialRef.value.clearAllFilters();
};

const getDetals = order => {
  if (order.product) {
    try {
      const product = JSON.parse(order.product);
      state.detals_order = product;
    } catch (e) {
      console.error(e);
    }
  }
};
</script>

<style scoped>
.scroll-table {
  width: 100%;
}

.toltip_position {
  position: absolute;
  right: 200px;
}

.toltip_position_two {
  margin: 30px;
}

.content {
  margin-right: 100px;
}
.table_rek {
  width: 420px;
}

.table-filter-bproveder th {
  width: 158px;
}

.left-block-bprovider {
  width: 528px;
  float: left;
  display: flex;
  flex-direction: column;
}

.table-scroll {
  height: 60vh;
  overflow: auto;
}

.left-block-bprovider .btn-control {
  margin-top: 20px;
}

.right-block-bprovider {
  margin-left: 20px;
  width: 1030px;
}

.block {
  display: flex;
  flex-direction: column;
}

.flex-box-main {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}

.first-block-description p {
  margin-left: 5px;
  float: left;
  width: 30%;
}

.first-block-description input {
  width: 150px;
}

textarea {
  height: 90px;
  width: 75%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}

.block-d-r {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}
.block-d-r > div > div {
  margin: 5px;
  margin-top: 10px;
  margin-left: 5px;
}
.block-d-r > div {
  width: 50%;
}
.block-d-r th {
  text-align: start;
}

.btn-black {
  width: max-content;
  height: 45px;
}

.endgroup {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  align-items: flex-end;
}

.provider_table {
  width: 520px;
}

th {
  height: 10px;
}

table * {
  user-select: none;
}
</style>
