<template>
  <ModalLoader v-if="state.loader" />
  <!--
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalWorkersForIzd-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalWorkersForIzd-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalWorkersForIzd-Hiddens">
        <div class="block" data-testid="ModalWorkersForIzd-Block">
          <p data-testid="ModalWorkersForIzd-Paragraph-Designation">
            <span>Обозначение: </span
            ><strong
              npo-copy
              data-testid="ModalWorkersForIzd-Designation-Strong"
              >{{ props.izd?.designation }}</strong
            >
          </p>
          <p data-testid="ModalWorkersForIzd-Paragraph-Name">
            <span>Наименование: </span
            ><strong npo-copy data-testid="ModalWorkersForIzd-Strong-Name">{{
              props.izd?.name
            }}</strong>
          </p>
          <p data-testid="ModalWorkersForIzd-Paragraph-AllOrder">
            <span>Всего заказано: </span
            ><strong data-testid="ModalWorkersForIz-Strong-Allorder">{{
              state.shipments_kolvo
            }}</strong>
          </p>
          <p data-testid="ModalWorkersForIzd-Paragraph-AllMake">
            <span>Всего Сделано: </span
            ><strong data-testid="ModalWorkersForIzd-Strong-AllMake">{{
              state.create_kolvo
            }}</strong>
          </p>
        </div>
        <h3 v-if="state.type" data-testid="ModalWorkersForIzd-Header-Type">
          {{
            state.type === StockOrderType.metall ? 'Металлообработки' : 'Сборки'
          }}
        </h3>
        <p
          class="description"
          data-testid="ModalWorkersForIzd-Description-Change"
        >
          * Чтобы изменить кол-во заказанных, введите число и нажмите Enter
        </p>
        <br />
        <p class="description" data-testid="ModalWorkersForIzd-Description-Min">
          * Число заказанных не должно быть меньше сделанного по заказу
        </p>
        <table data-testid="ModalWorkersForIzd-Table">
          <tbody class="fixed_table_85" data-testid="ModalWorkersForIzd-Tbody">
            <tr>
              <th data-testid="ModalWorkersForIzd-TableHeader-Number">№</th>
              <th data-testid="ModalWorkersForIzd-TableHeader-Order">
                № Заказа
              </th>
              <th data-testid="ModalWorkersForIzd-TableHeader-DateOrder">
                Дата Заказа
              </th>
              <th data-testid="ModalWorkersForIzd-TableHeader-ColvoMakeByOrder">
                Кол-во сделанных по заказу
              </th>
              <th data-testid="ModalWorkersForIzd-TableHeader-NumberOfTasks">
                Кол-во в задании
              </th>
              <th data-testid="ModalWorkersForIzd-TableHeader-Arxiv">
                Перенести в архив
              </th>
            </tr>
          </tbody>
          <tbody data-testid="ModalWorkersForIzd-Tbody">
            <tr
              v-for="(work, inx) of state.komplect"
              :key="inx"
              class="td-row"
              :data-testid="`ModalWorkersForIzd-Tbody-Work${work.id}`"
            >
              <td
                class="center"
                :data-testid="`ModalWorkersForIzd-Tbody-Name${work.id}`"
              >
                {{ inx + 1 }}
              </td>
              <td
                class="center"
                :data-testid="`ModalWorkersForIzd-Tbody-NumberOrder${work.id}`"
              >
                {{ work?.stock_order?.number_order }}
              </td>
              <td
                class="center"
                :data-testid="`ModalWorkersForIzd-Tbody-DateOrder${work.id}`"
              >
                {{
                  work?.stock_order?.date_order
                    ? dateToFormat(work?.stock_order?.date_order)
                    : '-'
                }}
              </td>
              <td
                class="center"
                :data-testid="`ModalWorkersForIzd-Tbody-MakeOrder${work.id}`"
              >
                >
                {{ work.count_create }}
              </td>
              <td
                class="center"
                :data-testid="`ModalWorkersForIzd-Tbody-Exercise${work.id}`"
              >
                <input
                  style="width: 40px"
                  :min="work.count_create"
                  v-model="work.count_shipments"
                  @keyup.enter="
                    e =>
                      changeKolShipments(
                        (e.target as HTMLInputElement).value,
                        inx
                      )
                  "
                  :data-testid="`ModalWorkersForIzd-Tbody-ExerciseInput${work.id}`"
                />
              </td>
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
                :data-testid="`ModalWorkersForIzd-Tbody-Arxiv${work.id}`"
              >
                <p
                  class="checkbox_block_del"
                  @click="delPos(work)"
                  :data-testid="`ModalWorkersForIzd-Tbody-ArxivParagraph${work.id}`"
                ></p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
  -->
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка Склад => Сборки
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюс в колонке Редактировать" => "сборки"
 */
import { showMessage } from '@/utils/';
import { dateToFormat, StockOrderType } from '@sep-erp-server/zod-shared';
import { reactive, onMounted } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalWorkersForIzdProps } from '@/components/Sclad/interfaces/interfaces';
import ModalLoader from '@/UI/ModalLoader.vue';

const stockOrderStore = useStockOrderStore();

// const emits = defineEmits<IModalWorkersForIzdEmits>();
const props = withDefaults(defineProps<IModalWorkersForIzdProps>(), {});

const state = reactive({
  komplect: [],
  loader: false,
  shipments_kolvo: 0,
  create_kolvo: 0,
  type: '', // ass || metall
  work: null
});

const delPos = async pos => {
  if (!pos?.id) return false;
  state.loader = true;

  const res = await stockOrderStore.fetchStockOrderItemDelete(pos.id);

  state.loader = false;
  if (res) {
    state.komplect = state.komplect.filter(el => el.id !== pos.id);
    return showMessage('', 'Заказ склада перенесен в архив', 's');
  } else showMessage('', 'Произошла ошибка', 'e');
};

const changeKolShipments = async (val, inx) => {
  const newShipmentsCount = Number(val);
  if (isNaN(newShipmentsCount))
    return showMessage('', 'Должно быть числом', 'w');

  if (newShipmentsCount < state.komplect[inx]?.count_create) {
    state.komplect[inx].count_shipments = state.komplect[inx].count_create;
    return showMessage(
      '',
      'Число не может быть меньше уже сделанных по заказу',
      'w'
    );
  }

  state.loader = true;
  const _id = state.komplect[inx].id;

  state.komplect[inx].count_shipments = newShipmentsCount;

  const data = {
    countShipments: newShipmentsCount,
    description: state.komplect[inx].description,
    id: _id
  };

  const res = await stockOrderStore.fetchUpdateStockOrderItem(data);

  res
    ? showMessage('', 'Успешно. Изменения приняты.', 's')
    : showMessage('', 'Произошла ошибка при изменении', 'e');

  state.loader = false;
};

const closeModal = (): void => {
  emits('unmount-close');
};

onMounted(async () => {
  state.work = null;
  if (props.ass) {
    state.work = props.ass;
    state.type = props.ass.type_izd;
  } else {
    state.work = props.metall;
    state.type = 'metall';
  }

  if (!state.work || !props.izd?.id) return closeModal();

  state.komplect = await stockOrderStore.fetchStockOrderByObject({
    entityId: props.izd.id,
    typeObject: state.type
  });

  for (const item of state.komplect) {
    state.shipments_kolvo += item.count_shipments;
    state.create_kolvo += item.count_create;
  }
});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block * {
  margin: 3px;
}
input[type='number'] {
  width: 100px;
}
.block {
  display: flex;
  flex-direction: column;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
.description {
  padding: 0px;
  margin: 0px;
  font-size: 14px;
}
</style>
