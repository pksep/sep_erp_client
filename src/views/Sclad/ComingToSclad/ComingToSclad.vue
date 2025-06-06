<template>
  <BasePage id="coming-to-sclad" class="coming-to-sclad">
    <template #title>
      {{ $t('sclad.warehouse') }}
    </template>

    <template #default>
      <div class="coming-to-sclad__main">
        <div class="coming-to-sclad__filters">
          <YCalendar
            class="coming-to-sclad__calendar"
            is-range
            :range
            @change="handleRange"
          />

          <YFilterTag
            :options="stateComingToSclad.optionsTypeComing"
            :title="`${$t('comingToSclad.filters.provider')}:`"
            class="coming-to-sclad__filter"
            @change="unmountFilter"
          />
        </div>

        <div class="coming-to-sclad__content">
          <div class="coming-to-sclad__table-wrapper">
            <ComingToScladTable
              class="coming-to-sclad__table"
              :waybills="state.getAllWaybills"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <div class="coming-to-sclad__buttons">
            <YButton class="coming-to-sclad__button" @click="handlePrint">
              <template #left-icon>
                <YIcon
                  class="coming-to-sclad__icon"
                  width="16"
                  height="16"
                  name="printer"
                />
              </template>

              <template #default>
                {{ $t('comingToSclad.buttons.print') }}
              </template>
            </YButton>

            <YButton class="coming-to-sclad__button" @click="handleComing">
              {{ $t('comingToSclad.buttons.parish') }}
            </YButton>
          </div>
        </div>
      </div>
    </template>
  </BasePage>
  <div>
    <h3 data-testid="ComingToSclad-Title-Coming">
      Приход на склад от поставщика и производства
    </h3>
    <div>
      <div class="block header_block">
        <DatePicterRange
          data-testid="ComingToSclad-DatePicterRange-DateRangePicker"
          :fromTodayTime="true"
          v-if="!state.loader"
        />
      </div>
    </div>
    <div style="width: fit-content">
      <div class="table-scroll" @scroll="callPagination">
        <table>
          <tbody class="fixed_table">
            <tr>
              <th data-testid="ComingToSclad-TableHeader-Number">№</th>
              <th data-testid="ComingToSclad-TableHeader-WaybillNumber">
                № Накладной
              </th>
              <th data-testid="ComingToSclad-TableHeader-ArrivalDate">
                Дата прихода
              </th>
              <th data-testid="ComingToSclad-TableHeader-OrderNumber">
                № Заказа
              </th>
              <th data-testid="ComingToSclad-TableHeader-Supplier">
                Поставщик
              </th>
              <th data-testid="ComingToSclad-TableHeader-Basis">Основание</th>
              <th data-testid="ComingToSclad-TableHeader-Amount">
                Сумма, руб.
              </th>
              <th data-testid="ComingToSclad-TableHeader-Note">Примечание</th>
              <th data-testid="ComingToSclad-TableHeader-MoreDetails">
                Подробнее
              </th>
            </tr>
            <tr data-testid="ComingToSclad-TableHeader-SearchRow">
              <td colspan="1" data-testid="ComingToSclad-TableHeader-Search">
                Поиск:
              </td>
              <td colspan="8">
                <Search
                  data-testid="ComingToSclad-Search-SearchInput"
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                />
              </td>
            </tr>
          </tbody>
          <tbody>
            <tr
              :class="{ 'td-row': true }"
              v-for="(waybill, inx) of state.getAllWaybills"
              @dblclick="
                e =>
                  selectOrder(waybill, (e.target as HTMLElement).parentElement)
              "
              :key="waybill.id"
              :data-testid="`ComingToSclad-TableRow-Waybill${waybill.id}`"
            >
              <td class="center" data-testid="ComingToSclad-TableCell-Number">
                {{ inx + 1 }}
              </td>
              <td data-testid="ComingToSclad-TableCell-WaybillNumber">
                {{ waybill.name }}
              </td>
              <td data-testid="ComingToSclad-TableCell-ArrivalDate">
                {{
                  new Date(waybill.createdAt)
                    .toLocaleString('ru-RU')
                    .split(',')[0]
                }}
              </td>
              <td data-testid="ComingToSclad-TableCell-OrderNumber">
                {{ waybill.name }}
              </td>
              <td
                v-if="
                  waybill.type_сoming != 'Металлообработка' &&
                  waybill.type_сoming != 'Сборка'
                "
                data-testid="ComingToSclad-TableCell-Supplier"
              >
                {{ waybill.provider?.name || 'Склад' }}
              </td>
              <td v-else data-testid="ComingToSclad-TableCell-Basis">
                {{
                  waybill.type_сoming == 'Металлообработка'
                    ? 'Металлообработка'
                    : 'Сборка'
                }}
              </td>
              <td
                @click="openCheck(waybill.documents)"
                class="select_span_href"
                data-testid="ComingToSclad-TableCell-Documents"
              >
                {{ waybill.documents.length ? waybill.documents[0].name : '' }}
              </td>
              <!-- Основание -->
              <td class="center" data-testid="ComingToSclad-TableCell-Amount">
                {{ getAllSum(waybill.product) }}
              </td>
              <td
                @click="OpenDescription(waybill.description)"
                class="center"
                data-testid="ComingToSclad-TableCell-Note"
              >
                <img src="@/assets/img/link.jpg" class="link_img" alt="Show" />
              </td>
              <td
                class="center tooltip"
                @mouseenter="
                  event => {
                    getDetals(event, waybill);
                  }
                "
                data-testid="ComingToSclad-TableCell-MoreDetails"
              >
                <div
                  class="tooltiptext"
                  :style="{
                    left: `${state.left}`,
                    top: `${state.top}`,
                    bottom: `${state.bottom}`
                  }"
                >
                  <table>
                    <thead>
                      <tr>
                        <th
                          data-testid="ComingToSclad-TooltipHeader-Designation"
                        >
                          Обозначение
                        </th>
                        <th data-testid="ComingToSclad-TooltipHeader-Name">
                          Наименование
                        </th>
                        <th data-testid="ComingToSclad-TooltipHeader-Unit">
                          ЕИ
                        </th>
                        <th data-testid="ComingToSclad-TooltipHeader-Quantity">
                          Кол-во
                        </th>
                        <th
                          data-testid="ComingToSclad-TooltipHeader-Description"
                        >
                          Примечание
                        </th>
                        <th data-testid="ComingToSclad-TooltipHeader-Sum">
                          Сумма
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="prod of state.detals_order"
                        :key="prod"
                        class="td-row"
                        :data-testid="`ComingToSclad-TooltipRow-Detail${prod.id}`"
                      >
                        <td data-testid="ComingToSclad-TooltipCell-Designation">
                          {{ prod.designation || prod.art }}
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-Name">
                          {{ prod.name }}
                          <DiscontinuedIcon v-if="prod.discontinued" />
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-Unit">
                          <span :value="1" v-if="prod.units_type == 1">шт</span>
                          <span :value="2" v-if="prod.units_type == 2">л</span>
                          <span :value="3" v-if="prod.units_type == 3">кг</span>
                          <span :value="4" v-if="prod.units_type == 4">м</span>
                          <span :value="5" v-if="prod.units_type == 5"
                            >м.куб</span
                          >
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-Quantity">
                          {{ prod.kol }}
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-Description">
                          {{ prod.description }}
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-Sum">
                          {{ prod.sum }}
                        </td>
                      </tr>
                      <tr
                        colspan="6"
                        data-testid="ComingToSclad-TooltipRow-TotalAmount"
                      >
                        <td colspan="6">
                          Общая сумма:
                          {{
                            state.detals_order[0]?.kol
                              ? Number(state.detals_order[0].kol) *
                                Number(state.detals_order[0].sum)
                              : 0
                          }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img src="@/assets/img/link.jpg" class="link_img" alt="Show" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small" data-testid="ComingToSclad-Button-Print">
          Печать
        </button>
        <button
          class="btn-small btn-add"
          v-if="state.hasAcess"
          @click="startComing"
          data-testid="ComingToSclad-Button-MakeComing"
        >
          Создать Приход
        </button>
      </div>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ComingToSclad-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalDescription
      :open="state.isShowdescription"
      @unmount-close="unmount_description"
      :parametrs="state.description"
      :data-testid="`ComingToSclad-Modal-Description${state.key_description}`"
    />
    <ModalComing
      :key="state.key_coming"
      v-if="state.show_coming"
      :parametrs="state.parametrs"
      @unmount="unmount_waybill"
      :data-testid="`ComingToSclad-Modal-Waybill${state.show_coming}`"
    />
    <ModalUpComing
      :open="state.isShowWaybillModal"
      :order="state.order"
      @unmount="unmount_waybill"
      @unmount-close="unmountCloseUpComing"
      :data-testid="`ComingToSclad-Modal-UpdateComing${state.key_up_coming}`"
    />

    <ModalComingNew
      :open="state.isShowComingModal"
      @unmount-close="unmountCloseComing"
    />

    <Loader v-if="state.loader" data-testid="ComingToSclad-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing';
import { eSelectSpan, WaybilTypeComingEnums } from '@sep-erp-server/zod-shared';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing';
import DatePicterRange from '@/UI/DatePicterRange';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { reactive, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useWaybillsStore } from '@/stores/waybills';
import BasePage from '@/components/BasePage/BasePage.vue';
import ComingToScladTable from '@/components/Sclad/ComingToSclad/ComingToScladTable.vue';
import useComingToSclad from '@/components/Sclad/ComingToSclad/extensions/use-coming-to-sclad';
import { printFromHtml } from '@/utils/print/print-from-html';
import ModalComingNew from '@/components/Sclad/ComingToSclad/ModalComingNew.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const waybillsStore = useWaybillsStore();
const authStore = useAuthStore();

const {
  range,
  handleRange,
  fetchWaybill,
  callPagination,
  state: stateComingToSclad,
  handleChangeTypeComing
} = useComingToSclad({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive({
  searchStr: '',
  currentPage: 0,
  range: null,
  isScrolling: false,

  top: '100%',
  left: '-5%',
  bottom: 'auto',

  isShowWaybillModal: false,
  isShowComingModal: false,

  detals_order: [],
  span: null,
  order: null,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  description: '',
  isShowdescription: false,
  key_description: random(1, 999),

  key_coming: random(1, 999),
  show_coming: false,

  loader: false,
  parametrs: 0,
  key_up_coming: null,
  getAllWaybills: computed(() => waybillsStore.getAllWaybills),
  getAllWaybillsCount: computed(() => waybillsStore.getAllWaybillsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'receiptsWarehouseForSuppliersAndProduction',
      true
    )
  )
});

const unmountSearch = (value: string): void => {
  stateComingToSclad.searchString = value;
};

const unmountFilter = (value: WaybilTypeComingEnums[]): void => {
  if (value.length !== 0) {
    handleChangeTypeComing(value[0]);
  } else {
    handleChangeTypeComing(null);
  }
};

const unmountCloseUpComing = (): void => {
  state.isShowWaybillModal = false;
};

const unmountCloseComing = (): void => {
  state.isShowComingModal = false;
};

const handlePrint = (): void => {
  printFromHtml('#coming-to-sclad', {
    changesStyles: {
      '.coming-to-sclad__table': {
        'max-height': 'none'
      }
    }
  });
};

const handleComing = (): void => {
  state.isShowComingModal = true;
};

const unmount_waybill = async res => {
  state.loader = true;
  state.isShowWaybillModal = false;
  if (res && res?.action_type && res.action_type == 'del')
    waybillsStore.removeWaybillById(res.id);
  state.loader = false;
};

const unmount_description = () => {
  state.isShowdescription = false;
  state.description = '';
};

const getDetals = (event, order) => {
  if (!order.product) return false;

  try {
    const prod = order.product;
    state.detals_order = prod;

    const target = event.target;
    const parentTr = target.parentElement;
    const parentTable = parentTr.parentElement;

    const chilrenTr = parentTable.children;

    const index = Array.prototype.indexOf.call(chilrenTr, parentTr);
    if (index > 4) {
      state.top = 'auto';
      state.bottom = '100%';
    } else {
      state.top = '100%';
      state.bottom = 'auto';
    }
    state.left = '-5%';
  } catch (e) {
    console.error(e);
  }
};

const getAllSum = product => {
  if (!product) return 0;

  try {
    let count = 0;
    const pars = product;
    for (const prod of pars) {
      count = count + Number(prod.kol) * Number(prod.sum);
    }
    return count;
  } catch (e) {
    console.error(e);
  }
};

const selectOrder = (order, span) => {
  state.order = order;
  state.isShowWaybillModal = true;
  state.key_up_coming = random(1, 999);
  state.span = eSelectSpan(state.span, span);
};

const openCheck = documents => {
  if (!documents || documents.length == 0) return 0;
  state.itemFiles = documents[0];
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const OpenDescription = val => {
  state.isShowdescription = true;
  state.description = val;
  state.key_description = random(1, 999);
};

const startComing = () => {
  state.parametrs = state.getAllWaybills.length;
  state.key_coming = random(1, 999);
  state.show_coming = true;
};

onMounted(async () => {
  waybillsStore.clearWaybill();
  await fetchWaybill();
});

onUnmounted(() => {
  waybillsStore.clearWaybill();
});
</script>

<style scoped>
.table-scroll {
  max-height: 660px;
  height: calc(100vh - 300px);
  overflow: auto;
}

.coming-to-sclad__content,
.coming-to-sclad__main {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.coming-to-sclad__content {
  max-width: 1251px;
}

.coming-to-sclad__filters {
  display: flex;
  gap: 10px;
}

:deep(.coming-to-sclad__calendar button button) {
  padding: 0;
  min-height: auto;
}

.coming-to-sclad__filter {
  width: 200px;
}

.coming-to-sclad__table-wrapper {
  padding: 10px;
  border-radius: 10px;

  background-color: var(--white);
}

.coming-to-sclad__table {
  max-height: calc(100vh - 300px);
}

.coming-to-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 3px 10px 10px;
}

.coming-to-sclad__buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

button.coming-to-sclad__button {
  padding: 8px 13px;
}
</style>
