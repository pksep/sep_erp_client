<template>
  <YTable class="deficit-complectation-table">
    <template #head>
      <YHeadTableRow class="deficit-complectation-table__head-row">
        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_popover"
          rowspan="2"
        />

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_designation"
          rowspan="2"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_name"
          rowspan="2"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_ei"
          rowspan="2"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_count-per-unit"
          rowspan="2"
        >
          Кол-во на единицу
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_demand"
          rowspan="2"
        >
          Потребность
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_deficit-by-complectation"
          rowspan="2"
        >
          Дефицит по комплектации
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_total-demand"
          rowspan="2"
        >
          Общая потребность на склад
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_total-deficit"
          rowspan="2"
        >
          Общий дефицит
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_on-storage"
          colspan="4"
        >
          На складе
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_status"
          rowspan="2"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_order-on-production"
          rowspan="2"
        >
          Заказано на производство
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_readness"
          rowspan="2"
        >
          Процент готовности
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="deficit-complectation-table__head-row deficit-complectation-table__head-row_sub"
      >
        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_free-count"
          rowspan="2"
        >
          Свободное кол-во
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_count"
          rowspan="2"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_in-kits"
          rowspan="2"
        >
          В наборах
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_pleace"
          rowspan="2"
        >
          Место
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="(items, idx) in state.items" :key="idx">
        <YTableRow class="deficit-complectation-table__row">
          <YTableTd
            class="YTableTd deficit-complectation-table__td deficit-complectation-table__td_title"
            colspan="16"
          >
            <div class="deficit-complectation-table__title">
              {{ items.label }}
            </div>
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="item in items.items"
          :key="`${idx}-${item.id}`"
          class="deficit-complectation-table__row"
        >
          <!-- popover -->
          <YTableTd
            v-if="
              item.type === SpetificationEntityKeys.listCbed ||
              item.type === SpetificationEntityKeys.listDetal
            "
            class="deficit-complectation-table__td"
            @click.stop="togglePopover(`${idx}-${item.id}`, $event)"
          >
            <div class="deficit-complectation-table__wrapper">
              <YPopover
                class="deficit-complectation-table__popover"
                tooltip="Операции"
                :is-show="statePopover.popoverOpen[`${idx}-${item.id}`]"
                :options="item.popover"
                @close="closePopover(`${idx}-${item.id}`)"
                @click.stop="togglePopover(`${idx}-${item.id}`, $event)"
              />
            </div>
          </YTableTd>

          <YTableTd v-else class="deficit-complectation-table__td" />

          <!-- обозначение -->
          <YTableTd class="deficit-complectation-table__td">
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="deficit-complectation-table__td link"
            @click="handleClickName(item)"
          >
            <TableNameCell
              class="deficit-complectation-table"
              :attention="item.attention"
              :discontinued="item.discontinued"
              :description="item.description"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- ЕИ -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.ei }}
          </YTableTd>

          <!-- Кол-во на ед. -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.countPerUnit }}
          </YTableTd>

          <!-- Потребность -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.demand }}
          </YTableTd>

          <!-- Дефицит по комплектации -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.deficitByComplectation }}
          </YTableTd>

          <!-- Общая потребность на склад -->
          <YTableTd class="deficit-complectation-table__td center link">
            {{ item.totalDemand }}
          </YTableTd>

          <!-- Общий дефицит -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.totalDeficit }}
          </YTableTd>

          <!-- свободное кол-во -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.freeCount }}
          </YTableTd>

          <!-- Кол-во -->
          <YTableTd class="deficit-complectation-table__td center link">
            {{ item.count }}
          </YTableTd>

          <!-- В наборах -->
          <YTableTd class="deficit-complectation-table__td center link">
            {{ item.inKits }}
          </YTableTd>

          <!-- Место -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.pleace }}
          </YTableTd>

          <!-- Статус -->
          <YTableTd class="deficit-complectation-table__td">
            <YBadges
              class="deficit-complectation-table__badges"
              disabled
              :text="item.status"
              :type="item.statusType"
            />
          </YTableTd>

          <!-- Заказано на производство -->
          <YTableTd class="deficit-complectation-table__td center">
            {{ item.orderedOnProduction }}
          </YTableTd>

          <!-- Процент готовности -->
          <YTableTd class="deficit-complectation-table__td">
            <div class="deficit-complectation-table__wrapper">
              <TableProgressCell
                class="deficit-complectation-table__progress"
                :percent="item.reandess"
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalCbed
          :open="state.isShowCbedModal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          :open="state.isShowDetalModal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalMaterialInformation
          :open="state.isShowMatertialModal"
          :id="state.selectedId"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkinOperationModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalOperationPath
          :open="state.isShowAssembleOperationModal"
          :assemble-id="state.selectedId"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IDeficitCompectationItem,
  IDeficitCompectationTableProps,
  IDeficitComplectationArrItems,
  IDeficitComplectationItemWithAction
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import usePopover from '@/extensions/popover/use-popover';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import { showMessage } from '@/utils';
import { SpetificationEntityKeys } from '@sep-erp-server/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'DeficitComplectationTable'
});

const { closePopover, togglePopover, state: statePopover } = usePopover();

const props = defineProps<IDeficitCompectationTableProps>();

const state = reactive<{
  items:
    | IDeficitComplectationArrItems<IDeficitComplectationItemWithAction>[]
    | null;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowMatertialModal: boolean;
  isShowMetalloworkinOperationModal: boolean;
  isShowAssembleOperationModal: boolean;
  selectedId: number | null;
}>({
  items: null,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowMatertialModal: false,
  isShowAssembleOperationModal: false,
  isShowMetalloworkinOperationModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowMatertialModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMetalloworkinOperationModal = false;
  state.selectedId = null;
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleClickName = (item: IDeficitComplectationItemWithAction): void => {
  state.selectedId = item.id;
  switch (item.type) {
    case SpetificationEntityKeys.listCbed:
      state.isShowCbedModal = true;
      break;

    case SpetificationEntityKeys.listDetal:
      state.isShowDetalModal = true;
      break;

    case SpetificationEntityKeys.listPokDet:
      state.isShowMatertialModal = true;
      break;

    case SpetificationEntityKeys.materialList:
      state.isShowMatertialModal = true;
      break;

    default:
      break;
  }
};

/**
 * Возвращает элемент с действиями
 * @param item
 */
const getItemWithAction = (
  item: IDeficitCompectationItem
): IDeficitComplectationItemWithAction => {
  return {
    ...item,
    popover: [
      {
        value: 'Операции',
        function: () => {
          if (item.type === SpetificationEntityKeys.listDetal) {
            if (!item.metalloworkingId) {
              showMessage('', 'Деталь не отправлена на сборку', 'i');
              return;
            }

            state.selectedId = item.metalloworkingId;
            state.isShowMetalloworkinOperationModal = true;
          }

          if (item.type === SpetificationEntityKeys.listCbed) {
            if (!item.assembleId) {
              showMessage('', 'Сборка не отправлена на сборку', 'i');
              return;
            }

            state.selectedId = item.assembleId;
            state.isShowAssembleOperationModal = true;
          }
        }
      }
    ]
  };
};

const init = (): void => {
  state.items = props.items.map(item => ({
    label: item.label,
    items: item.items.map(item => getItemWithAction(item))
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.deficit-complectation-table {
  color: var(--black3);
}
.deficit-complectation-table__head-row {
}

.deficit-complectation-table__head-row_sub {
  color: var(--blue1);
}

th.deficit-complectation-table__th {
  line-height: 100%;
  height: 30px;
}

.deficit-complectation-table
  .deficit-complectation-table__head-row_sub
  th.deficit-complectation-table__th {
  height: 50px;
  border-bottom: 0.5px solid transparent;
}

.deficit-complectation-table__head-row_sub
  th.deficit-complectation-table__th:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.deficit-complectation-table__th_popover {
  width: 28px;
}

.deficit-complectation-table__th_designation {
  width: 170px;
}

.deficit-complectation-table__th_name {
  width: 250px;
}

.deficit-complectation-table__th_ei,
.deficit-complectation-table__th_count-per-unit {
  width: 70px;
}

.deficit-complectation-table__th_demand {
  width: 120px;
}

.deficit-complectation-table__th_deficit-by-complectation,
.deficit-complectation-table__th_order-on-production {
  width: 125px;
}

.deficit-complectation-table__th_total-demand {
  width: 110px;
}

.deficit-complectation-table__th_total-deficit {
  width: 90px;
}

.deficit-complectation-table__th_on-storage {
  width: 340px;
}

.deficit-complectation-table__th_status {
  width: 105px;
}

.deficit-complectation-table__th_readness {
  width: 115px;
}

.deficit-complectation-table__th_free-count,
.deficit-complectation-table__th_in-kits {
  width: 90px;
}

.deficit-complectation-table__th_count,
.deficit-complectation-table__th_pleace {
  width: 80px;
}

.deficit-complectation-table__row {
}

.deficit-complectation-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-complectation-table__td_title {
  position: relative;
  color: var(--blue1);
  font-weight: 700;
  font-size: 14px;
}

.deficit-complectation-table__title {
  position: sticky;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.deficit-complectation-table__wrapper {
  display: flex;
  justify-content: center;
}

.deficit-complectation-table__popover {
}

.deficit-complectation-table__badges {
}

.deficit-complectation-table__progress {
}

.link {
}
.center {
}
</style>
