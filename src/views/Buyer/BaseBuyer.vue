<template>
  <div data-testid="BaseBuyer">
    <div class="flex-box-main" data-testid="BaseBuyer-BlockProvier-Wrapper">
      <div data-testid="BaseBuyer-BlockProvier" class="left-block-bprovider">
        <div data-testid="BaseBuyer-Title-Wrapper">
          <h3 data-testid="BaseBuyer-Title-BuyerBase">База Покупателей</h3>
          <div>
            <TableBuyer
              data-testid="BaseBuyer-TableBuyer-Buyers"
              @unmount="setBuyer"
              :attention="true"
              @sortToDate="sortToDate"
              :hide_filter_responsibil="true"
              @unmount_attention="unmount_attention"
            />
          </div>
          <div
            data-testid="BaseBuyer-Div-Controls"
            class="btn-control"
            v-if="state.hasAcess"
          >
            <button
              data-testid="BaseBuyer-Button-Create"
              class="btn-small btn-add"
              @click="create"
            >
              Создать
            </button>
            <button
              data-testid="BaseBuyer-Button-Edit"
              class="btn-small"
              @click="edit"
            >
              Редактировать
            </button>
            <button
              data-testid="BaseBuyer-Button-Archive"
              class="btn-small"
              @click="ban"
            >
              В архив
            </button>
          </div>
        </div>
      </div>
      <div
        class="right-block-bprovider"
        v-if="state.buyer"
        data-testid="BaseBuyer-TitleBlockProvider-Wrapper"
      >
        <h3 data-testid="BaseBuyer-Title-DetailedInfo">
          Подробная информация о покупателе
        </h3>
        <div class="block">
          <div class="first-block-description">
            <p>
              <span data-testid="BaseBuyer-Label-Name">Наименование: </span
              ><input
                data-testid="BaseBuyer-Input-Name"
                type="text"
                :value="state.obj.name"
              />
            </p>
            <p>
              <span data-testid="BaseBuyer-Label-INN">ИНН: </span
              ><input
                data-testid="BaseBuyer-Input-INN"
                type="text"
                :value="state.obj.inn"
              />
            </p>
            <p>
              <span data-testid="BaseBuyer-Label-KPP">КПП: </span
              ><input
                data-testid="BaseBuyer-Input-KPP"
                type="text"
                :value="state.obj.cpp"
              />
            </p>
          </div>
          <div>
            <div class="block-d-r" data-testid="BaseBuyer-Requistes-Block">
              <div data-testid="BaseBuyer-Requistes-Wrapper1">
                <div data-testid="BaseBuyer-Requistes-Wrapper2">
                  <h3 data-testid="BaseBuyer-Title-Requisites">Реквизиты</h3>
                  <table
                    data-testid="BaseBuyer-Table-Requisites"
                    class="table_rek"
                  >
                    <tbody data-testid="BaseBuyer-Requisites-TableBody">
                      <tr
                        class="td-row"
                        v-for="rek in state.obj.rekvisit"
                        :data-testid="`BaseBuyer-Requisites-TableRow${rek.id}`"
                        :key="rek"
                      >
                        <th
                          npo-copy
                          :data-testid="`BaseBuyer-Requisites-RekName${rek.id}`"
                        >
                          {{ rek.name }}
                        </th>
                        <td
                          :data-testid="`BaseBuyer-Requisites-RekDescription${rek.id}`"
                        >
                          {{ rek.description }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 data-testid="BaseBuyer-Title-Contacts">Контакты</h3>
                  <table
                    data-testid="BaseBuyer-Table-Contacts"
                    class="table_rek"
                  >
                    <tbody data-testid="BaseBuyer-Table-Contacts">
                      <tr
                        class="td-row"
                        v-for="cont in state.obj.contact"
                        :key="cont"
                        :data-testid="`BaseBuyer-Contacts-TableRow${cont.id}`"
                      >
                        <th
                          :data-testid="`BaseBuyer-Contacts-Initial${cont.id}`"
                        >
                          {{ cont.initial }}
                        </th>
                        <th
                          :data-testid="`BaseBuyer-Contacts-Description${cont.id}`"
                        >
                          {{ cont.description }}
                        </th>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 data-testid="BaseBuyer-Title-Description">
                    Описание / примечание
                  </h3>
                  <textarea
                    data-testid="BaseBuyer-Textarea-Description"
                    maxlength="250"
                    :value="state.obj.description"
                  ></textarea>
                </div>
              </div>
              <div>
                <div>
                  <div>
                    <h3 data-testid="BaseBuyer-Title-Documents">Документы</h3>
                    <table
                      data-testid="BaseBuyer-Table-Documents"
                      style="width: 100%"
                    >
                      <thead data-testid="BaseBuyer-Table-HeaderDocuments">
                        <tr data-testid="BaseBuyer-TableHead-TableFiles">
                          <th>Файл</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          class="td-row"
                          v-for="doc in state.obj.documents"
                          :key="doc.id"
                          :data-testid="`BaseBuyer-TableHead-TableFiles${doc.id}`"
                          @click="clickDoc(doc)"
                        >
                          <td
                            :data-testid="`BaseBuyer-TableHead-TableFiles${doc.id}`"
                          >
                            {{ doc.name }}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <h3
                    data-testid="BaseBuyer-Title-HistoryChanges"
                    class="link_h3"
                  >
                    История изменений
                  </h3>
                </div>
              </div>
            </div>
            <div>
              <h3 data-testid="BaseBuyer-Title-CustomerOrders">
                Заказы покупателя
              </h3>
              <div
                data-testid="BaseBuyer-Table-CustomerOrders"
                class="scroll-table"
                v-if="state?.buyer?.shipments?.length"
              >
                <table data-testid="BaseBuyer-Table-CustomerOrders">
                  <thead data-testid="BaseBuyer-Table-CustomerOrders">
                    <tr data-tesid="BaseBuyer-TableRow">
                      <th data-tesid="BaseBuyer-TableRow-NumberOrder">
                        № Заказа
                      </th>
                      <th data-testid="BaseBuyer-TableRow-DateOrder">
                        Дата заказа
                      </th>
                      <th data-testid="BaseBuyer-TableRow-Name">
                        Наименование изделия
                      </th>
                      <th data-testid="BaseBuyer-TableRow-Count">
                        Кол-во, шт.
                      </th>
                      <th data-testid="BaseBuyer-TableRow-Base">Основание</th>
                      <th data-testid="BaseBuyer-TableRow-DateShipments">
                        Дата отгрузки
                      </th>
                      <th data-testid="BaseBuyer-TableRow-About">Примечание</th>
                      <th data-testid="BaseBuyer-TableRow-Status">Статус</th>
                    </tr>
                  </thead>
                  <tbody data-testid="BaseBuyer-TableBody">
                    <tr
                      v-for="shipments in state.buyer.shipments"
                      :key="shipments"
                      class="td-row"
                      :data-testid="`BaseBuyer-TableBody-TableRow${shipments.id}`"
                    >
                      <td
                        :data-testid="`BaseBuyer-TableBody-NumberOrder${shipments.id}`"
                      >
                        {{ shipments.number_order }}
                      </td>
                      <td
                        :data-testid="`BaseBuyer-TableBody-DateOrder${shipments.id}`"
                      >
                        {{ dateToFormat(shipments.date_order) }}
                      </td>
                      <td
                        :data-testid="`BaseBuyer-TableBody-NameProduct${shipments.id}`"
                      >
                        {{ returnNameProduct(shipments.id) }}
                      </td>
                      <td
                        :data-testid="`BaseBuyer-TableBody-Kol${shipments.id}`"
                        class="center"
                      >
                        {{ shipments.kol }}
                      </td>
                      <td
                        :data-testid="`BaseBuyer-TableBody-Base${shipments.id}`"
                      >
                        {{ shipments.base }}
                      </td>
                      <td
                        :data-testid="`BaseBuyer-TableBody-DateFormat${shipments.id}`"
                      >
                        {{ dateToFormat(shipments.date_shipments) }}
                      </td>
                      <td
                        class="center"
                        :data-testid="`BaseBuyer-TableBody-DescriptionImage${shipments.id}`"
                      >
                        <img
                          :data-testid="`BaseBuyer-Image-DescriptionImage${shipments.id}`"
                          src="@/assets/img/link.jpg"
                          @click="openDescription(shipments.description)"
                          class="link_img"
                          atl="Показать"
                        />
                      </td>
                      <td
                        :data-testid="`BaseBuyer-TableBody-Status${shipments.id}`"
                      >
                        {{ shipments.status }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div data-testid="BaseBuyer-NotOrders" v-else>Нет заказов</div>
            </div>
          </div>
        </div>
        <div data-testid="BaseBuyer-Buttons-Order">
          <div
            class="btn-control block endgroup"
            data-testid="BaseBuyer-Buttons-BlockEngGroup"
          >
            <button data-testid="BaseBuyer-Button-PrintInfo" class="btn-black">
              Печать подробной информации о покупателе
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
      :data-testid="`BaseBuyer-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalDescription
      v-if="state.descriptionKey"
      :key="state.descriptionKey"
      :parametrs="state.description"
      :data-testid="`BaseBuyer-Modal-Description${state.descriptionKey}`"
    />
    <Loader data-testid="BaseBuyer-Loader" v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalDescription from '@/UI/ModalDescription';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import TableBuyer from '@/components/BaseBuyer/TableBuyer';
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import { useBuyerStore } from '@/stores/buyer';
import { dateToFormat } from '@sep-erp-server/zod-shared';
const productStore = useProductStore();
const router = useRouter();
const authStore = useAuthStore();
const buyerStore = useBuyerStore();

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
  buyer: null,
  descriptionKey: null,
  description: '',

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  loader: false,

  allBuyer: computed(() => buyerStore.allBuyer),
  getSetBuyer: computed(() => buyerStore.getSetBuyer),
  allProduct: computed(() => productStore.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  )
});

const setBuyer = async buyer => {
  if (state.getSetBuyer?.id !== buyer.id) {
    state.loader = true;
    const { documents, shipments } = await buyerStore.fetchIncludesBuyer({
      includes: ['documents', 'shipments'],
      id: buyer.id
    });
    buyer.documents = documents || [];
    buyer.shipments = shipments || [];
    state.loader = false;

    buyerStore.setBuyerState(buyer);
    state.buyer = buyer;
    state.obj.name = buyer.name;
    state.obj.inn = buyer.inn;
    state.obj.cpp = buyer.cpp;
    state.obj.description = buyer.description;
    if (buyer.contacts) state.obj.contact = JSON.parse(buyer.contacts);

    if (buyer.rekvisit) state.obj.rekvisit = JSON.parse(buyer.rekvisit);

    if (buyer.documents) state.obj.documents = buyer.documents;
  }
};

const unmount_attention = () => {
  buyerStore.filterToAttentionBuyer();
};

const sortToDate = () => {
  buyerStore.filterBuyerToDate();
};

const clickDoc = files => {
  if (files) {
    state.itemFiles = files;
    state.keyWhenModalGenerateFileOpen = random(10, 999);
  }
};

const create = () => {
  router.push({ path: '/buyer/create' });
};

const edit = () => {
  if (!state.buyer) return 0;
  router.push({ path: `/buyer/edit/${state.buyer.id}` });
};

const ban = async () => {
  if (!state.buyer.id) return 0;

  state.loader = true;
  await buyerStore.fetchBuyerBan(state.buyer.id);
  state.loader = false;
};

const openDescription = description => {
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const returnNameProduct = id => {
  for (const product of state.allProduct) {
    if (product.id == id) return product.name;
  }
};

onMounted(async () => {
  state.loader = true;

  await productStore.getAllProduct({
    light: true
  });

  state.loader = false;
});
</script>

<style scoped>
.scroll-table {
  width: 100%;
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

.left-block-bprovider .table-scroll {
  height: 60vh;
  overflow: auto;
}

.left-block-bprovider .btn-control {
  margin-top: 20px;
  position: static;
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
  width: 350px;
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
