<template>
  <ModalRight
    width="1580px"
    :data-testid="props.dataTestid"
    :is-error="state.isEntityFetchError"
    :loader="state.loader"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-refresh="initialize"
    data-tour-id="ModalOperationPath-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Производственный путь</template>
    <div id="spec_table" class="modal-operatiin-path__main">
      <Information
        v-if="!!state.fetchedAssemble?.cbed"
        data-testid="ModalOperationPath-InformationCbed"
        style="margin-bottom: 100px"
        :assemble="state.fetchedAssemble"
        :entity="state.fetchedAssemble.cbed"
        :entity-type="state.typeIzd"
        :tech-process-id="state.fetchedAssembleTechProcess?.id"
      />
      <div data-testid="ModalOperationPath-OperationTable-Wrapper">
        <OperationTable
          v-if="state.fetchedAssembleTechProcess"
          ref="refsOperationTable"
          data-testid="ModalOperationPath-OperationTable"
          :is-assembly="true"
          :izdeles="state.fetchedAssemble"
          :tp="state.fetchedAssembleTechProcess"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
        />
        <h3 v-else data-testid="ModalOperationPath-h3-noActiveTechProcess">
          У данной сборки нет активного тех процесса
        </h3>
      </div>
      <Accordion title="Сборки" open :type="AccordionTypeEnum.minor">
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.cbeds"
          :type="IzdType.cbed"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
      <Accordion title="Детали" open :type="AccordionTypeEnum.minor">
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.detals"
          :type="IzdType.detal"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
      <Accordion
        title="Стандартные или покупные детали"
        open
        :type="AccordionTypeEnum.minor"
      >
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.pokMaterials"
          :type="IzdType.material"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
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
      <div
        id="button_control"
        class="action-buttons"
        data-testid="ModalOperationPath-ContainerOutBtnControl"
      >
        <YButton
          data-testid="ModalOperationPath-btn-Update"
          type="outline"
          @click="handleClickRefresh()"
          data-tour-id="ModalOperationPath-Button-Obnovit-1"
        >
          Обновить
        </YButton>
        <YButton
          data-testid="ModalOperationPath-btn-StatusPrint"
          type="outline"
          @click="printPage"
          data-tour-id="ModalOperationPath-Button-Pechat-2"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
        <YTooltip
          hint="Сначала выберите операцию"
          hint-class="button-tooltip"
          position="top-right"
          :is-can-show="
            !state.selectedOperation?.id || state.selectedOperation?.idx === 1
          "
        >
          <YButton
            data-testid="ModalOperationPath-btn-StatusAddMark"
            type="outline"
            :disabled="
              !state.selectedOperation?.id || state.selectedOperation?.idx === 1
            "
            @click="addMarkChild"
            data-tour-id="ModalOperationPath-Button-DobavitOtmetku-3"
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { modalOperationPathTour } from './modal-operation-path.tour';/** * [TemplateDiscovery]: * /assembly Сборка * [DiscoveryConditions]: * Кликнул на ячейку в колонке Операции "Иконка крестика" */import OperationTable from '@/components/Sclad/OperationPathInfo.vue';import { reactive, ref, watch } from 'vue';import print from 'print-js';import { useAssembleStore } from '@/stores/assemble';import {  IModalOperationPathEmit,  IModalOperationPathProps} from '@/components/Assembly/interfaces/interfaces';import ModalRight from '@/UI/ModalRight.vue';import Information from '@/components/Assembly/Information.vue';import { ActionEntityTypes, IzdType, ModelOperation } from '@pksep/zod-shared';import ComplectationTableNew from '@/components/Assembly/ComplectationTableNew.vue';import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';import Accordion from '@/UI/Accordion/Accordion.vue';import { isAbortError, showMessage } from '@/utils';import { isClientError } from '@pksep/reqi';import { AccordionTypeEnum } from '@/UI/Accordion/enum';const assembleStore = useAssembleStore();const {  initComplectationTable,  state: stateComplectTable,  resetComplectationTable} = useComplectationTable();const emits = defineEmits<IModalOperationPathEmit>();const props = withDefaults(defineProps<IModalOperationPathProps>(), {});const refsOperationTable = ref(null);const state = reactive({  tp: null,  loader: false,  isEntityFetchError: false,  fetchedAssembleTechProcess: null,  fetchedAssemble: null,  typeOperation: null,  markSelected: null,  selectedOperation: null,  typeIzd: ActionEntityTypes.cbed});const unmountSelectOperation = operation => {  if (!operation.id) return;  state.markSelected = null;  state.selectedOperation = operation;};const unmountChangeOperations = (newOperations: ModelOperation[]): void => {  emits('unmount-change-options', newOperations);};const unmountSelectMark = mark => {  if (!mark.id) return;  state.selectedOperation = null;  state.markSelected = mark;};const handleClickRefresh = async (): Promise<void> => {  // Повторяем загрузку без предварительной очистки текущих таблиц.  await initialize();};const addMarkChild = () => {  if (!state.selectedOperation?.id) return;  refsOperationTable.value.addMark(state.selectedOperation);  state.selectedOperation = null;};const printPage = (): void => {  const style = document.createElement('style');  style.textContent = `.link {  }`;  document.head.appendChild(style);  print({    printable: 'spec_table',    type: 'html',    targetStyles: ['*'],    documentTitle: 'Производственный путь',    font_size: '10pt',    maxWidth: '100%',    style: `      @media print {        * {          overflow: visible !important;          height: auto !important;        }        body {          zoom: 0.8;        }      }    `  } as any);  style.remove();};/** * Преобразует тип сборки в тип, поддерживаемый таблицами комплектации. * @param type Тип сущности сборки. */const getComplectationEntityType = (  type: ActionEntityTypes): IzdType.product | IzdType.cbed | IzdType.detal => {  // Возвращаем соответствующий тип изделия или детали.  if (type === ActionEntityTypes.product) return IzdType.product;  if (type === ActionEntityTypes.detal) return IzdType.detal;  // По умолчанию производственный путь сборки относится к СБ.  return IzdType.cbed;};/** * Загружает основную сборку для отображения модального окна. */const loadAssemble = async (): Promise<boolean> => {  // Сохраняем данные основной сущности до повторного запроса.  const snapshot = {    fetchedAssemble: state.fetchedAssemble,    fetchedAssembleTechProcess: state.fetchedAssembleTechProcess,    typeIzd: state.typeIzd  };  // Сбрасываем ошибку всего модального окна только перед основным запросом.  state.isEntityFetchError = false;  try {    // Выполняем основной запрос, необходимый для отображения модального окна.    const assemble = await assembleStore.fetchAssembleById(props.assembleId);    if (!assemble) {      // Пустой ответ основного запроса отображаем на все модальное окно.      state.isEntityFetchError = true;      return false;    }    // Заменяем основные данные модалки только после успешного ответа.    state.typeIzd = assemble.type_izd as ActionEntityTypes;    state.fetchedAssembleTechProcess = assemble?.cbed?.techProcesses || null;    state.fetchedAssemble = assemble;    return true;  } catch (error) {    // Восстанавливаем основную сущность после ошибки запроса.    state.fetchedAssemble = snapshot.fetchedAssemble;    state.fetchedAssembleTechProcess = snapshot.fetchedAssembleTechProcess;    state.typeIzd = snapshot.typeIzd;    // Отмененный запрос не отображаем как ошибку модального окна.    if (isAbortError(error)) return false;    // Ошибка основного запроса скрывает содержимое всего модального окна.    state.isEntityFetchError = true;    if (isClientError(error)) {      // Показываем сообщение API через общий helper.      showMessage('', error.message, 'e');      return false;    }    throw error;  }};/** * Загружает данные таблиц комплектации с отдельным состоянием ошибки. */const loadComplectation = async (): Promise<boolean> => {  // Сбрасываем ошибку только таблиц перед проверкой основной сущности.  stateComplectTable.isFetchError = false;  if (!state.fetchedAssemble?.cbed) {    // Отсутствие данных для запроса отображаем только внутри таблиц.    stateComplectTable.isFetchError = true;    return false;  }  try {    // Повторяем полную цепочку комплектации с актуальными параметрами сборки.    return await initComplectationTable(      getComplectationEntityType(state.typeIzd),      state.fetchedAssemble.cbed,      state.fetchedAssemble.collected    );  } catch (error) {    // Отмененный запрос не отображаем как ошибку таблиц.    if (isAbortError(error)) return false;    // Неожиданная ошибка цепочки относится только к таблицам комплектации.    stateComplectTable.isFetchError = true;    if (isClientError(error)) {      // Показываем сообщение API через общий helper.      showMessage('', error.message, 'e');      return false;    }    throw error;  }};/** * Загружает основную сборку и независимые таблицы комплектации. */const initialize = async (): Promise<void> => {  // Показываем loader на время полной инициализации модального окна.  state.loader = true;  try {    // Не загружаем дочерние таблицы после ошибки основного запроса.    if (!(await loadAssemble())) return;    // Комплектация загружается отдельным обработчиком табличной ошибки.    await loadComplectation();  } finally {    // Гарантированно скрываем loader после завершения инициализации.    state.loader = false;  }};/** * Повторяет только запросы таблиц комплектации. */const refreshComplectation = async (): Promise<void> => {  // Повторяем только цепочку запросов таблиц комплектации.  await loadComplectation();};const closeModal = (): void => {  emits('unmount-close');};watch(  () => props.open,  async () => {    if (!props.open) {      // Полностью очищаем данные и ошибки после закрытия окна.      resetComplectationTable();      state.fetchedAssemble = null;      state.fetchedAssembleTechProcess = null;      state.isEntityFetchError = false;      return;    }    if (!props.assembleId) return closeModal();    await initialize();  });const { startThisTour } = useTour(  'modal-operation-path-tour',  modalOperationPathTour);
</script>
<style scoped>
.table-end {
  margin-bottom: 100px;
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
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}
.action-buttons {
  position: sticky;
  z-index: 9;
  width: 100%;
  height: 80px;
  border-radius: 10px;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 15px;
  padding: 15px;
  bottom: 30px;
  box-shadow: 0 0 22px 0 #00000012;
  background-color: var(--surface-overlay);
}
:deep(.button-tooltip) {
  position: fixed !important;
  --hint-width: 235px;
  left: auto !important;
  transform: none !important;
  right: 100px;
}
.medium {
  height: 50px;
}
.modal-operatiin-path__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
<template>
  <ModalRight
    width="1580px"
    :data-testid="props.dataTestid"
    :is-error="state.isEntityFetchError"
    :loader="state.loader"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-refresh="initialize"
  >
    <template #title>Производственный путь</template>
    <div id="spec_table" class="modal-operatiin-path__main">
      <Information
        v-if="!!state.fetchedAssemble?.cbed"
        data-testid="ModalOperationPath-InformationCbed"
        style="margin-bottom: 100px"
        :assemble="state.fetchedAssemble"
        :entity="state.fetchedAssemble.cbed"
        :entity-type="state.typeIzd"
        :tech-process-id="state.fetchedAssembleTechProcess?.id"
      />
      <div data-testid="ModalOperationPath-OperationTable-Wrapper">
        <OperationTable
          v-if="state.fetchedAssembleTechProcess"
          ref="refsOperationTable"
          data-testid="ModalOperationPath-OperationTable"
          :is-assembly="true"
          :izdeles="state.fetchedAssemble"
          :tp="state.fetchedAssembleTechProcess"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
        />
        <h3 v-else data-testid="ModalOperationPath-h3-noActiveTechProcess">
          У данной сборки нет активного тех процесса
        </h3>
      </div>
      <Accordion title="Сборки" open :type="AccordionTypeEnum.minor">
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.cbeds"
          :type="IzdType.cbed"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
      <Accordion title="Детали" open :type="AccordionTypeEnum.minor">
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.detals"
          :type="IzdType.detal"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
      <Accordion
        title="Стандартные или покупные детали"
        open
        :type="AccordionTypeEnum.minor"
      >
        <ComplectationTableNew
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.pokMaterials"
          :type="IzdType.material"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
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
      <div
        id="button_control"
        class="action-buttons"
        data-testid="ModalOperationPath-ContainerOutBtnControl"
      >
        <YButton
          data-testid="ModalOperationPath-btn-Update"
          type="outline"
          @click="handleClickRefresh()"
        >
          Обновить
        </YButton>
        <YTooltip
          position="top-center"
          :hint="exportDisabledReason"
          :is-can-show="Boolean(exportDisabledReason)"
        >
          <YButton
            data-testid="ModalOperationPath-btn-StatusPrint"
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
          hint-class="button-tooltip"
          position="top-right"
          :is-can-show="
            !state.selectedOperation?.id || state.selectedOperation?.idx === 1
          "
        >
          <YButton
            data-testid="ModalOperationPath-btn-StatusAddMark"
            type="outline"
            :disabled="
              !state.selectedOperation?.id || state.selectedOperation?.idx === 1
            "
            @click="addMarkChild"
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
/** * [TemplateDiscovery]: * /assembly Сборка * [DiscoveryConditions]: * Кликнул на ячейку в колонке Операции "Иконка крестика" */import OperationTable from '@/components/Sclad/OperationPathInfo.vue';import { reactive, ref, watch } from 'vue';import { useAssembleStore } from '@/stores/assemble';import {  IModalOperationPathEmit,  IModalOperationPathProps} from '@/components/Assembly/interfaces/interfaces';import ModalRight from '@/UI/ModalRight.vue';import Information from '@/components/Assembly/Information.vue';import {  ActionEntityTypes,  IzdType,  ModelOperation,  OperationPathExcelExportSourceType} from '@pksep/zod-shared';import ComplectationTableNew from '@/components/Assembly/ComplectationTableNew.vue';import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';import Accordion from '@/UI/Accordion/Accordion.vue';import { isAbortError, showMessage } from '@/utils';import { isClientError } from '@pksep/reqi';import { AccordionTypeEnum } from '@/UI/Accordion/enum';import useOperationPathExcelExport from '@/extensions/excel-export/use-operation-path-excel-export';const assembleStore = useAssembleStore();const {  initComplectationTable,  state: stateComplectTable,  resetComplectationTable} = useComplectationTable();const emits = defineEmits<IModalOperationPathEmit>();const props = withDefaults(defineProps<IModalOperationPathProps>(), {});const { exportDisabledReason, exportOperationPathToExcel, isExporting } =  useOperationPathExcelExport(    OperationPathExcelExportSourceType.assembly,    () => props.assembleId  );const refsOperationTable = ref(null);const state = reactive({  tp: null,  loader: false,  isEntityFetchError: false,  fetchedAssembleTechProcess: null,  fetchedAssemble: null,  typeOperation: null,  markSelected: null,  selectedOperation: null,  typeIzd: ActionEntityTypes.cbed});const unmountSelectOperation = operation => {  if (!operation.id) return;  state.markSelected = null;  state.selectedOperation = operation;};const unmountChangeOperations = (newOperations: ModelOperation[]): void => {  emits('unmount-change-options', newOperations);};const unmountSelectMark = mark => {  if (!mark.id) return;  state.selectedOperation = null;  state.markSelected = mark;};const handleClickRefresh = async (): Promise<void> => {  // Повторяем загрузку без предварительной очистки текущих таблиц.  await initialize();};const addMarkChild = () => {  if (!state.selectedOperation?.id) return;  refsOperationTable.value.addMark(state.selectedOperation);  state.selectedOperation = null;};/** * Преобразует тип сборки в тип, поддерживаемый таблицами комплектации. * @param type Тип сущности сборки. */const getComplectationEntityType = (  type: ActionEntityTypes): IzdType.product | IzdType.cbed | IzdType.detal => {  // Возвращаем соответствующий тип изделия или детали.  if (type === ActionEntityTypes.product) return IzdType.product;  if (type === ActionEntityTypes.detal) return IzdType.detal;  // По умолчанию производственный путь сборки относится к СБ.  return IzdType.cbed;};/** * Загружает основную сборку для отображения модального окна. */const loadAssemble = async (): Promise<boolean> => {  // Сохраняем данные основной сущности до повторного запроса.  const snapshot = {    fetchedAssemble: state.fetchedAssemble,    fetchedAssembleTechProcess: state.fetchedAssembleTechProcess,    typeIzd: state.typeIzd  };  // Сбрасываем ошибку всего модального окна только перед основным запросом.  state.isEntityFetchError = false;  try {    // Выполняем основной запрос, необходимый для отображения модального окна.    const assemble = await assembleStore.fetchAssembleById(props.assembleId);    if (!assemble) {      // Пустой ответ основного запроса отображаем на все модальное окно.      state.isEntityFetchError = true;      return false;    }    // Заменяем основные данные модалки только после успешного ответа.    state.typeIzd = assemble.type_izd as ActionEntityTypes;    state.fetchedAssembleTechProcess = assemble?.cbed?.techProcesses || null;    state.fetchedAssemble = assemble;    return true;  } catch (error) {    // Восстанавливаем основную сущность после ошибки запроса.    state.fetchedAssemble = snapshot.fetchedAssemble;    state.fetchedAssembleTechProcess = snapshot.fetchedAssembleTechProcess;    state.typeIzd = snapshot.typeIzd;    // Отмененный запрос не отображаем как ошибку модального окна.    if (isAbortError(error)) return false;    // Ошибка основного запроса скрывает содержимое всего модального окна.    state.isEntityFetchError = true;    if (isClientError(error)) {      // Показываем сообщение API через общий helper.      showMessage('', error.message, 'e');      return false;    }    throw error;  }};/** * Загружает данные таблиц комплектации с отдельным состоянием ошибки. */const loadComplectation = async (): Promise<boolean> => {  // Сбрасываем ошибку только таблиц перед проверкой основной сущности.  stateComplectTable.isFetchError = false;  if (!state.fetchedAssemble?.cbed) {    // Отсутствие данных для запроса отображаем только внутри таблиц.    stateComplectTable.isFetchError = true;    return false;  }  try {    // Повторяем полную цепочку комплектации с актуальными параметрами сборки.    return await initComplectationTable(      getComplectationEntityType(state.typeIzd),      state.fetchedAssemble.cbed,      state.fetchedAssemble.collected    );  } catch (error) {    // Отмененный запрос не отображаем как ошибку таблиц.    if (isAbortError(error)) return false;    // Неожиданная ошибка цепочки относится только к таблицам комплектации.    stateComplectTable.isFetchError = true;    if (isClientError(error)) {      // Показываем сообщение API через общий helper.      showMessage('', error.message, 'e');      return false;    }    throw error;  }};/** * Загружает основную сборку и независимые таблицы комплектации. */const initialize = async (): Promise<void> => {  // Показываем loader на время полной инициализации модального окна.  state.loader = true;  try {    // Не загружаем дочерние таблицы после ошибки основного запроса.    if (!(await loadAssemble())) return;    // Комплектация загружается отдельным обработчиком табличной ошибки.    await loadComplectation();  } finally {    // Гарантированно скрываем loader после завершения инициализации.    state.loader = false;  }};/** * Повторяет только запросы таблиц комплектации. */const refreshComplectation = async (): Promise<void> => {  // Повторяем только цепочку запросов таблиц комплектации.  await loadComplectation();};const closeModal = (): void => {  emits('unmount-close');};watch(  () => props.open,  async () => {    if (!props.open) {      // Полностью очищаем данные и ошибки после закрытия окна.      resetComplectationTable();      state.fetchedAssemble = null;      state.fetchedAssembleTechProcess = null;      state.isEntityFetchError = false;      return;    }    if (!props.assembleId) return closeModal();    await initialize();  });
</script>
<style scoped>
.table-end {
  margin-bottom: 100px;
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
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}
.action-buttons {
  position: sticky;
  z-index: 9;
  width: 100%;
  height: 80px;
  border-radius: 10px;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 15px;
  padding: 15px;
  bottom: 30px;
  box-shadow: 0 0 22px 0 #00000012;
  background-color: var(--surface-overlay);
}
:deep(.button-tooltip) {
  position: fixed !important;
  --hint-width: 235px;
  left: auto !important;
  transform: none !important;
  right: 100px;
}
.medium {
  height: 50px;
}
.modal-operatiin-path__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
