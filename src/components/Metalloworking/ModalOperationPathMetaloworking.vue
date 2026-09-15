<template>
  <ModalRight
    width="1500px"
    :data-testid="props.dataTestid"
    :is-error="state.isEntityFetchError"
    :loader="state.loader"
    :open
    @unmount-close="closeModal"
    @unmount-refresh="initialize"
    data-tour-id="ModalOperationPathMetaloworking-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Производственный путь</template>
    <div
      id="spec_table"
      class="modal-operation-path-metalloworking__main"
      data-testid="ModalOperationPathMetaloworking-LoadingBlock"
    >
      <Information
        v-if="state.fetchedMetaloworking?.detal"
        data-testid="ModalOperationPath-InformationDetal"
        style="margin-bottom: 100px"
        :entity="state.fetchedMetaloworking.detal"
        :entity-type="ActionEntityTypes.detal"
        :metalloworkin="state.fetchedMetaloworking"
        :tech-process-id="state.fetchedMetaloworkingProcess?.id"
      />
      <div
        class="operation_table"
        data-testid="ModalOperationPathMetaloworking-OperationTable-Wrapper"
      >
        <OperationPathInfo
          v-if="state.fetchedMetaloworkingProcess && state.fetchedMetaloworking"
          ref="operationTable"
          data-testid="ModalOperationPathMetaloworking-OperationTable"
          :izdeles="state.fetchedMetaloworking"
          :metaloworking-id="props.metaloworkingId"
          :tp="state.fetchedMetaloworkingProcess"
          @unmount-ban-mark="unmountBanMark"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
        />
        <h3
          v-else
          data-testid="ModalOperationPathMetaloworking-OperationTable-NotFound"
        >
          У данной детали нет активного тех процесса
        </h3>
      </div>
      <Accordion
        title="Расходные материалы"
        open
        :type="AccordionTypeEnum.minor"
      >
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.materials"
          :type="IzdType.material"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
    </div>
    <template #bottom>
      <div
        id="button_control"
        class="action-buttons"
        data-testid="ModalOperationPath-ContainerOutBtnControl"
      >
        <YButton
          data-testid="ModalOperationPath-btn-Update"
          type="outline"
          @click="initialize()"
          data-tour-id="ModalOperationPathMetaloworking-Button-Obnovit-1"
        >
          Обновить
        </YButton>
        <YButton
          data-testid="ModalOperationPathMetaloworking-Button-Print"
          type="outline"
          @click="printPage"
          data-tour-id="ModalOperationPathMetaloworking-Button-Pechat-2"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
        <YTooltip
          hint="Сначала выберите операцию"
          position="top-right"
          :is-can-show="!state.selectedOperation?.id"
        >
          <YButton
            data-testid="ModalOperationPathMetaloworking-Button-AddMark"
            style="height: 100%"
            type="outline"
            :disabled="!state.selectedOperation?.id"
            @click="addMarkChild"
            data-tour-id="ModalOperationPathMetaloworking-Button-DobavitOtmetku-3"
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { modalOperationPathMetaloworkingTour } from './modal-operation-path-metaloworking.tour';/** * [TemplateDiscovery]: * /metalloworkingsclad  Металлообработка склад * [DiscoveryConditions]: * Кликнул на "Операции" */import OperationPathInfo from '@/components/Sclad/OperationPathInfo.vue';import { computed, reactive, ref, watch } from 'vue';import { useMetalworkingStore } from '@/stores/metaloworking';import {  IModalOperationPathMetaloworkingEmit,  IModalOperationPathMetaloworkingProps} from '@/components/Metalloworking/interfaces/interfaces';import print from 'print-js';import ModalRight from '@/UI/ModalRight.vue';import Information from '@/components/Assembly/Information.vue';import {  ActionEntityTypes,  IzdType,  ModelMarks,  ModelOperation} from '@pksep/zod-shared';import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';import ComplectationTableNew from '@/components/Assembly/ComplectationTableNew.vue';import Accordion from '@/UI/Accordion/Accordion.vue';import { isAbortError, showMessage } from '@/utils';import { isClientError } from '@pksep/reqi';import { AccordionTypeEnum } from '@/UI/Accordion/enum';const metalworkingStore = useMetalworkingStore();const emit = defineEmits<IModalOperationPathMetaloworkingEmit>();const {  initComplectationTable,  state: stateComplectTable,  resetComplectationTable} = useComplectationTable();const props = withDefaults(  defineProps<IModalOperationPathMetaloworkingProps>(),  {});const state = reactive({  fetchedMetaloworkingProcess: null,  fetchedMetaloworking: null,  shipments: null,  komplect: [],  mass_detal: 0,  markSelected: null,  selectedOperation: null,  loader: false,  isEntityFetchError: false,  characteristic: computed(() => {    if (!state.fetchedMetaloworking?.detal?.workpiece_characterization)      return '';    return state.fetchedMetaloworking?.detal?.workpiece_characterization;  })});const operationTable = ref();const unmountSelectOperation = (operation: ModelOperation): void => {  if (!operation.id) return;  state.markSelected = null;  state.selectedOperation = operation;};const unmountSelectMark = (mark: ModelMarks): void => {  if (!mark.id) return;  state.selectedOperation = null;  state.markSelected = mark;};const unmountBanMark = (mark: ModelMarks): void => {  emit('unmount-mark-ban', mark);};const unmountChangeOperations = (opreations: ModelOperation[]): void => {  emit('unmount-change-operations', opreations);};const addMarkChild = () => {  if (!state.selectedOperation?.id) return;  operationTable.value.addMark(state.selectedOperation);  state.selectedOperation = null;};const printPage = (): void => {  const style = document.createElement('style');  style.textContent = `.link {  }`;  document.head.appendChild(style);  print({    printable: 'spec_table',    type: 'html',    targetStyles: ['*'],    ignoreElements: ['button_control'],    documentTitle: 'Производственный путь детали',    font_size: '10pt',    maxWidth: '100%',    style: `      @media print {        * {          overflow: visible !important;          height: auto !important;        }        body {          zoom: 0.8;        }      }    `  } as any);  style.remove();};/** * Загружает основную сущность металлообработки для модального окна. */const loadMetalworking = async (): Promise<boolean> => {  // Сохраняем основные данные до повторного запроса.  const snapshot = {    fetchedMetaloworkingProcess: state.fetchedMetaloworkingProcess,    fetchedMetaloworking: state.fetchedMetaloworking  };  // Сбрасываем ошибку всего модального окна только перед основным запросом.  state.isEntityFetchError = false;  try {    if (props.detal) {      // Используем переданную деталь без дополнительного запроса сущности.      state.fetchedMetaloworkingProcess = props.detal?.techProcesses || null;      state.fetchedMetaloworking = { detal: props.detal };      return true;    }    // Выполняем основной запрос, необходимый для отображения модального окна.    const work = await metalworkingStore.fetchMetaloworkingById(      props.metaloworkingId    );    if (!work) {      // Пустой ответ основного запроса отображаем на все модальное окно.      state.isEntityFetchError = true;      return false;    }    // Нормализуем номер заказа только после успешной загрузки сущности.    if (work.number_order.split('_').length > 1) {      work.number_order = work.number_order.split('_')[0];    }    // Заменяем основные данные модалки только после успешного ответа.    state.fetchedMetaloworkingProcess = work?.detal?.techProcesses || null;    state.fetchedMetaloworking = work;    return true;  } catch (error) {    // Восстанавливаем основные данные после ошибки запроса.    state.fetchedMetaloworkingProcess = snapshot.fetchedMetaloworkingProcess;    state.fetchedMetaloworking = snapshot.fetchedMetaloworking;    // Отмененный запрос не отображаем как ошибку модального окна.    if (isAbortError(error)) return false;    // Ошибка основного запроса скрывает содержимое всего модального окна.    state.isEntityFetchError = true;    if (isClientError(error)) {      // Показываем сообщение API через общий helper.      showMessage('', error.message, 'e');      return false;    }    // Для неизвестной ошибки показываем общее сообщение.    throw error;  }};/** * Загружает основную сущность и независимую таблицу комплектации. */const initialize = async (): Promise<void> => {  // Показываем loader на время полной инициализации модального окна.  state.loader = true;  try {    // Не загружаем дочерние таблицы после ошибки основного запроса.    if (!(await loadMetalworking())) return;    // Комплектация имеет собственный флаг ошибки внутри composable.    await initComplectationTable(      IzdType.detal,      state.fetchedMetaloworking.detal    );    // Подготавливаем дополнительные данные переданной детали локально.    if (props.detal) {      const izd = props.detal;      const komplect = [];      const massDetal = izd.characteristic?.[0]?.znach || 0;      if (izd.materialList) {        const mat = izd.materialList;        for (const m of mat) {          komplect.push({            type: 'РМ',            designation: m.designation,            name: m.name,            quantity: m.quantity,            units: m.measureId          });        }      }      // Заменяем дополнительные данные только после успешной подготовки.      state.mass_detal = massDetal;      state.komplect = komplect;    }  } finally {    // Гарантированно скрываем loader после завершения загрузки.    state.loader = false;  }};/** * Повторяет только запросы таблицы комплектации. */const refreshComplectation = async (): Promise<void> => {  // Повторяем только запросы комплектации для текущей детали.  if (!state.fetchedMetaloworking?.detal) return;  await initComplectationTable(IzdType.detal, state.fetchedMetaloworking.detal);};const closeModal = (): void => {  emit('unmount-close');};watch(  () => props.open,  async () => {    if (props.open) {      if (!props.metaloworkingId) return closeModal();      await initialize();    } else {      // Полностью очищаем данные и ошибки после закрытия окна.      resetComplectationTable();      state.fetchedMetaloworking = null;      state.fetchedMetaloworkingProcess = null;      state.komplect = [];      state.mass_detal = 0;      state.isEntityFetchError = false;    }  },  {    immediate: true  });const { startThisTour } = useTour(  'modal-operation-path-metaloworking-tour',  modalOperationPathMetaloworkingTour);
</script>
<style scoped>
.operation_table {
  margin-bottom: 100px;
}
.head_block {
  display: flex;
  justify-content: space-between;
  background: #c1c1c1;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
}
.head_block div {
  display: flex;
}
.head_block div p {
  width: 50%;
}
.span-type-files-pdf {
  height: 500px;
}
#viewer-frame-pdf {
  width: 100%;
  height: 100%;
}
.abnf {
  padding: 10px;
  cursor: pointer;
}
.slider {
  margin: 5px;
  display: flex;
  justify-content: space-between;
  align-content: center;
  padding: 10px;
  user-select: none;
}
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  height: 90px;
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
table {
  width: 100%;
}
table th {
  text-align: start;
}
.action-buttons {
  border-radius: 10px;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 15px;
  background-color: var(--surface-overlay);
}
.modal-operation-path-metalloworking__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.medium {
  height: 50px;
}
</style>
<template>
  <ModalRight
    width="1500px"
    :data-testid="dataTestid"
    :is-error="state.isEntityFetchError"
    :loader="state.loader"
    :open
    @unmount-close="closeModal"
    @unmount-refresh="initialize"
  >
    <template #title>Производственный путь</template>
    <div
      id="spec_table"
      class="modal-operation-path-metalloworking__main"
      data-testid="ModalOperationPathMetaloworking-LoadingBlock"
    >
      <Information
        v-if="state.fetchedMetaloworking?.detal"
        data-testid="ModalOperationPath-InformationDetal"
        style="margin-bottom: 100px"
        :entity="state.fetchedMetaloworking.detal"
        :entity-type="ActionEntityTypes.detal"
        :metalloworkin="state.fetchedMetaloworking"
        :tech-process-id="state.fetchedMetaloworkingProcess?.id"
      />
      <div
        class="operation_table"
        data-testid="ModalOperationPathMetaloworking-OperationTable-Wrapper"
      >
        <OperationPathInfo
          v-if="state.fetchedMetaloworkingProcess && state.fetchedMetaloworking"
          ref="operationTable"
          data-testid="ModalOperationPathMetaloworking-OperationTable"
          :izdeles="state.fetchedMetaloworking"
          :metaloworking-id="metaloworkingId"
          :tp="state.fetchedMetaloworkingProcess"
          @unmount-ban-mark="unmountBanMark"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
        />
        <h3
          v-else
          data-testid="ModalOperationPathMetaloworking-OperationTable-NotFound"
        >
          У данной детали нет активного тех процесса
        </h3>
      </div>
      <Accordion
        title="Расходные материалы"
        open
        :type="AccordionTypeEnum.minor"
      >
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.materials"
          :type="IzdType.material"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
    </div>
    <template #bottom>
      <div
        id="button_control"
        class="action-buttons"
        data-testid="ModalOperationPath-ContainerOutBtnControl"
      >
        <YButton
          data-testid="ModalOperationPath-btn-Update"
          type="outline"
          @click="initialize()"
        >
          Обновить
        </YButton>
        <YTooltip
          position="top-center"
          :hint="exportDisabledReason"
          :is-can-show="Boolean(exportDisabledReason)"
        >
          <YButton
            data-testid="ModalOperationPathMetaloworking-Button-Export"
            type="outline"
            :aria-label="
              exportDisabledReason
                ? `Экспорт в EXCEL. ${exportDisabledReason}`
                : 'Экспорт в EXCEL'
            "
            :disabled="isExporting"
            @click="exportOperationPathToExcel"
          >
            Экспорт в EXCEL
          </YButton>
        </YTooltip>
        <YTooltip
          hint="Сначала выберите операцию"
          position="top-right"
          :is-can-show="!state.selectedOperation?.id"
        >
          <YButton
            data-testid="ModalOperationPathMetaloworking-Button-AddMark"
            style="height: 100%"
            type="outline"
            :disabled="!state.selectedOperation?.id"
            @click="addMarkChild"
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/** * [TemplateDiscovery]: * /metalloworkingsclad  Металлообработка склад * [DiscoveryConditions]: * Кликнул на "Операции" */import OperationPathInfo from '@/components/Sclad/OperationPathInfo.vue';import { computed, reactive, ref, watch } from 'vue';import { useMetalworkingStore } from '@/stores/metaloworking';import {  IModalOperationPathMetaloworkingEmit,  IModalOperationPathMetaloworkingProps} from '@/components/Metalloworking/interfaces/interfaces';import ModalRight from '@/UI/ModalRight.vue';import Information from '@/components/Assembly/Information.vue';import {  ActionEntityTypes,  IzdType,  ModelMarks,  ModelOperation,  OperationPathExcelExportSourceType} from '@pksep/zod-shared';import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';import ComplectationTableNew from '@/components/Assembly/ComplectationTableNew.vue';import Accordion from '@/UI/Accordion/Accordion.vue';import { isAbortError, showMessage } from '@/utils';import { isClientError } from '@pksep/reqi';import { AccordionTypeEnum } from '@/UI/Accordion/enum';import useOperationPathExcelExport from '@/extensions/excel-export/use-operation-path-excel-export';const metalworkingStore = useMetalworkingStore();const emit = defineEmits<IModalOperationPathMetaloworkingEmit>();const {  initComplectationTable,  state: stateComplectTable,  resetComplectationTable} = useComplectationTable();const props = withDefaults(  defineProps<IModalOperationPathMetaloworkingProps>(),  {});const { exportDisabledReason, exportOperationPathToExcel, isExporting } =  useOperationPathExcelExport(    OperationPathExcelExportSourceType.metalworking,    () => props.metaloworkingId  );const state = reactive({  fetchedMetaloworkingProcess: null,  fetchedMetaloworking: null,  shipments: null,  komplect: [],  mass_detal: 0,  markSelected: null,  selectedOperation: null,  loader: false,  isEntityFetchError: false,  characteristic: computed(() => {    if (!state.fetchedMetaloworking?.detal?.workpiece_characterization)      return '';    return state.fetchedMetaloworking?.detal?.workpiece_characterization;  })});const operationTable = ref();const unmountSelectOperation = (operation: ModelOperation): void => {  if (!operation.id) return;  state.markSelected = null;  state.selectedOperation = operation;};const unmountSelectMark = (mark: ModelMarks): void => {  if (!mark.id) return;  state.selectedOperation = null;  state.markSelected = mark;};const unmountBanMark = (mark: ModelMarks): void => {  emit('unmount-mark-ban', mark);};const unmountChangeOperations = (opreations: ModelOperation[]): void => {  emit('unmount-change-operations', opreations);};const addMarkChild = () => {  if (!state.selectedOperation?.id) return;  operationTable.value.addMark(state.selectedOperation);  state.selectedOperation = null;};/** * Загружает основную сущность металлообработки для модального окна. */const loadMetalworking = async (): Promise<boolean> => {  // Сохраняем основные данные до повторного запроса.  const snapshot = {    fetchedMetaloworkingProcess: state.fetchedMetaloworkingProcess,    fetchedMetaloworking: state.fetchedMetaloworking  };  // Сбрасываем ошибку всего модального окна только перед основным запросом.  state.isEntityFetchError = false;  try {    if (props.detal) {      // Используем переданную деталь без дополнительного запроса сущности.      state.fetchedMetaloworkingProcess = props.detal?.techProcesses || null;      state.fetchedMetaloworking = { detal: props.detal };      return true;    }    // Выполняем основной запрос, необходимый для отображения модального окна.    const work = await metalworkingStore.fetchMetaloworkingById(      props.metaloworkingId    );    if (!work) {      // Пустой ответ основного запроса отображаем на все модальное окно.      state.isEntityFetchError = true;      return false;    }    // Нормализуем номер заказа только после успешной загрузки сущности.    if (work.number_order.split('_').length > 1) {      work.number_order = work.number_order.split('_')[0];    }    // Заменяем основные данные модалки только после успешного ответа.    state.fetchedMetaloworkingProcess = work?.detal?.techProcesses || null;    state.fetchedMetaloworking = work;    return true;  } catch (error) {    // Восстанавливаем основные данные после ошибки запроса.    state.fetchedMetaloworkingProcess = snapshot.fetchedMetaloworkingProcess;    state.fetchedMetaloworking = snapshot.fetchedMetaloworking;    // Отмененный запрос не отображаем как ошибку модального окна.    if (isAbortError(error)) return false;    // Ошибка основного запроса скрывает содержимое всего модального окна.    state.isEntityFetchError = true;    if (isClientError(error)) {      // Показываем сообщение API через общий helper.      showMessage('', error.message, 'e');      return false;    }    // Для неизвестной ошибки показываем общее сообщение.    throw error;  }};/** * Загружает основную сущность и независимую таблицу комплектации. */const initialize = async (): Promise<void> => {  // Показываем loader на время полной инициализации модального окна.  state.loader = true;  try {    // Не загружаем дочерние таблицы после ошибки основного запроса.    if (!(await loadMetalworking())) return;    // Комплектация имеет собственный флаг ошибки внутри composable.    await initComplectationTable(      IzdType.detal,      state.fetchedMetaloworking.detal    );    // Подготавливаем дополнительные данные переданной детали локально.    if (props.detal) {      const izd = props.detal;      const komplect = [];      const massDetal = izd.characteristic?.[0]?.znach || 0;      if (izd.materialList) {        const mat = izd.materialList;        for (const m of mat) {          komplect.push({            type: 'РМ',            designation: m.designation,            name: m.name,            quantity: m.quantity,            units: m.measureId          });        }      }      // Заменяем дополнительные данные только после успешной подготовки.      state.mass_detal = massDetal;      state.komplect = komplect;    }  } finally {    // Гарантированно скрываем loader после завершения загрузки.    state.loader = false;  }};/** * Повторяет только запросы таблицы комплектации. */const refreshComplectation = async (): Promise<void> => {  // Повторяем только запросы комплектации для текущей детали.  if (!state.fetchedMetaloworking?.detal) return;  await initComplectationTable(IzdType.detal, state.fetchedMetaloworking.detal);};const closeModal = (): void => {  emit('unmount-close');};watch(  () => props.open,  async () => {    if (props.open) {      if (!props.metaloworkingId) return closeModal();      await initialize();    } else {      // Полностью очищаем данные и ошибки после закрытия окна.      resetComplectationTable();      state.fetchedMetaloworking = null;      state.fetchedMetaloworkingProcess = null;      state.komplect = [];      state.mass_detal = 0;      state.isEntityFetchError = false;    }  },  {    immediate: true  });
</script>
<style scoped>
.operation_table {
  margin-bottom: 100px;
}
.head_block {
  display: flex;
  justify-content: space-between;
  background: #c1c1c1;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
}
.head_block div {
  display: flex;
}
.head_block div p {
  width: 50%;
}
.span-type-files-pdf {
  height: 500px;
}
#viewer-frame-pdf {
  width: 100%;
  height: 100%;
}
.abnf {
  padding: 10px;
  cursor: pointer;
}
.slider {
  margin: 5px;
  display: flex;
  justify-content: space-between;
  align-content: center;
  padding: 10px;
  user-select: none;
}
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  height: 90px;
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
table {
  width: 100%;
}
table th {
  text-align: start;
}
.action-buttons {
  border-radius: 10px;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 15px;
  background-color: var(--surface-overlay);
}
.modal-operation-path-metalloworking__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.medium {
  height: 50px;
}
</style>
