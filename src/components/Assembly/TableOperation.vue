<template>
  <div class="body_container">
    <div @scroll="callPagination" class="scroll-table">
      <table id="tablebody">
        <tbody :class="state.css.tbody_header">
          <tr>
            <th id="th1">
              №
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th1')"
                @change="thToggleShow('th1')"
              />
            </th>
            <th id="th2">
              Изображение
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th2')"
                @change="thToggleShow('th2')"
              />
            </th>
            <th id="th3">
              Артикул
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th3')"
                @change="thToggleShow('th3')"
              />
            </th>
            <th id="th4">
              Наименование
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th4')"
                @change="thToggleShow('th4')"
              />
            </th>
            <th id="th5" class="tooltip">
              Кол-во, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th5')"
                @change="thToggleShow('th5')"
              />
              <p class="tooltiptext">
                Нужно собрать | Собрано | Осталось | Передано | Осталось
              </p>
            </th>
            <th id="th6">
              Срок отгрузки
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th6')"
                @change="thToggleShow('th6')"
              />
            </th>
            <th id="th7">
              Заказ
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th7')"
                @change="thToggleShow('th7')"
              />
            </th>
            <th id="th8">
              Операции
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th8')"
                @change="thToggleShow('th8')"
              />
            </th>
            <th id="th9">
              Статус
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th9')"
                @change="thToggleShow('th9')"
              />
            </th>
            <th id="th10">
              Сделано, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th10')"
                @change="thToggleShow('th10')"
              />
            </th>
            <th id="th11">
              Осталось, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th11')"
                @change="thToggleShow('th11')"
              />
            </th>

            <th
              id="th12"
              class="th_showZagParam"
              v-if="!state.showNormTime"
              @click="state.showNormTime = !state.showNormTime"
            >
              <p class="showZagParam tooltip">
                <span class="tooltiptext">Показать Норма времени</span>
              </p>

              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th12')"
                @change="thToggleShow('th12')"
              />
            </th>

            <th
              id="th13"
              v-if="state.showNormTime"
              @click="state.showNormTime = !state.showNormTime"
            >
              Норма времени (подготовительное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th13')"
                @change="thToggleShow('th13')"
              />
            </th>
            <th
              id="th14"
              v-if="state.showNormTime"
              @click="state.showNormTime = !state.showNormTime"
            >
              Норма времени (вспомогательное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th14')"
                @change="thToggleShow('th14')"
              />
            </th>
            <th
              id="th15"
              v-if="state.showNormTime"
              @click="state.showNormTime = !state.showNormTime"
            >
              Норма времени (основное), шт

              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th15')"
                @change="thToggleShow('th15')"
              />
            </th>
            <th id="th16">
              Дата исполнения
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th16')"
                @change="thToggleShow('th16')"
              />
            </th>
            <th id="th17">
              Кол-во сделано
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th17')"
                @change="thToggleShow('th17')"
              />
            </th>
            <th id="th18">
              Исполнитель
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th18')"
                @change="thToggleShow('th18')"
              />
            </th>
            <th id="th19">
              Примечание
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th19')"
                @change="thToggleShow('th19')"
              />
            </th>
            <th id="th20">
              Отметка
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th20')"
                @change="thToggleShow('th20')"
              />
            </th>
          </tr>
          <tr id="search_th">
            <th colspan="7">
              <Search
                :placeholder="'Поиск по Артиклу и Наименованию'"
                @unmount="keySearch"
              />
            </th>
            <th colspan="20"></th>
          </tr>
        </tbody>
        <tbody v-for="(ass, inx) of state.getAssembles" :key="ass">
          <tr
            :class="
              ass.entity.ban || ass.ban === true ? 'delete_operation' : ''
            "
            @click="setObject(ass)"
          >
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th1"
              class="center"
            >
              {{ inx + 1 }}
            </td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th2"
              class="center"
            >
              <img
                v-if="ass?.entity?.ava_path"
                width="100"
                height="100"
                :src="state.pathCDN + ass?.entity?.ava_path"
                alt=""
              />
              <img
                v-else
                width="100"
                height="100"
                src="@/assets/img/not_fount_img.jpg"
                alt=""
              />
            </td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th3"
            >
              {{ ass.entity ? ass.entity.articl : 'Нет детали' }}
            </td>
            <td
              id="th4"
              class="td-row"
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              @click="openObject(ass.entity, ass.type_izd)"
            >
              {{ ass.entity ? ass.entity.name : 'Нет детали' }}
            </td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th5"
              class="center"
            >
              {{ actualShipments(ass) }}
            </td>
            <!-- Кол-во, шт -->
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th6"
              class="center"
            >
              {{ returnDateShipments(ass) }}
            </td>
            <!-- Актуальная дата -->
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th7"
              class="center"
            >
              <img
                src="@/assets/img/link.jpg"
                v-if="ass.entity"
                @click="returnShipmentsDateModal(ass)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Заказ -->
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th8"
              class="center"
            >
              <p>{{ showOperationLength(ass) }}</p>
              <img
                src="@/assets/img/link.jpg"
                @click="openOperationPath(ass)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Операции -->
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th9"
              v-if="ass.kolvo_shipments - returnKolvoCreates(ass) <= 0"
              class="success_operation center"
            >
              {{ returnStatus(ass) }}
            </td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th9"
              v-else-if="returnKolvoCreates(ass) > 0"
              class="process_operation center"
            >
              {{ returnStatus(ass) }}
            </td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th9"
              v-else
              class="work_operation center"
            >
              {{ returnStatus(ass) }}
            </td>
            <!-- Статус -->
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th10"
              class="center"
            >
              {{ returnKolvoCreates(ass) }}
            </td>
            <!-- Сделано шт. -->
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th11"
              class="center"
            >
              {{ returnFloor(ass.kolvo_shipments - returnKolvoCreates(ass)) }}
            </td>
            <!-- Осталось шт. -->
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th12"
              v-if="!state.showNormTime"
            ></td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th13"
              class="center"
              v-if="state.showNormTime"
            >
              {{ getTime(ass.current)?.pt || 0 }}
            </td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th14"
              class="center"
              v-if="state.showNormTime"
            >
              {{ getTime(ass.current)?.ht || 0 }}
            </td>
            <td
              :rowspan="
                ass?.current?.marks?.length
                  ? ass?.current?.marks?.length + 2
                  : 1
              "
              id="th15"
              class="center"
              v-if="state.showNormTime"
            >
              {{ getTime(ass.current)?.mt || 0 }}
            </td>
            <td
              v-if="!ass?.current?.marks?.length"
              :colspan="5"
              id="th16"
              class="center hover"
              @click="addMark(ass)"
            >
              <unicon name="pen" fill="black" width="20" />
            </td>
          </tr>
          <tr v-for="mark of ass?.current?.marks" :key="mark.id">
            <td class="center" id="th17">{{ mark.date_build }}</td>
            <!-- Дата исполнения -->
            <td class="center" id="th18">{{ mark.kol }}</td>
            <!-- Дата исполнения -->
            <td class="center" id="th19">{{ getUserById(mark.user_id) }}</td>
            <!-- Дата исполнения -->
            <td class="center" id="th20">
              <img
                src="@/assets/img/link.jpg"
                @click="openDescription(ass.description)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Дата исполнения -->
            <td id="th16" class="center hover" @click="addMark(ass)">
              <unicon name="pen" fill="black" width="20" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalDescription
      v-if="state.description"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalMark
      v-if="state.mark_data"
      :key="state.mark_key"
      :parametrs="state.mark_data"
      :type_izd="'cb'"
      @unmount="unmount_marks"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :izd="state.izdForSchipment"
    />
    <ModalProduct
      :id="state.parametrs_obj"
      :key="state.modal_product_key"
      v-if="state.modal_product_key"
    />
    <ModalCbed
      :id="state.parametrs_obj"
      :key="state.modal_cbed_key"
      v-if="state.modal_cbed_key"
    />
    <ModalOperationPath
      @unmount="unmount_operation_path"
      :assembleId="state.assemble_props.id"
      v-if="state.keyOperationPathModal"
      :key="state.keyOperationPathModal"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { moreMinusNum } from '@/js/methods';
import { OperationTime, returnKolvoCreate } from '@/js/operation';
import ModalMark from '@/components/Sclad/ModalMark';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { showMessage } from '@/js/';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { AssembleStatus } from '@/lib/assembly/assembly.enum';
import { usePrintTable } from '@/extensions/use-print-table';
import { onBeforeMount, reactive, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { dateToFormat } from '@/js';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { handleScroll } from '@/js/pagination';

const usersStore = useUsersStore();
const router = useRouter();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();

const emit = defineEmits(['unmount_clear_filters']);

const props = defineProps({
  parentData: {
    type: Object as () => {
      parentType: string | null;
      parentId: number | null;
    },
    default: () => ({
      parentType: null,
      parentId: null
    })
  },
  selectStatusOperation: {
    type: String as () => AssembleStatus,
    default: AssembleStatus.all
  },

  starting_print: {
    type: Boolean,
    default: false
  },
  type_operation_id: { type: String }
});

const { showOrHiddenTh, thToggleShow } = usePrintTable([
  'th8',
  'th9',
  'th12',
  'th14'
]);

const state = reactive({
  loader: true,

  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),
  descriptionKey: random(1, 999),
  description: '',

  mark_key: random(1, 999),
  mark_data: null,
  shipmentKey: null,

  showNormTime: false,

  izdForSchipment: null,
  beforesOperations: [],

  selectStatusOperationFromProps: AssembleStatus.all,
  isScrolling: false,
  currentPage: 0,
  parentDataFromProps: {
    parentType: null,
    parentId: null
  },
  cbedIds: [],
  searchString: '',

  assemblyWorkings: [],
  assembly_set: null,

  modal_cbed_key: null,
  modal_product_key: null,
  parametrs_obj: null,

  assemble_props: null,
  keyOperationPathModal: null,

  css: {
    tbody_header: 'fixed_table_85'
  },
  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  ),
  pathCDN: computed(() => PATH_TO_FILE_CDN)
});

watch(
  () => props.parentData,
  async newVal => {
    state.loader = true;
    state.cbedIds = [];
    assembleStore.clearAssemble();
    clearPaginationData();
    state.parentDataFromProps = newVal;
    await initialAssembleTypeOperation();
    state.loader = false;
  }
);

watch(
  () => props.selectStatusOperation,
  async newVal => {
    assembleStore.clearAssemble();
    state.selectStatusOperationFromProps = newVal;
    state.currentPage = 0;
    state.searchString = '';
    await initialAssembleTypeOperation();
  }
);
const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};
const unmount_marks = res => {
  if (res === 'closed') return false;
  if (res) {
    if (state.assembly_set && state.assembly_set?.marks)
      state.assembly_set?.marks.push(res);

    assembleStore.addMarksForAssembly(res);
    showMessage('', 'Отметка о выполнении успешно создана', 's');
  } else showMessage('', 'Произошла ошибка при обработки запроса', 'e');
};

const setObject = ass => {
  state.assembly_set = ass;
};

const keySearch = async str => {
  state.loader = true;
  emit('unmount_clear_filters');
  clearPaginationData();
  state.searchString = str;
  await initialAssembleTypeOperation();
  state.loader = false;
};

const returnDateShipments = ass => {
  const shipments = ass?.entity?.shipments;

  if (!shipments?.length) return '-';
  return dateToFormat(shipments[0]?.date_shipments);
};

const openObject = (cbed, type) => {
  if (!cbed || !cbed.id) return showMessage('', 'Нет детали!', 'w');

  state.parametrs_obj = cbed.id;
  if (type === 'cbed') state.modal_cbed_key = random(1, 999);
  else state.modal_product_key = random(1, 999);
};

const openDescription = description => {
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const getTime = operation => {
  if (!operation) {
    showMessage('', 'Нет оп =>ераций', 'w');
    return null;
  }
  const ot = new OperationTime(operation);
  return ot;
};

const returnStatus = ass => {
  const count_shipments = ass.kolvo_shipments;
  const count_create = returnKolvoCreates(ass.current);

  if (count_shipments - count_create <= 0) return 'Готово';
  if (count_create) return 'Выполняется';
  else return 'В работе';
};

const returnKolvoCreates = (operation, brak = false) => {
  if (!operation) {
    showMessage('', 'Нет операций', 'w');
    return 0;
  }
  return returnKolvoCreate(operation, brak);
};

const returnFloor = number => {
  return number < 0 ? 0 : number;
};

const returnShipmentsDateModal = ass => {
  if (!ass?.entity?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);
  state.izdForSchipment = { izd: ass.entity, type: ass.type_izd };
};

const addMark = ass => {
  state.mark_data = ass;
  state.mark_key = random(1, 999);
};

// return 1 из 13
const showOperationLength = obj => {
  return obj?.tech_process?.operations?.length || 0;
};

const openOperationPath = assemble => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assemble_props = assemble;
  state.keyOperationPathModal = random(1, 999);
};

const actualShipments = ({ kolvo_shipments, kolvo_create }) => {
  return moreMinusNum(kolvo_shipments - kolvo_create);
};

const getUserById = user_Id => {
  for (const user of state.getUsers) {
    if (user.id == user_Id) return user.login;
  }
  return '-';
};

const clearAllAssembly = async (data?: { cbedIds?: number[] }) => {
  assembleStore.clearAssemble();
  state.loader = true;
  state.parentDataFromProps = {
    parentType: null,
    parentId: null
  };
  state.cbedIds = data?.cbedIds?.length ? data.cbedIds : [];
  clearPaginationData();
  await initialAssembleTypeOperation();
  state.loader = false;
};
const changeNormTime = parametr => {
  state.showNormTime = parametr;
};
const changeCss = parametr => {
  state.css.tbody_header = parametr;
};
const initialAssembleTypeOperation = async () => {
  state.loader = true;
  await assembleStore.fetchAllAssembleTypeOperationPagination({
    page: state.currentPage,
    parentData: state.parentDataFromProps,
    cbedIds: state.cbedIds,
    searchString: state.searchString,
    operationId: Number(props.type_operation_id),
    status: state.selectStatusOperationFromProps
  });
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  for (const item of state.getAssembles) {
    state.beforesOperations.push(item.beforesOperationsInfo);
  }

  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};
const clearPaginationData = () => {
  state.selectStatusOperationFromProps = AssembleStatus.all;
  state.currentPage = 0;
  state.searchString = '';
};
const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await initialAssembleTypeOperation();
  state.loader = false;
};

const callPagination = event => {
  handleScroll(
    event,
    paginationFetch,
    state.getAssemblesCount,
    state.getAssembles.length,
    changeScroll,
    state.isScrolling,
    '.scroll-table',
    document
  );
};
onBeforeMount(async () => {
  if (!props.type_operation_id) return router.back();
  state.loader = true;
  clearPaginationData();
  await initialAssembleTypeOperation();
  state.loader = false;
});

defineExpose({
  clearAllAssembly,
  changeNormTime,
  changeCss
});
</script>

<style scoped>
.scroll-table {
  user-select: none;
  width: 100%;
  height: 90vh !important;
  overflow-y: scroll;
}
th {
  word-break: break-all;
}
.params_td {
  padding: 0px;
}
.header_block > p {
  margin: 5px;
}
.header_block label {
  margin: 0px;
  cursor: pointer;
  user-select: none;
}
.last_column {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}
.last_column > span:last-child {
  font-size: 12px;
  margin-top: 5px;
}
.last_column > span:first-child {
  font-size: 14px;
  font-weight: bold;
}
.p_select_header {
  display: flex;
  width: 400px;
  align-items: center;
}
.p_select_header > select {
  width: 100px;
}
.shipments_block {
  width: min-content;
  margin-right: 21px;
}
.body_container {
  display: flex;
}
.select-responsible {
  width: 200px;
}
.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
