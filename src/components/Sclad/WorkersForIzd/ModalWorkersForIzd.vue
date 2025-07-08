<template>
  <TemplateRightModal
    v-bind="props"
    :is-active-action="isCanSave"
    class="modal-workers-for-izd"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-action="unmountSave"
  >
    <template #title>Редактирование</template>

    <template #default>
      <div class="modal-workers-for-izd__content">
        <div class="modal-workers-for-izd__info">
          <div class="modal-workers-for-izd__label">
            <div class="modal-workers-for-izd__label-title">Всего заказано</div>

            <div class="modal-workers-for-izd__label-value">
              {{ stateNew.shipmentsCount }}
            </div>
          </div>

          <div class="modal-workers-for-izd__label">
            <div class="modal-workers-for-izd__label-title">Всего сделано</div>

            <div class="modal-workers-for-izd__label-value">
              {{ stateNew.createCount }}
            </div>
          </div>

          <div class="modal-workers-for-izd__label">
            <div class="modal-workers-for-izd__label-title">Обозначение</div>

            <div class="modal-workers-for-izd__label-value">
              {{ props.izd?.designation }}
            </div>

            <YTooltip
              class="modal-workers-for-izd__tooltip"
              hint="Копировать"
              position="top-right"
            >
              <YIcon
                class="modal-workers-for-izd__copy"
                name="copy"
                width="24"
                height="24"
                @click="copyToClipboard(props.izd?.designation)"
              />
            </YTooltip>
          </div>

          <div class="modal-workers-for-izd__label">
            <div class="modal-workers-for-izd__label-title">Наименование</div>

            <div class="modal-workers-for-izd__label-value">
              {{ props.izd?.name }}
            </div>

            <YTooltip
              class="modal-workers-for-izd__tooltip"
              hint="Копировать"
              position="top-right"
            >
              <YIcon
                class="modal-workers-for-izd__copy"
                name="copy"
                width="24"
                height="24"
                @click="copyToClipboard(props.izd?.name)"
              />
            </YTooltip>
          </div>
        </div>

        <div class="modal-workers-for-izd__block">
          <div class="modal-workers-for-izd__block-title">Сборки</div>

          <div class="modal-workers-for-izd__warning">
            <span class="modal-workers-for-izd__attention">*</span>
            Число заказанных не должно быть меньше сделанного по заказу
          </div>

          <WorkersForIzdTable
            :orders="stateTable.items"
            class="modal-workers-for-izd__table"
            @unmount-select="unmountSelect"
            @unmount-change="unmountChange"
          />
        </div>
      </div>
    </template>

    <template #right-buttons>
      <div class="modal-workers-for-izd__buttons">
        <YButton
          class="modal-workers-for-izd__button"
          :disabled="!isCanArchive"
          @click="handleArchiveItems"
        >
          <template #left-icon>
            <YIcon
              class="modal-workers-for-izd__icon"
              name="archive"
              width="16"
              height="16"
            />
          </template>

          <template #default> Архив </template>
        </YButton>
      </div>
    </template>
  </TemplateRightModal>

  <!-- <div class="right-menu-modal" :data-testid="props.dataTestid">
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
  </div> -->
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка Склад => Сборки
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюс в колонке Редактировать" => "сборки"
 */
import {} from '@sep-erp-server/zod-shared';
import { reactive, onMounted, watch, computed } from 'vue';
import {
  IModalWorkersForIzdEmit,
  IModalWorkersForIzdProps
} from '@/components/Sclad/interfaces/interfaces';
import TemplateRightModal from '@/UI/Modal/TemplateRightModal.vue';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import useWorkersForIzdTable from '@/components/Sclad/WorkersForIzd/extensions/use-workers-for-izd-table';
import WorkersForIzdTable from '@/components/Sclad/WorkersForIzd/WorkersForIzdTable.vue';

import { showMessage } from '@/utils';

const {
  fetchWorkersForIzd,
  archiveWorkersForIzd,
  state: stateTable,
  unmountChange,
  handleSave
} = useWorkersForIzdTable({
  decorators: {
    fetch:
      func =>
      async (...args) => {
        try {
          state.loader = true;

          return func(...args);
        } finally {
          state.loader = false;
        }
      }
  }
});

const props = withDefaults(defineProps<IModalWorkersForIzdProps>(), {
  access: false
});
const emit = defineEmits<IModalWorkersForIzdEmit>();

const isCanArchive = computed(
  () => props.access && stateNew.selectedIds.length
);

const isCanSave = computed(() => props.access);

const stateNew = reactive<{
  loader: boolean;
  createCount: number;
  shipmentsCount: number;
  name: string;
  designation: string;
  selectedIds: number[];
}>({
  loader: false,
  createCount: 0,
  shipmentsCount: 0,
  designation: '',
  name: '',
  selectedIds: []
});

const state = reactive({
  komplect: [],
  loader: false,
  shipments_kolvo: 0,
  create_kolvo: 0,
  type: '', // ass || metall
  work: null
});

const unmountClose = (): void => emit('unmount-close');

const unmountSelect = (ids: number[]): void => {
  stateNew.selectedIds = ids;
};

const handleArchiveItems = (): void => {
  archiveWorkersForIzd(stateNew.selectedIds);

  stateNew.selectedIds = [];
};

const unmountSave = async (): Promise<void> => {
  try {
    await handleSave();
    emit('unmount-update', props.izd.id);
    unmountClose();

    showMessage('', 'Заказ склада обновлен', 's');
  } catch (error) {
    showMessage('', error.message, 'e');
  }
};

// const delPos = async pos => {
//   if (!pos?.id) return false;
//   state.loader = true;

//   const res = await stockOrderStore.fetchStockOrderItemDelete(pos.id);

//   state.loader = false;
//   if (res) {
//     state.komplect = state.komplect.filter(el => el.id !== pos.id);
//     return showMessage('', 'Заказ склада перенесен в архив', 's');
//   } else showMessage('', 'Произошла ошибка', 'e');
// };

// const changeKolShipments = async (val, inx) => {
//   const newShipmentsCount = Number(val);
//   if (isNaN(newShipmentsCount))
//     return showMessage('', 'Должно быть числом', 'w');

//   if (newShipmentsCount < state.komplect[inx]?.count_create) {
//     state.komplect[inx].count_shipments = state.komplect[inx].count_create;
//     return showMessage(
//       '',
//       'Число не может быть меньше уже сделанных по заказу',
//       'w'
//     );
//   }

//   state.loader = true;
//   const _id = state.komplect[inx].id;

//   state.komplect[inx].count_shipments = newShipmentsCount;

//   const data = {
//     countShipments: newShipmentsCount,
//     description: state.komplect[inx].description,
//     id: _id
//   };

//   const res = await stockOrderStore.fetchUpdateStockOrderItem(data);

//   res
//     ? showMessage('', 'Успешно. Изменения приняты.', 's')
//     : showMessage('', 'Произошла ошибка при изменении', 'e');

//   state.loader = false;
// };

const init = async (): Promise<void> => {
  state.type = props.type;

  if (!props.izd?.id) return;

  await fetchWorkersForIzd(props.izd.id, props.type);

  for (const item of state.komplect) {
    stateNew.shipmentsCount += item.count_shipments;
    stateNew.createCount += item.count_create;

    // state.shipments_kolvo += item.count_shipments;
    // state.create_kolvo += item.count_create;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      stateNew.createCount = 0;
      stateNew.shipmentsCount = 0;
      stateNew.name = '';
      stateNew.designation = '';
      // state.create_kolvo = 0;
      // state.shipments_kolvo = 0;
    }
  }
);

onMounted(async () => {
  await init();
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

/* ///////////////////////////////////////// */

.modal-workers-for-izd {
  color: var(--black3);
}

.modal-workers-for-izd__block,
.modal-workers-for-izd__content,
.modal-workers-for-izd__info {
  display: flex;
  flex-direction: column;
}

.modal-workers-for-izd__content {
  gap: 20px;
}

.modal-workers-for-izd__block {
  gap: 10px;
}

.modal-workers-for-izd__info {
  gap: 15px;
}

.modal-workers-for-izd__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.modal-workers-for-izd__label-title {
  color: var(--blue1);
}

.modal-workers-for-izd__label-value {
}

.modal-workers-for-izd__tooltip {
}

.modal-workers-for-izd__block-title {
  font-size: 18px;
}

.modal-workers-for-izd__warning {
}

.modal-workers-for-izd__attention {
  color: var(--red6);
}

.modal-workers-for-izd__table {
}
.modal-workers-for-izd__copy {
}

button.modal-workers-for-izd__button {
  gap: 10px;
}
</style>
