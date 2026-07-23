<template>
  <ModalRight
    width="1580px"
    :data-testid="props.dataTestid"
    :open="props.open"
    @close="closeModal"
  >
    <template #title>Производственный путь</template>
    <div
      v-if="!state.loader"
      id="spec_table"
      class="modal-operatiin-path__main"
    >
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
          v-if="state.fetchedAssembleTechProcess || state.isEntityFetchError"
          ref="refsOperationTable"
          data-testid="ModalOperationPath-OperationTable"
          :is-assembly="true"
          :is-fetch-error="state.isEntityFetchError"
          :izdeles="state.fetchedAssemble"
          :tp="state.fetchedAssembleTechProcess"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
          @unmount-refresh="initialize"
        />
        <h3
          v-else-if="!state.isEntityFetchError"
          data-testid="ModalOperationPath-h3-noActiveTechProcess"
        >
          У данной сборки нет активного тех процесса
        </h3>
      </div>

      <Accordion title="Сборки" open :type="AccordionTypeEnum.minor">
        <ComplectationTableNew
          :is-fetch-error="
            state.isEntityFetchError || stateComplectTable.isFetchError
          "
          :items="stateComplectTable.cbeds"
          :type="IzdType.cbed"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>

      <Accordion title="Детали" open :type="AccordionTypeEnum.minor">
        <ComplectationTableNew
          :is-fetch-error="
            state.isEntityFetchError || stateComplectTable.isFetchError
          "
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
          :is-fetch-error="
            state.isEntityFetchError || stateComplectTable.isFetchError
          "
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
          :is-fetch-error="
            state.isEntityFetchError || stateComplectTable.isFetchError
          "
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
        <YButton
          data-testid="ModalOperationPath-btn-StatusPrint"
          type="outline"
          @click="printPage"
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
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="ModalOperationPath-Loader" />
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Операции "Иконка крестика"
 */

import OperationTable from '@/components/Sclad/OperationPathInfo.vue';
import { reactive, ref, watch } from 'vue';
import print from 'print-js';
import { useAssembleStore } from '@/stores/assemble';
import {
  IModalOperationPathEmit,
  IModalOperationPathProps
} from '@/components/Assembly/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import Information from '@/components/Assembly/Information.vue';
import { ActionEntityTypes, IzdType, ModelOperation } from '@pksep/zod-shared';
import ComplectationTableNew from '@/components/Assembly/ComplectationTableNew.vue';
import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

const assembleStore = useAssembleStore();
const {
  initComplectationTable,
  state: stateComplectTable,
  resetComplectationTable
} = useComplectationTable();

const emits = defineEmits<IModalOperationPathEmit>();

const props = withDefaults(defineProps<IModalOperationPathProps>(), {});

const refsOperationTable = ref(null);

const state = reactive({
  tp: null,

  loader: false,
  isEntityFetchError: false,
  fetchedAssembleTechProcess: null,
  fetchedAssemble: null,

  typeOperation: null,

  markSelected: null,
  selectedOperation: null,
  typeIzd: ActionEntityTypes.cbed
});

const unmountSelectOperation = operation => {
  if (!operation.id) return;

  state.markSelected = null;
  state.selectedOperation = operation;
};

const unmountChangeOperations = (newOperations: ModelOperation[]): void => {
  emits('unmount-change-options', newOperations);
};

const unmountSelectMark = mark => {
  if (!mark.id) return;

  state.selectedOperation = null;
  state.markSelected = mark;
};

const handleClickRefresh = async (): Promise<void> => {
  // Повторяем загрузку без предварительной очистки текущих таблиц.
  await initialize();
};

const addMarkChild = () => {
  if (!state.selectedOperation?.id) return;
  refsOperationTable.value.addMark(state.selectedOperation);
  state.selectedOperation = null;
};

const printPage = (): void => {
  const style = document.createElement('style');
  style.textContent = `.link { color: black !important; }`;
  document.head.appendChild(style);
  print({
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственный путь',
    font_size: '10pt',
    maxWidth: '100%',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  } as any);
  style.remove();
};

/**
 * Преобразует тип сборки в тип, поддерживаемый таблицами комплектации.
 * @param type Тип сущности сборки.
 */
const getComplectationEntityType = (
  type: ActionEntityTypes
): IzdType.product | IzdType.cbed | IzdType.detal => {
  // Возвращаем соответствующий тип изделия или детали.
  if (type === ActionEntityTypes.product) return IzdType.product;
  if (type === ActionEntityTypes.detal) return IzdType.detal;

  // По умолчанию производственный путь сборки относится к СБ.
  return IzdType.cbed;
};

/**
 * Загружает сборку и связанные таблицы производственного пути.
 */
const initialize = async (): Promise<void> => {
  // Сохраняем данные основной сущности до новой попытки загрузки.
  const snapshot = {
    fetchedAssemble: state.fetchedAssemble,
    fetchedAssembleTechProcess: state.fetchedAssembleTechProcess,
    typeIzd: state.typeIzd
  };

  // Сбрасываем ошибку только запроса основной сущности.
  state.isEntityFetchError = false;
  state.loader = true;

  try {
    // Загружаем сборку с текущим идентификатором модального окна.
    const assemble = await assembleStore.fetchAssembleById(props.assembleId);

    // Пустой ответ считаем ошибкой, сохраняя предыдущую сборку.
    if (!assemble) {
      showMessage('', 'Сообщение об ошибке', 'e');
      state.isEntityFetchError = true;
      return;
    }

    // Обновляем основную сущность только после успешного ответа.
    state.typeIzd = assemble.type_izd as ActionEntityTypes;
    state.fetchedAssembleTechProcess = assemble?.cbed?.techProcesses || null;
    state.fetchedAssemble = assemble;

    // Независимо загружаем таблицы комплектации для полученной сборки.
    await initComplectationTable(
      getComplectationEntityType(state.typeIzd),
      assemble.cbed,
      assemble.collected
    );
  } catch (error) {
    // Возвращаем основную сущность к состоянию до неудачного запроса.
    state.fetchedAssemble = snapshot.fetchedAssemble;
    state.fetchedAssembleTechProcess = snapshot.fetchedAssembleTechProcess;
    state.typeIzd = snapshot.typeIzd;

    // Отмененный запрос не должен отображаться как ошибка таблиц.
    if (isAbortError(error)) return;

    // Устанавливаем ошибку только основной сущности модального окна.
    state.isEntityFetchError = true;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    showMessage('', 'Сообщение об ошибке', 'e');
  } finally {
    // Гарантированно скрываем loader после завершения загрузки.
    state.loader = false;
  }
};

/**
 * Повторяет запрос основной сущности или только таблиц комплектации.
 */
const refreshComplectation = async (): Promise<void> => {
  // Ошибка основной сущности требует повторить полную инициализацию.
  if (state.isEntityFetchError) {
    await initialize();
    return;
  }

  // Повторяем запросы комплектации с текущими данными сборки.
  if (!state.fetchedAssemble?.cbed) return;
  await initComplectationTable(
    getComplectationEntityType(state.typeIzd),
    state.fetchedAssemble.cbed,
    state.fetchedAssemble.collected
  );
};

const closeModal = (): void => {
  emits('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.open) {
      // Полностью очищаем данные и ошибки после закрытия окна.
      resetComplectationTable();
      state.fetchedAssemble = null;
      state.fetchedAssembleTechProcess = null;
      state.isEntityFetchError = false;
      return;
    }
    if (!props.assembleId) return closeModal();
    await initialize();
  }
);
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
  background-color: var(--white);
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
