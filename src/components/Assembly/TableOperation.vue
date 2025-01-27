<template>
  <div class="body_container" data-testid="TableOperation-body_container">
    <div
      @scroll="callPagination"
      class="scroll-table"
      :style="{
        height: 100 + state.getAssembles.length * 100 + 'px',
        minHeight: 500 + 'px'
      }"
      data-testid="TableOperation-ScrollContainer"
    >
      <table id="tablebody" data-testid="TableOperation-Table">
        <tbody
          :class="state.css.tbody_header"
          data-testid="TableOperation-TableHeader"
        >
          <tr data-testid="TableOperation-TableHeaderRow">
            <th id="th1" data-testid="TableOperation-Header-Number">
              >>>>>>> REPLACE/Assembly/TableOperation.vue'] Result: The content
              was successfully saved to
              src/components/Assembly/TableOperation.vue. Here is the full,
              updated content of the file that was saved:

              <final_file_content
                path="src/components/Assembly/TableOperation.vue"
              >
                <template>
                  <div
                    class="body_container"
                    data-testid="TableOperation-body_container"
                  >
                    <div
                      @scroll="callPagination"
                      class="scroll-table"
                      :style="{
                        height: 100 + state.getAssembles.length * 100 + 'px',
                        minHeight: 500 + 'px'
                      }"
                      data-testid="TableOperation-ScrollContainer"
                    >
                      <table id="tablebody" data-testid="TableOperation-Table">
                        <tbody
                          :class="state.css.tbody_header"
                          data-testid="TableOperation-TableHeader"
                        >
                          <tr data-testid="TableOperation-TableHeaderRow">
                            <th
                              id="th1"
                              data-testid="TableOperation-Header-Number"
                            >
                              №
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th1')"
                                @change="thToggleShow('th1')"
                                data-testid="TableOperation-Header-Number-Checkbox"
                              />
                            </th>
                            <th
                              id="th2"
                              data-testid="TableOperation-Header-Image"
                            >
                              Изображение
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th2')"
                                @change="thToggleShow('th2')"
                                data-testid="TableOperation-Header-Image-Checkbox"
                              />
                            </th>
                            <th
                              id="th3"
                              data-testid="TableOperation-Header-Article"
                            >
                              Артикул
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th3')"
                                @change="thToggleShow('th3')"
                                data-testid="TableOperation-Header-Article-Checkbox"
                              />
                            </th>
                            <th
                              id="th4"
                              data-testid="TableOperation-Header-Name"
                            >
                              Наименование
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th4')"
                                @change="thToggleShow('th4')"
                                data-testid="TableOperation-Header-Name-Checkbox"
                              />
                            </th>
                            <th
                              id="th5"
                              class="tooltip"
                              data-testid="TableOperation-Header-Quantity"
                            >
                              Кол-во, шт
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th5')"
                                @change="thToggleShow('th5')"
                                data-testid="TableOperation-Header-Quantity-Checkbox"
                              />
                              <p
                                class="tooltiptext"
                                data-testid="TableOperation-Header-Quantity-Tooltip"
                              >
                                Нужно собрать | Собрано | Осталось | Передано |
                                Осталось
                              </p>
                            </th>
                            <th
                              id="th21"
                              data-testid="TableOperation-Header-UrgencyDate"
                            >
                              Дата по срочности
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th21')"
                                @change="thToggleShow('th21')"
                                data-testid="TableOperation-Header-UrgencyDate-Checkbox"
                              />
                            </th>
                            <th
                              id="th6"
                              data-testid="TableOperation-Header-PlanDate"
                            >
                              Дата план. отгрузки
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th6')"
                                @change="thToggleShow('th6')"
                                data-testid="TableOperation-Header-PlanDate-Checkbox"
                              />
                            </th>
                            <th
                              id="th7"
                              data-testid="TableOperation-Header-Order"
                            >
                              Заказ
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th7')"
                                @change="thToggleShow('th7')"
                                data-testid="TableOperation-Header-Order-Checkbox"
                              />
                            </th>
                            <th
                              id="th8"
                              data-testid="TableOperation-Header-Operations"
                            >
                              Операции
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th8')"
                                @change="thToggleShow('th8')"
                                data-testid="TableOperation-Header-Operations-Checkbox"
                              />
                            </th>
                            <th
                              id="th9"
                              data-testid="TableOperation-Header-Status"
                            >
                              Статус
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th9')"
                                @change="thToggleShow('th9')"
                                data-testid="TableOperation-Header-Status-Checkbox"
                              />
                            </th>
                            <th
                              id="th10"
                              data-testid="TableOperation-Header-Done"
                            >
                              Сделано, шт
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th10')"
                                @change="thToggleShow('th10')"
                                data-testid="TableOperation-Header-Done-Checkbox"
                              />
                            </th>
                            <th
                              id="th11"
                              data-testid="TableOperation-Header-Left"
                            >
                              Осталось, шт
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th11')"
                                @change="thToggleShow('th11')"
                                data-testid="TableOperation-Header-Left-Checkbox"
                              />
                            </th>

                            <th
                              id="th12"
                              class="th_showZagParam"
                              v-if="!state.showNormTime"
                              @click="changeShowNormTyime"
                              data-testid="TableOperation-Header-NormTime-Show"
                            >
                              <p class="showZagParam tooltip">
                                <span
                                  class="tooltiptext"
                                  data-testid="TableOperation-Header-NormTime-Show-Tooltip"
                                >
                                  Показать Норма времени
                                </span>
                              </p>

                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th12')"
                                @change="thToggleShow('th12')"
                                data-testid="TableOperation-Header-NormTime-Show-Checkbox"
                              />
                            </th>

                            <th
                              id="th13"
                              v-if="state.showNormTime"
                              @click="changeShowNormTyime"
                              data-testid="TableOperation-Header-NormTime-Preparation"
                            >
                              Норма времени (подготовительное), шт
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th13')"
                                @change="thToggleShow('th13')"
                                data-testid="TableOperation-Header-NormTime-Preparation-Checkbox"
                              />
                            </th>
                            <th
                              id="th14"
                              v-if="state.showNormTime"
                              @click="changeShowNormTyime"
                              data-testid="TableOperation-Header-NormTime-Assistance"
                            >
                              Норма времени (вспомогательное), шт
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th14')"
                                @change="thToggleShow('th14')"
                                data-testid="TableOperation-Header-NormTime-Assistance-Checkbox"
                              />
                            </th>
                            <th
                              id="th15"
                              v-if="state.showNormTime"
                              @click="changeShowNormTyime"
                              data-testid="TableOperation-Header-NormTime-Main"
                            >
                              Норма времени (основное), шт
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th15')"
                                @change="thToggleShow('th15')"
                                data-testid="TableOperation-Header-NormTime-Main-Checkbox"
                              />
                            </th>
                            <th
                              id="th16"
                              data-testid="TableOperation-Header-ExecutionDate"
                            >
                              Дата исполнения
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th16')"
                                @change="thToggleShow('th16')"
                                data-testid="TableOperation-Header-ExecutionDate-Checkbox"
                              />
                            </th>
                            <th
                              id="th17"
                              data-testid="TableOperation-Header-DoneCount"
                            >
                              Кол-во сделано
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th17')"
                                @change="thToggleShow('th17')"
                                data-testid="TableOperation-Header-DoneCount-Checkbox"
                              />
                            </th>
                            <th
                              id="th18"
                              data-testid="TableOperation-Header-Executor"
                            >
                              Исполнитель
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th18')"
                                @change="thToggleShow('th18')"
                                data-testid="TableOperation-Header-Executor-Checkbox"
                              />
                            </th>
                            <th
                              id="th19"
                              data-testid="TableOperation-Header-Note"
                            >
                              Примечание
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th19')"
                                @change="thToggleShow('th19')"
                                data-testid="TableOperation-Header-Note-Checkbox"
                              />
                            </th>
                            <th
                              id="th20"
                              data-testid="TableOperation-Header-Mark"
                            >
                              Отметка
                              <input
                                type="checkbox"
                                id="checbox_th"
                                v-if="props.starting_print"
                                :checked="showOrHiddenTh('th20')"
                                @change="thToggleShow('th20')"
                                data-testid="TableOperation-Header-Mark-Checkbox"
                              />
                            </th>
                          </tr>
                          <tr id="search_th">
                            <th colspan="7">
                              <Search
                                :placeholder="'Поиск по Артиклу и Наименованию'"
                                @unmount="keySearch"
                                data-testid="TableOperation-Search"
                              />
                            </th>
                            <th colspan="20"></th>
                          </tr>
                        </tbody>
                        <tbody
                          v-for="(ass, inx) of state.getAssembles"
                          :key="ass"
                        >
                          <tr
                            :class="
                              ass.entity?.ban || ass?.ban === true
                                ? 'delete_operation'
                                : ''
                            "
                            @click="setObject(ass)"
                          >
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th1"
                              class="center"
                            >
                              {{ inx + 1 }}
                            </td>
                            <td
                              :rowspan="tdRowspan(ass)"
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
                              :rowspan="tdRowspan(ass)"
                              id="th3"
                              class="center"
                            >
                              {{ ass.entity?.designation }}
                            </td>
                            <td
                              id="th4"
                              class="td-row"
                              npo-copy
                              :rowspan="tdRowspan(ass)"
                              @click="openObject(ass.entity, ass.type_izd)"
                            >
                              {{ ass.entity?.name }}
                            </td>
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th5"
                              class="center"
                            >
                              {{
                                moreMinusNum(
                                  ass.kolvo_shipments - ass.kolvo_create
                                )
                              }}
                            </td>
                            <!-- Кол-во, шт -->
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th6"
                              class="center"
                            >
                              {{ returnDateByUrgency(ass) }}
                            </td>
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th6"
                              class="center"
                            >
                              {{ returnDateShipments(ass) }}
                            </td>
                            <!-- Дата план. отгрузки -->
                            <td
                              :rowspan="tdRowspan(ass)"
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
                              :rowspan="tdRowspan(ass)"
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
                              :rowspan="tdRowspan(ass)"
                              id="th9"
                              v-if="
                                ass.kolvo_shipments -
                                  ass.kolvo_create -
                                  ass.current.createCount <=
                                0
                              "
                              class="success_operation center"
                            >
                              {{ returnStatus(ass) }}
                            </td>
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th9"
                              v-else-if="ass.current.createCount > 0"
                              class="process_operation center"
                            >
                              {{ returnStatus(ass) }}
                            </td>
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th9"
                              v-else
                              class="work_operation center"
                            >
                              {{ returnStatus(ass) }}
                            </td>
                            <!-- Статус -->
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th10"
                              class="center"
                            >
                              {{ ass.current.createCount }}
                            </td>
                            <!-- Сделано шт. -->
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th11"
                              class="center"
                            >
                              {{ leftToDoByMarks(ass.current, ass) }}
                            </td>
                            <!-- Осталось шт. -->
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th12"
                              v-if="!state.showNormTime"
                            ></td>
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th13"
                              class="center"
                              v-if="state.showNormTime"
                            >
                              {{ ass.current?.preTime || 0 }}
                            </td>
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th14"
                              class="center"
                              v-if="state.showNormTime"
                            >
                              {{ ass.current?.helperTime || 0 }}
                            </td>
                            <td
                              :rowspan="tdRowspan(ass)"
                              id="th15"
                              class="center"
                              v-if="state.showNormTime"
                            >
                              {{ ass.current?.mainTime || 0 }}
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
                          <tr
                            v-for="mark of ass?.current?.marks"
                            :key="mark.id"
                            :class="{ delete_operation: mark.brak }"
                          >
                            <td class="center" id="th17">
                              {{ mark.date_build }}
                            </td>
                            <!-- Дата исполнения -->
                            <td class="center" id="th18">{{ mark.kol }}</td>
                            <!-- Дата исполнения -->
                            <td class="center" id="th19">
                              {{ getUserById(mark.user_id) }}
                            </td>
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
                            <td
                              id="th16"
                              class="center hover"
                              @click="updateMark(ass, mark)"
                            >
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
                      data-testid="TableOperation-ModalOpenFile"
                    />
                    <ModalDescription
                      v-if="state.descriptionKey"
                      :key="state.descriptionKey"
                      :parametrs="state.description"
                      data-testid="TableOperation-ModalDescription"
                    />

                    <ModalMark
                      v-if="state.selectMarkId"
                      :key="state.markUpdateKey"
                      :update="true"
                      :max-by-complect="state.maxByComplect"
                      :mark-id="state.selectMarkId"
                      @unmount="unmountMarksUpdate"
                      data-testid="TableOperation-ModalMark-Update"
                    />

                    <ModalMark
                      v-if="state.assembleId"
                      :operation-id="state.operationId"
                      :key="state.markKey"
                      :t-operation-id="state.assembleTOId"
                      :id="state.assembleId"
                      :max-by-complect="state.maxByComplect"
                      :type-izd="ProductionOperationType.assembly"
                      @unmount="unmountMarks"
                      data-testid="TableOperation-ModalMark-Create"
                    />

                    <ModalShipmentsToIzed
                      v-if="state.shipmentKey"
                      :key="state.shipmentKey"
                      :id="state.idForSchipment"
                      :type="state.typeForShipment"
                      data-testid="TableOperation-ModalShipmentsToIzed"
                    />
                    <ModalProduct
                      :id="state.parametrsObj"
                      :key="state.modalProductKey"
                      v-if="state.modalProductKey"
                      data-testid="TableOperation-ModalProduct"
                    />
                    <ModalCbed
                      :id="state.parametrsObj"
                      :key="state.modalCbedKey"
                      v-if="state.modalCbedKey"
                      data-testid="TableOperation-ModalCbed"
                    />
                    <ModalOperationPath
                      @unmount="unmount_operation_path"
                      :assemble-id="state.assembleProps.id"
                      v-if="state.keyOperationPathModal"
                      :key="state.keyOperationPathModal"
                      data-testid="TableOperation-ModalOperationPath"
                    />

                    <Loader
                      v-if="state.loader"
                      data-testid="TableOperation-Loader"
                    />
                  </div>
                </template>

                <script setup lang="ts">
                  import { random } from 'lodash';
                  import { PATH_TO_FILE_CDN } from '@/utils/path';
                  import ModalMark from '@/components/Sclad/ModalMark';
                  import { handleScroll } from '@/utils/pagination';
                  import {
                    dateToFormat,
                    EntityTypes,
                    ModelMarks,
                    ProductionOperationType
                  } from '@sep-erp-server/zod-shared';
                  import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
                  import { showMessage } from '@/utils/';
                  import ModalCbed from '@/components/CbEd/ModalCbed';
                  import ModalDescription from '@/UI/ModalDescription';
                  import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
                  import ModalProduct from '@/components/BaseProduct/ModalProduct';
                  import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
                  import { usePrintTable } from '@/extensions/use-print-table';
                  import { onBeforeMount, reactive, computed, watch } from 'vue';
                  import { useRouter } from 'vue-router';
                  import { useAssembleStore } from '@/stores/assemble';
                  import { useAuthStore } from '@/stores/auth';
                  import { useUsersStore } from '@/stores/users';
                  import { ITableOperationProps } from '@/components/Assembly/interfaces/interfaces';

                  import {
                    AssembleStatus,
                    moreMinusNum,
                    compareShipmentWorkingDate,
                    leftToDoByMarks
                  } from '@sep-4erp-server/zod-shared';

                  const usersStore = useUsersStore();
                  const router = useRouter();
                  const authStore = useAuthStore();
                  const assembleStore = useAssembleStore();

                  const emit = defineEmits(['unmount_clear_filters']);
                  const props = withDefaults(defineProps<ITableOperationProps>(), {
                    parentData: () => ({
                      parentType: null,
                      isAssembly: false,
                      parentId: null
                    }),
                    selectStatusOperation: () => AssembleStatus.all
                  });

                  const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
                    'th8',
                    'th9',
                    'th12',
                    'th14'
                  ]);

                  const state = reactive({
                    selectMarkId: null,
                    markUpdateKey: null,
                    loader: true,
                    maxByComplect: null,
                    operationId: null,
                    assembleId: null,
                    assembleTOId: null,
                    itemFiles: [],
                    keyWhenModalGenerateFileOpen: random(1, 999),
                    descriptionKey: null,
                    description: '',

                    markKey: random(1, 999),
                    shipmentKey: null,

                    showNormTime: false,

                    idForSchipment: null,
                    typeForShipment: null,
                    selectStatusOperationFromProps: AssembleStatus.all,
                    isScrolling: false,
                    currentPage: 0,
                    parentDataFromProps: {
                      parentType: null,
                      parentId: null
                    },
                    cbedIds: [],
                    productIds: [],
                    searchString: '',

                    assemblyWorkings: [],
                    assemblySet: null,

                    modalCbedKey: null,
                    modalProductKey: null,
                    parametrsObj: null,

                    assembleProps: null,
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
                      state.productIds = [];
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

                  const tdRowspan = (ass): number =>
                    ass?.current?.marks?.length ? ass?.current?.marks?.length + 2 : 1;

                  const unmount_operation_path = async assemble => {
                    if (assemble?.id) {
                      assembleStore.updateProcessAssemble(assemble);
                    }
                  };

                  const unmountMarksUpdate = (res): void => {
                    if (res?.id) {
                      assembleStore.updateOneAssembleMark(res);
                    }
                  };

                  const unmountMarks = (res): void | boolean => {
                    if (res === 'closed') return false;
                    if (res) {
                      assembleStore.addMarksForAssembly(res);
                      showMessage('', 'Отметка о выполнении успешно создана', 's');
                    } else showMessage('', 'Произошла ошибка при обработки запроса', 'e');
                  };

                  const setObject = ass => {
                    state.assemblySet = ass;
                  };

                  const keySearch = async str => {
                    state.loader = true;
                    emit('unmount_clear_filters');
                    assembleStore.clearAssemble();
                    clearPaginationData();
                    state.searchString = str;
                    await initialAssembleTypeOperation();
                    state.loader = false;
                  };

                  const changeShowNormTyime = () => {
                    if (!props.starting_print) state.showNormTime = !state.showNormTime;
                  };

                  const returnDateShipments = ass => {
                    return compareShipmentWorkingDate(ass);
                  };

                  const returnDateByUrgency = (assemble): string =>
                    dateToFormat(assemble.shipment.date_by_urgency);

                  const openObject = (cbed, type) => {
                    if (!cbed || !cbed.id) return showMessage('', 'Нет детали!', 'w');

                    state.parametrsObj = cbed.id;
                    if (type === 'cbed') state.modalCbedKey = random(1, 999);
                    else state.modalProductKey = random(1, 999);
                  };

                  const openDescription = description => {
                    state.descriptionKey = random(1, 999);
                    state.description = description;
                  };

                  const returnStatus = ass => {
                    const countShipments = ass.kolvo_shipments - ass.kolvo_create;
                    const countCreate = ass.current.createCount;

                    if (countShipments - countCreate <= 0) return 'Готово';
                    else if (countCreate) return 'Выполняется';
                    else return 'В работе';
                  };

                  const returnShipmentsDateModal = ass => {
                    if (!ass?.entity?.id) return showMessage('', 'Ошибка', 'e');

                    state.shipmentKey = random(1, 999);

                    state.typeForShipment =
                      ass.type_izd === 'cbed' ? EntityTypes.cbed : EntityTypes.product;
                    state.idForSchipment = ass.entity.id;
                  };

                  const addMark = (ass): void => {
                    if (props.isAssembly && ass.current.idx === 1)
                      return showMessage(
                        '',
                        'Вы не можете обновить вручную данную операцию',
                        'w'
                      );

                    const createdCount = ass.current.marks.reduce((prev, current) => {
                      prev += moreMinusNum(current.kol - current.quantity_shipped);
                    }, 0);

                    if (createdCount >= ass.maxCreateByComplect)
                      return showMessage('', 'Вы не можете добавить отметки о выполнении', 'w');

                    state
                  <th id="th1" data-testid="TableOperation-th1">
                    №
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th1')"
                      @change="thToggleShow('th1')"
                      data-testid="TableOperation-th1-checkbox"
                    />
                  </th>
                  <th id="th2" data-testid="TableOperation-th2">
                    Изображение
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th2')"
                      @change="thToggleShow('th2')"
                      data-testid="TableOperation-th2-checkbox"
                    />
                  </th>
                  <th id="th3" data-testid="TableOperation-th3">
                    Артикул
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th3')"
                      @change="thToggleShow('th3')"
                      data-testid="TableOperation-th3-checkbox"
                    />
                  </th>
                  <th id="th4" data-testid="TableOperation-th4">
                    Наименование
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th4')"
                      @change="thToggleShow('th4')"
                      data-testid="TableOperation-th4-checkbox"
                    />
                  </th>
                  <th id="th5" class="tooltip" data-testid="TableOperation-th5">
                    Кол-во, шт
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th5')"
                      @change="thToggleShow('th5')"
                      data-testid="TableOperation-th5-checkbox"
                    />
                    <p class="tooltiptext" data-testid="TableOperation-th5-tooltiptext">
                      Нужно собрать | Собрано | Осталось | Передано | Осталось
                    </p>
                  </th>
                  <th id="th21" data-testid="TableOperation-th21">
                    Дата по срочности
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th21')"
                      @change="thToggleShow('th21')"
                      data-testid="TableOperation-th21-checkbox"
                    />
                  </th>
                  <th id="th6" data-testid="TableOperation-th6">
                    Дата план. отгрузки
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th6')"
                      @change="thToggleShow('th6')"
                      data-testid="TableOperation-th6-checkbox"
                    />
                  </th>
                  <th id="th7" data-testid="TableOperation-th7">
                    Заказ
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th7')"
                      @change="thToggleShow('th7')"
                      data-testid="TableOperation-th7-checkbox"
                    />
                  </th>
                  <th id="th8" data-testid="TableOperation-th8">
                    Операции
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th8')"
                      @change="thToggleShow('th8')"
                      data-testid="TableOperation-th8-checkbox"
                    />
                  </th>
                  <th id="th9" data-testid="TableOperation-th9">
                    Статус
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th9')"
                      @change="thToggleShow('th9')"
                      data-testid="TableOperation-th9-checkbox"
                    />
                  </th>
                  <th id="th10" data-testid="TableOperation-th10">
                    Сделано, шт
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th10')"
                      @change="thToggleShow('th10')"
                      data-testid="TableOperation-th10-checkbox"
                    />
                  </th>
                  <th id="th11" data-testid="TableOperation-th11">
                    Осталось, шт
                    <input
                      type="checkbox"
                      id="checbox_th"
                      v-if="props.starting_print"
                      :checked="showOrHiddenTh('th11')"
                      @change="thToggleShow('th11')"
                      data-testid="TableOperation-th11-checkbox"
                    />
                  </th>

                              <th
                                id="th12"
                                class="th_showZagParam"
                                v-if="!state.showNormTime"
                                @click="changeShowNormTyime"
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
                                @click="changeShowNormTyime"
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
                                @click="changeShowNormTyime"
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
                                @click="changeShowNormTyime"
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
                                ass.entity?.ban || ass?.ban === true ? 'delete_operation' : ''
                              "
                              @click="setObject(ass)"
                            >
                              <td :rowspan="tdRowspan(ass)" id="th1" class="center">
                                {{ inx + 1 }}
                              </td>
                              <td :rowspan="tdRowspan(ass)" id="th2" class="center">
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
                              <td :rowspan="tdRowspan(ass)" id="th3" npo-copy>
                                {{ ass.entity?.designation }}
                              </td>
                              <td
                                id="th4"
                                class="td-row"
                                npo-copy
                                :rowspan="tdRowspan(ass)"
                                @click="openObject(ass.entity, ass.type_izd)"
                              >
                                {{ ass.entity?.name }}
                              </td>
                              <td :rowspan="tdRowspan(ass)" id="th5" class="center">
                                {{ moreMinusNum(ass.kolvo_shipments - ass.kolvo_create) }}
                              </td>
                              <!-- Кол-во, шт -->
                              <td :rowspan="tdRowspan(ass)" id="th6" class="center">
                                {{ returnDateByUrgency(ass) }}
                              </td>
                              <td :rowspan="tdRowspan(ass)" id="th6" class="center">
                                {{ returnDateShipments(ass) }}
                              </td>
                              <!-- Дата план. отгрузки -->
                              <td :rowspan="tdRowspan(ass)" id="th7" class="center">
                                <img
                                  src="@/assets/img/link.jpg"
                                  v-if="ass.entity"
                                  @click="returnShipmentsDateModal(ass)"
                                  class="link_img"
                                  atl="Показать"
                                />
                              </td>
                              <!-- Заказ -->
                              <td :rowspan="tdRowspan(ass)" id="th8" class="center">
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
                                :rowspan="tdRowspan(ass)"
                                id="th9"
                                v-if="
                                  ass.kolvo_shipments -
                                    ass.kolvo_create -
                                    ass.current.createCount <=
                                  0
                                "
                                class="success_operation center"
                              >
                                {{ returnStatus(ass) }}
                              </td>
                              <td
                                :rowspan="tdRowspan(ass)"
                                id="th9"
                                v-else-if="ass.current.createCount > 0"
                                class="process_operation center"
                              >
                                {{ returnStatus(ass) }}
                              </td>
                              <td
                                :rowspan="tdRowspan(ass)"
                                id="th9"
                                v-else
                                class="work_operation center"
                              >
                                {{ returnStatus(ass) }}
                              </td>
                              <!-- Статус -->
                              <td :rowspan="tdRowspan(ass)" id="th10" class="center">
                                {{ ass.current.createCount }}
                              </td>
                              <!-- Сделано шт. -->
                              <td :rowspan="tdRowspan(ass)" id="th11" class="center">
                                {{ leftToDoByMarks(ass.current, ass) }}
                              </td>
                              <!-- Осталось шт. -->
                              <td
                                :rowspan="tdRowspan(ass)"
                                id="th12"
                                v-if="!state.showNormTime"
                              ></td>
                              <td
                                :rowspan="tdRowspan(ass)"
                                id="th13"
                                class="center"
                                v-if="state.showNormTime"
                              >
                                {{ ass.current?.preTime || 0 }}
                              </td>
                              <td
                                :rowspan="tdRowspan(ass)"
                                id="th14"
                                class="center"
                                v-if="state.showNormTime"
                              >
                                {{ ass.current?.helperTime || 0 }}
                              </td>
                              <td
                                :rowspan="tdRowspan(ass)"
                                id="th15"
                                class="center"
                                v-if="state.showNormTime"
                              >
                                {{ ass.current?.mainTime || 0 }}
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
                            <tr
                              v-for="mark of ass?.current?.marks"
                              :key="mark.id"
                              :class="{ delete_operation: mark.brak }"
                            >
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
                              <td id="th16" class="center hover" @click="updateMark(ass, mark)">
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
                        v-if="state.descriptionKey"
                        :key="state.descriptionKey"
                        :parametrs="state.description"
                      />

                      <ModalMark
                        v-if="state.selectMarkId"
                        :key="state.markUpdateKey"
                        :update="true"
                        :max-by-complect="state.maxByComplect"
                        :mark-id="state.selectMarkId"
                        @unmount="unmountMarksUpdate"
                      />

                      <ModalMark
                        v-if="state.assembleId"
                        :operation-id="state.operationId"
                        :key="state.markKey"
                        :t-operation-id="state.assembleTOId"
                        :id="state.assembleId"
                        :max-by-complect="state.maxByComplect"
                        :type-izd="ProductionOperationType.assembly"
                        @unmount="unmountMarks"
                      />

                      <ModalShipmentsToIzed
                        v-if="state.shipmentKey"
                        :key="state.shipmentKey"
                        :id="state.idForSchipment"
                        :type="state.typeForShipment"
                      />
                      <ModalProduct
                        :id="state.parametrsObj"
                        :key="state.modalProductKey"
                        v-if="state.modalProductKey"
                      />
                      <ModalCbed
                        :id="state.parametrsObj"
                        :key="state.modalCbedKey"
                        v-if="state.modalCbedKey"
                      />
                      <ModalOperationPath
                        @unmount="unmount_operation_path"
                        :assemble-id="state.assembleProps.id"
                        v-if="state.keyOperationPathModal"
                        :key="state.keyOperationPathModal"
                      />

                      <Loader v-if="state.loader" />
                    </div>
                  </template>

                  <script setup lang="ts">
                  import { random } from 'lodash';
                  import { PATH_TO_FILE_CDN } from '@/utils/path';
                  import ModalMark from '@/components/Sclad/ModalMark';
                  import { handleScroll } from '@/utils/pagination';
                  import {
                    dateToFormat,
                    EntityTypes,
                    ModelMarks,
                    ProductionOperationType
                  } from '@sep-erp-server/zod-shared';
                  import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
                  import { showMessage } from '@/utils/';
                  import ModalCbed from '@/components/CbEd/ModalCbed';
                  import ModalDescription from '@/UI/ModalDescription';
                  import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
                  import ModalProduct from '@/components/BaseProduct/ModalProduct';
                  import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
                  import { usePrintTable } from '@/extensions/use-print-table';
                  import { onBeforeMount, reactive, computed, watch } from 'vue';
                  import { useRouter } from 'vue-router';
                  import { useAssembleStore } from '@/stores/assemble';
                  import { useAuthStore } from '@/stores/auth';
                  import { useUsersStore } from '@/stores/users';
                  import { ITableOperationProps } from '@/components/Assembly/interfaces/interfaces';

                  import {
                    AssembleStatus,
                    moreMinusNum,
                    compareShipmentWorkingDate,
                    leftToDoByMarks
                  } from '@sep-erp-server/zod-shared';

                  const usersStore = useUsersStore();
                  const router = useRouter();
                  const authStore = useAuthStore();
                  const assembleStore = useAssembleStore();

                  const emit = defineEmits(['unmount_clear_filters']);
                  const props = withDefaults(defineProps<ITableOperationProps>(), {
                    parentData: () => ({
                      parentType: null,
                      isAssembly: false,
                      parentId: null
                    }),
                    selectStatusOperation: () => AssembleStatus.all
                  });

                  const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
                    'th8',
                    'th9',
                    'th12',
                    'th14'
                  ]);

                  const state = reactive({
                    selectMarkId: null,
                    markUpdateKey: null,
                    loader: true,
                    maxByComplect: null,
                    operationId: null,
                    assembleId: null,
                    assembleTOId: null,
                    itemFiles: [],
                    keyWhenModalGenerateFileOpen: random(1, 999),
                    descriptionKey: null,
                    description: '',

                    markKey: random(1, 999),
                    shipmentKey: null,

                    showNormTime: false,

                    idForSchipment: null,
                    typeForShipment: null,
                    selectStatusOperationFromProps: AssembleStatus.all,
                    isScrolling: false,
                    currentPage: 0,
                    parentDataFromProps: {
                      parentType: null,
                      parentId: null
                    },
                    cbedIds: [],
                    productIds: [],
                    searchString: '',

                    assemblyWorkings: [],
                    assemblySet: null,

                    modalCbedKey: null,
                    modalProductKey: null,
                    parametrsObj: null,

                    assembleProps: null,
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
                      state.productIds = [];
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

                  const tdRowspan = (ass): number =>
                    ass?.current?.marks?.length ? ass?.current?.marks?.length + 2 : 1;

                  const unmount_operation_path = async assemble => {
                    if (assemble?.id) {
                      assembleStore.updateProcessAssemble(assemble);
                    }
                  };

                  const unmountMarksUpdate = (res): void => {
                    if (res?.id) {
                      assembleStore.updateOneAssembleMark(res);
                    }
                  };

                  const unmountMarks = (res): void | boolean => {
                    if (res === 'closed') return false;
                    if (res) {
                      assembleStore.addMarksForAssembly(res);
                      showMessage('', 'Отметка о выполнении успешно создана', 's');
                    } else showMessage('', 'Произошла ошибка при обработки запроса', 'e');
                  };

                  const setObject = ass => {
                    state.assemblySet = ass;
                  };

                  const keySearch = async str => {
                    state.loader = true;
                    emit('unmount_clear_filters');
                    assembleStore.clearAssemble();
                    clearPaginationData();
                    state.searchString = str;
                    await initialAssembleTypeOperation();
                    state.loader = false;
                  };

                  const changeShowNormTyime = () => {
                    if (!props.starting_print) state.showNormTime = !state.showNormTime;
                  };

                  const returnDateShipments = ass => {
                    return compareShipmentWorkingDate(ass);
                  };

                  const returnDateByUrgency = (assemble): string =>
                    dateToFormat(assemble.shipment.date_by_urgency);

                  const openObject = (cbed, type) => {
                    if (!cbed || !cbed.id) return showMessage('', 'Нет детали!', 'w');

                    state.parametrsObj = cbed.id;
                    if (type === 'cbed') state.modalCbedKey = random(1, 999);
                    else state.modalProductKey = random(1, 999);
                  };

                  const openDescription = description => {
                    state.descriptionKey = random(1, 999);
                    state.description = description;
                  };

                  const returnStatus = ass => {
                    const countShipments = ass.kolvo_shipments - ass.kolvo_create;
                    const countCreate = ass.current.createCount;

                    if (countShipments - countCreate <= 0) return 'Готово';
                    else if (countCreate) return 'Выполняется';
                    else return 'В работе';
                  };

                  const returnShipmentsDateModal = ass => {
                    if (!ass?.entity?.id) return showMessage('', 'Ошибка', 'e');

                    state.shipmentKey = random(1, 999);

                    state.typeForShipment =
                      ass.type_izd === 'cbed' ? EntityTypes.cbed : EntityTypes.product;
                    state.idForSchipment = ass.entity.id;
                  };

                  const addMark = (ass): void => {
                    if (props.isAssembly && ass.current.idx === 1)
                      return showMessage(
                        '',
                        'Вы не можете обновить вручную данную операцию',
                        'w'
                      );

                    const createdCount = ass.current.marks.reduce((prev, current) => {
                      prev += moreMinusNum(current.kol - current.quantity_shipped);
                    }, 0);

                    if (createdCount >= ass.maxCreateByComplect)
                      return showMessage('', 'Вы не можете добавить отметки о выполнении', 'w');

                    state.operationId = ass.current.id;
                    state.maxByComplect = ass.maxCreateByComplect;
                    state.assembleId = ass.id;
                    state.markKey = random(1, 999);
                  };

                  const updateMark = (ass, mark: ModelMarks): void => {
                    if (props.isAssembly && ass.current.idx === 1)
                      return showMessage(
                        '',
                        'Вы не можете обновить вручную данную операцию',
                        'w'
                      );

                    state.operationId = ass.current.id;
                    state.maxByComplect = ass.maxCreateByComplect;
                    state.selectMarkId = mark.id;
                    state.markUpdateKey = random(1, 999);
                  };

                  const showOperationLength = obj => {
                    return obj?.tech_process?.operations?.length || 0;
                  };

                  const openOperationPath = assemble => {
                    if (!assemble?.tech_process?.operations)
                      return showMessage('', 'Нет Технологической операции! ', 'w');

                    state.assembleProps = assemble;
                    state.keyOperationPathModal = random(1, 999);
                  };

                  const getUserById = user_Id => {
                    for (const user of state.getUsers) {
                      if (user.id == user_Id) return user.login;
                    }
                    return '-';
                  };

                  const clearAllAssembly = async (data?: {
                    cbedIds?: number[];
                    productIds?: number[];
                  }) => {
                    assembleStore.clearAssemble();
                    state.loader = true;
                    state.parentDataFromProps = {
                      parentType: null,
                      parentId: null
                    };
                    state.productIds = data?.productIds?.length ? data.productIds : [];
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
                      productIds: state.productIds,
                      searchString: state.searchString,
                      operationId: Number(props.type_operation_id),
                      status: state.selectStatusOperationFromProps
                    });

                    state.loader = false;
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

                  const hideThisTh = () => [...hide_ths_print.value];

                  const callPagination = event => {
                    handleScroll({
                      event,
                      fetchFunction: paginationFetch,
                      filesCount: state.getAssemblesCount,
                      allFilesLength: state.getAssembles.length,
                      state: state,
                      scrollElement: '.scroll-table',
                      el: document
                    });
                  };

                  onBeforeMount(async () => {
                    if (!props.type_operation_id) return router.back();
                    state.loader = true;
                    clearPaginationData();
                    await usersStore.getAllUsers({
                      light: true,
                      checked_caсhе: false,
                      includeRole: false
                    });
                    await initialAssembleTypeOperation();
                    state.loader = false;
                  });

                  defineExpose({
                    clearAllAssembly,
                    changeNormTime,
                    changeCss,
                    hideThisTh
                  });
                </script>

                <style scoped>
                  .scroll-table {
                    user-select: none;
                    width: 90%;
                    height: 90vh !important;
                    overflow: scroll;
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
              </final_file_content>
            </th>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
