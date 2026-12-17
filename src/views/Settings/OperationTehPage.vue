<template>
  <BasePage
    class="main-dive operation-teh-page"
    data-testid="OperationTeh"
    data-tour-id="OperationTehPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ $tt('views.settings.technologicalProcessOperations') }}
    </template>

    <template #default>
      <div
        class="operation-teh-page__content"
        data-testid="OperationTeh-Content"
      >
        <YTable
          class="operation-teh-page__table"
          data-testid="OperationTeh-Content-Table"
          :is-error="state.isErrorFetch"
          :is-show-vertical-scroll="true"
          @error-handler="unmountRefresh"
        >
          <template #colspan>
            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-1"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-2"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-3"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-4"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-5"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-6"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-7"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-8"
            />

            <col
              class="operation-teh-page__col"
              data-testid="OperationTeh-Content-Table-col-9"
            />

            <col
              class="operation-teh-page__col operation-teh-page__col_method"
              data-testid="OperationTeh-Content-Table-col-10"
            />
          </template>

          <template #head>
            <YHeadTableRowNew
              class="operation-teh-page__head-row"
              data-testid="OperationTeh-Content-Table-HeadRow-1"
            >
              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-1"
                data-tour-id="OperationTehPage-Column-Element-1"
                rowspan="2"
              >
                №</YTableTh
              >

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-2"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersNameoperation-2"
                rowspan="2"
              >
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.nameOperation'
                  )
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                colspan="3"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-3"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersAccounting-3"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.accounting')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                colspan="5"
                data-testid="OperationTeh-Content-Table-HeadRow-1-th-4"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersOthers-4"
              >
                {{ $tt('technologicalProcessOperations.table.headers.others') }}
              </YTableTh>
            </YHeadTableRowNew>

            <YHeadTableRowNew
              class="operation-teh-page__head-row"
              data-testid="OperationTeh-Content-Table-HeadRow-2"
            >
              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-1"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersPreparatory-5"
              >
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.preparatory'
                  )
                }}</YTableTh
              >

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-2"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersAuxiliary-6"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.auxiliary')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-3"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersMain-7"
              >
                {{ $tt('technologicalProcessOperations.table.headers.main') }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-4"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersChpu-8"
              >
                {{ $tt('technologicalProcessOperations.table.headers.CHPU') }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-5"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersCutcicrle-9"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.cutCicrle')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-6"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersCutlist-10"
              >
                {{
                  $tt('technologicalProcessOperations.table.headers.cutList')
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-7"
                data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersResponsible-11"
              >
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.responsible'
                  )
                }}
              </YTableTh>

              <YTableTh
                class="operation-teh-page__th operation-teh-page__th_method"
                data-testid="OperationTeh-Content-Table-HeadRow-2-th-8"
                data-tour-id="OperationTehPage-Column-MetodRaschetaNachalaRabot-12"
              >
                Метод расчета начала работ
              </YTableTh>
            </YHeadTableRowNew>
          </template>

          <template #body>
            <template v-if="state.isTableLoading">
              <YTableRow
                v-for="row in SKELETON_ROWS_COUNT"
                :key="row"
                class="operation-teh-page__row"
                :data-testid="`OperationTeh-Content-Table-SkeletonRow-${row}`"
              >
                <YTableTd
                  v-for="column in OPERATION_TEH_TABLE_COLUMNS_COUNT"
                  :key="column"
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-SkeletonRow-${row}-Cell-${column}`"
                >
                  <YSkeleton class="operation-teh-page__skeleton" />
                </YTableTd>
              </YTableRow>
            </template>

            <template v-else>
              <YTableRow
                v-for="(operation, idx) in computedOptions"
                :key="idx"
                class="operation-teh-page__row"
                :class="getRowClass(operation.id)"
                :data-testid="`OperationTeh-Content-Table-Row-${idx}`"
                @click="selectOperation(operation.id)"
              >
                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-1`"
                >
                  <div
                    class="operation-teh-page__td-wrapper"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-1-wrapper`"
                  >
                    {{ idx + 1 }}
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td operation-teh-page__td-name"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-2`"
                >
                  {{ operation.name }}
                  <span
                    class="operation-teh-page__hourly-cost"
                    title="Себестоимость часа работы"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-HourlyCost`"
                    >{{
                      hourlyCostFormatter.format(operation.hourlyCost)
                    }}
                    ₽/ч</span
                  >
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-3`"
                >
                  <div
                    class="operation-teh-page__td-wrapper"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-3-wrapper`"
                  >
                    <YCheckbox
                      v-model="operation.preparatory"
                      class="operation-teh-page__checkbox"
                      disabled
                      :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-3-checkbox`"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-4`"
                >
                  <div
                    class="operation-teh-page__td-wrapper"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-4-wrapper`"
                  >
                    <YCheckbox
                      v-model="operation.auxiliary"
                      class="operation-teh-page__checkbox"
                      disabled
                      :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-4-checkbox`"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-5`"
                >
                  <div
                    class="operation-teh-page__td-wrapper"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-5-wrapper`"
                  >
                    <YCheckbox
                      v-model="operation.main"
                      class="operation-teh-page__checkbox"
                      disabled
                      :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-5-checkbox`"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-6`"
                >
                  <div
                    class="operation-teh-page__td-wrapper"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-6-wrapper`"
                  >
                    <YCheckbox
                      v-model="operation.CNC"
                      class="operation-teh-page__checkbox"
                      disabled
                      :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-6-checkbox`"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-7`"
                >
                  <div
                    class="operation-teh-page__td-wrapper"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-7-wrapper`"
                  >
                    <YRadio
                      v-model="operation.cut"
                      disabled
                      :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-7-radio`"
                      :name="`patametr-${operation.name}`"
                      :value="OperationTehCutType.square"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-8`"
                >
                  <div
                    class="operation-teh-page__td-wrapper"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-8-wrapper`"
                  >
                    <YRadio
                      v-model="operation.cut"
                      disabled
                      :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-8-radio`"
                      :name="`patametr-${operation.name}`"
                      :value="OperationTehCutType.list"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-9`"
                >
                  <div
                    class="operation-teh-page__badges"
                    :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-9-badges`"
                  >
                    <YBadges
                      v-for="(login, idy) in returnUsersLogin(
                        operation.usersId
                      )"
                      :key="idy"
                      type="blue"
                      disabled
                      :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-9-badges-${idy}`"
                      :text="login"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="operation-teh-page__td"
                  :data-testid="`OperationTeh-Content-Table-Row-${idx}-td-9`"
                >
                  {{ operation.workStartCalcTypeLabel }}
                </YTableTd>
              </YTableRow>
            </template>
          </template>
        </YTable>

        <div
          class="operation-teh-page__buttons"
          data-testid="OperationTeh-Content-Buttons"
        >
          <YButton
            class="operation-teh-page__button"
            data-testid="OperationTeh-Content-Buttons-Button-1"
            data-tour-id="OperationTehPage-Button-Sozdat-1"
            size="small"
            @click="showCreate"
          >
            <template #left-icon>
              <YIcon
                class="operation-teh-page__icon"
                data-testid="OperationTeh-Content-Buttons-Button-1-Icon"
                name="plus16"
                :height="16"
                :width="16"
              />
            </template>

            <template #default>Создать</template>
          </YButton>

          <YButton
            class="operation-teh-page__button"
            data-testid="OperationTeh-Content-Buttons-Button-2"
            data-tour-id="OperationTehPage-Button-Redaktirovat-2"
            size="small"
            :disabled="!isChoosenOperation"
            @click="showEdit"
          >
            <template #left-icon>
              <YIcon
                class="operation-teh-page__icon"
                data-testid="OperationTeh-Content-Buttons-Button-2-Icon"
                name="editing"
                size="small"
                :height="16"
                :width="16"
              />
            </template>

            <template #default>Редактировать</template>
          </YButton>

          <YButton
            v-permission-disabled="SETTINGS_OPERATIONS_PERMISSIONS.archive"
            class="operation-teh-page__button"
            data-testid="OperationTeh-Content-Buttons-Button-3"
            data-tour-id="OperationTehPage-Button-Arhiv-3"
            size="small"
            :disabled="!isChoosenOperation"
            @click="showConfirm"
          >
            <template #left-icon>
              <YIcon
                class="operation-teh-page__icon"
                data-testid="OperationTeh-Content-Buttons-Button-3-Icon"
                name="archive"
                size="small"
                :height="16"
                :width="16"
              />
            </template>

            <template #default>Архив</template>
          </YButton>
        </div>
      </div>

      <ModalOperationTeh
        :open="state.isShowModal"
        :type-entity="state.typeEntity"
        :type-operation="state.currentOperation"
        :users="state.getUsers"
        @unmount-close="handleClose"
        @unmount-save="handleSave"
      >
        {{ state.titleModal }}
      </ModalOperationTeh>

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="handleClose"
        @unmount-confirm="handleDelete"
      >
        <template #title> Архив </template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.currentOperation.name || ''
          }}”?
          <br />
          <br />
          (Все операции связанные с этим Типом отвяжутся от Технологических
          процессов)
        </template>
      </ModalConfirm>
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { operationTehPageTour } from './operation-teh-page.tour';
import { computed, defineAsyncComponent, onMounted, reactive } from 'vue';

import { usePermissionsStore } from '@/stores/permissions';

import BasePage from '@/components/BasePage/BasePage.vue';
import {
  OperationTehCutType,
  OperationTehTypeEntity
} from '@/views/Settings/enum';
import {
  IOperationTehOption,
  IOperationTehPageState
} from '@/views/Settings/interface';
import { IModalOperationTehForm } from '@/components/OperationTeh/interface';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { isAbortError, showMessage } from '@/utils';
import { WorkStartCalcTypeLabelEnum } from '@/utils/enums';
import { SETTINGS_OPERATIONS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import useOperation from '@/api/operation';
import useUsers from '@/api/users';
import { isClientError } from '@pksep/reqi';

const ModalOperationTeh = defineAsyncComponent(
  () => import('@/components/OperationTeh/ModalOperationTeh.vue')
);

const permissionsStore = usePermissionsStore();
const {
  getAllTypeOperations,
  fetchCreateTypeOperation,
  fetchUpdateTypeOperation,
  fetchDeleteTypeOperation
} = useOperation();
const { fetchGetAllUsers } = useUsers();

const SKELETON_ROWS_COUNT = 25;
const OPERATION_TEH_TABLE_COLUMNS_COUNT = 10;
const hourlyCostFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2
});

const state = reactive<IOperationTehPageState>({
  operations: [],
  loader: false,
  isTableLoading: false,
  isErrorFetch: false,
  getUsers: [],
  isShowModal: false,
  isShowConfirm: false,
  titleModal: '',
  currentOperation: null,
  typeEntity: OperationTehTypeEntity.create
});

const isChoosenOperation = computed(() => Boolean(state.currentOperation));

/** Определяет доступность архивирования типа операции для текущей роли. */
const canArchive = computed(() =>
  permissionsStore.canRequirement(SETTINGS_OPERATIONS_PERMISSIONS.archive)
);

const computedOptions = computed((): IOperationTehOption[] =>
  state.operations.map(operation => {
    const cut: OperationTehCutType | null = operation.list
      ? OperationTehCutType.list
      : operation.square
        ? OperationTehCutType.square
        : null;

    return {
      id: operation.id,
      auxiliary: operation.helperTime,
      CNC: operation.cpu,
      cut: cut,
      main: operation.mainTime,
      name: operation.name,
      hourlyCost: operation.hourlyCost ?? 0,
      preparatory: operation.preTime,
      usersId: operation?.users?.map(user => user.id) || [],
      metaloworking: operation.metaloworking,
      assembly: operation.assembly,
      sclad: operation.sclad,
      equipmentIds: operation.equipmentIds || undefined,
      helperTimeMinute: operation.helperTimeMinute,
      preTimeMinute: operation.preTimeMinute,
      workStartCalcType: operation.workStartCalcType,
      workStartCalcTypeLabel:
        WorkStartCalcTypeLabelEnum[operation.workStartCalcType]
    };
  })
);

const closeModal = (): void => {
  state.isShowModal = false;
  state.isShowConfirm = false;
};

const showModal = (): void => {
  state.isShowModal = true;
};

const showCreate = (): void => {
  state.currentOperation = null;
  state.titleModal = 'Создание типа операции';
  state.typeEntity = OperationTehTypeEntity.create;
  state.currentOperation = null;
  showModal();
};

const showEdit = (): void => {
  state.titleModal = 'Редактирование типа операции';
  state.typeEntity = OperationTehTypeEntity.edit;
  showModal();
};

const showConfirm = (): void => {
  // Диалог подтверждения не открывается для запрещённого ролевого действия.
  if (!canArchive.value) return;

  state.isShowConfirm = true;
};

/** Возвращает логины локально загруженных пользователей по идентификаторам. */
const returnUsersLogin = (users: number[]): string[] => {
  // Фильтруем локальный список пользователей без обращения к store.
  const names = state.getUsers
    .filter(item => users.some(user => user === item.id))
    .map(item => item.login);

  // Возвращаем подготовленные логины для отображения в таблице.
  return names;
};

const getRowClass = (id: number): string => {
  if (id === state.currentOperation?.id)
    return 'operation-teh-page__row_active';
  return '';
};

const selectOperation = (id: number): void => {
  const operation = state.operations.find(operation => operation.id === id);
  state.currentOperation = operation || null;
};

const handleClose = (): void => {
  state.currentOperation = null;
  closeModal();
};

/** Сохраняет созданный или изменённый тип операции. */
const handleSave = async (form: IModalOperationTehForm): Promise<void> => {
  // Показываем общий loader на время изменения данных.
  state.loader = true;

  try {
    if (state.typeEntity === OperationTehTypeEntity.create) {
      // Создаём новый тип операции напрямую через API.
      await createTypeOperation(form);
    } else if (state.typeEntity === OperationTehTypeEntity.edit) {
      // Обновляем выбранный тип операции напрямую через API.
      await editTypeOperation(form);
    }

    // Получаем актуальный локальный список после изменения.
    await setTypeOperation();

    if (state.currentOperation) {
      // Восстанавливаем выделение обновлённой строки.
      selectOperation(state.currentOperation.id);
    }

    // Закрываем форму после успешного сохранения и обновления таблицы.
    closeModal();
  } catch (error) {
    if (isAbortError(error)) {
      // Отменённый запрос не отображаем как ошибку интерфейса.
      return;
    }

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Снимаем loader после любого результата запроса.
    state.loader = false;
  }
};

/** Архивирует выбранный тип операции через API. */
const handleDelete = async (): Promise<void> => {
  if (!canArchive.value || !state.currentOperation) return;

  // Сохраняем идентификатор до выполнения асинхронного запроса.
  const operationId = state.currentOperation.id;
  // Показываем общий loader на время архивирования.
  state.loader = true;

  try {
    // Архивируем выбранный тип операции напрямую через API.
    await fetchDeleteTypeOperation(operationId);

    // Удаляем строку из локального списка только после успешного ответа.
    state.operations = state.operations.filter(
      operation => operation.id !== operationId
    );
    // Сбрасываем локальное выделение архивированной строки.
    state.currentOperation = null;
    // Закрываем подтверждение после успешного архивирования.
    closeModal();
  } catch (error) {
    if (isAbortError(error)) {
      // Отменённый запрос не отображаем как ошибку интерфейса.
      return;
    }

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Снимаем loader после любого результата запроса.
    state.loader = false;
  }
};

/** Создаёт тип операции из данных формы. */
const createTypeOperation = async (
  form: IModalOperationTehForm
): Promise<void> => {
  // Отправляем нормализованные данные формы напрямую через API.
  await fetchCreateTypeOperation({
    cpu: form.CNC,
    helperTime: form.auxiliary,
    mainTime: form.main,
    preTime: form.preparatory,
    list: form.cut === OperationTehCutType.list,
    square: form.cut === OperationTehCutType.square,
    name: form.name,
    hourlyCost: form.hourlyCost,
    users: form.usersId.map(id => Number(id)),
    subdivisions: form.subdivisions,
    metaloworking: form.metaloworking,
    assembly: form.assembly,
    sclad: form.sclad,
    preTimeMinute: +form.preTimeMinute,
    helperTimeMinute: +form.helperTimeMinute,
    equipmentIds: form.equipmentIds,
    workStartCalcType: form.workStartCalcType
  });

  // Показываем успешное сообщение только после ответа сервера.
  showMessage('', 'Тип операции создан успешно', 's');
};

/** Обновляет выбранный тип операции данными формы. */
const editTypeOperation = async (
  form: IModalOperationTehForm
): Promise<void> => {
  if (!state.currentOperation) return;

  // Отправляем нормализованные данные формы напрямую через API.
  await fetchUpdateTypeOperation({
    id: state.currentOperation.id,
    cpu: form.CNC,
    helperTime: form.auxiliary,
    mainTime: form.main,
    preTime: form.preparatory,
    list: form.cut === OperationTehCutType.list,
    square: form.cut === OperationTehCutType.square,
    name: form.name,
    hourlyCost: form.hourlyCost,
    users: form.usersId.map(id => Number(id)),
    subdivisions: form.subdivisions,
    metaloworking: form.metaloworking,
    assembly: form.assembly,
    sclad: form.sclad,
    preTimeMinute: +form.preTimeMinute,
    helperTimeMinute: +form.helperTimeMinute,
    equipmentIds: form.equipmentIds,
    equipmentSort: form.equipmentSort,
    workStartCalcType: form.workStartCalcType
  });

  // Показываем успешное сообщение только после ответа сервера.
  showMessage('', 'Тип операции обновлен успешно', 's');
};

/**
 * Загружает типы технологических операций в локальное состояние таблицы.
 */
const setTypeOperation = async (): Promise<void> => {
  // Получаем актуальный список операций напрямую через API.
  const operations = await getAllTypeOperations(false);

  // Сохраняем строки таблицы локально в рамках страницы.
  state.operations = operations as IOperationTehPageState['operations'];
};

/**
 * Загружает данные страницы и показывает skeleton таблицы до завершения запросов.
 */
const loadInitialData = async (): Promise<void> => {
  // Включаем skeleton на время первой загрузки таблицы.
  state.isTableLoading = true;
  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;

  try {
    // Загружаем пользователей и операции параллельно, чтобы таблица открылась после готовности бейджей.
    const [users, operations] = await Promise.all([
      fetchGetAllUsers({ light: true, checkedCache: false }),
      getAllTypeOperations(false)
    ]);

    // Сохраняем пользователей и операции локально только после успешной загрузки обоих запросов.
    state.getUsers = users;
    state.operations = operations as IOperationTehPageState['operations'];
  } catch (error) {
    if (isAbortError(error)) {
      // Отменённый запрос не отображаем как ошибку таблицы.
      return;
    }

    // Сохраняем текущие строки и показываем встроенную ошибку таблицы.
    state.isErrorFetch = true;

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Снимаем skeleton даже при ошибке запроса, чтобы страница не зависла в состоянии загрузки.
    state.isTableLoading = false;
  }
};

/**
 * Повторно загружает типы операций и пользователей после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Повторяем штатную загрузку данных страницы с полным skeleton.
  await loadInitialData();
};

onMounted(loadInitialData);

const { startThisTour } = useTour(
  'operation-teh-page-tour',
  operationTehPageTour
);
</script>

<style scoped>
.operation-teh-page {
  --base-page-font-size: 16px;
  --table-body-max-height: calc(100vh - 332px);
}

.operation-teh-page__table {
  padding: 12px;
  padding-right: 3px;
  height: calc(100vh - 232px);
}

.operation-teh-page__head-row:nth-child(1) .operation-teh-page__th:nth-child(1),
.operation-teh-page__head-row:nth-child(1)
  .operation-teh-page__th:nth-child(2) {
  border-bottom: 1px solid var(--border-table);
}

.operation-teh-page__head-row:nth-child(1) .operation-teh-page__th {
  height: 40px;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th {
  color: var(--text-brand);
  height: 36px;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:first-child {
  border-left: 1px solid var(--border-table);
}
.operation-teh-page__row {
  cursor: pointer;
}

.operation-teh-page__col:nth-child(1) {
  width: 40px;
}

.operation-teh-page__col:nth-child(2) {
  width: 180px;
}

.operation-teh-page__col:nth-child(3) {
  width: 100px;
}

.operation-teh-page__col:nth-child(4) {
  width: 100px;
}

.operation-teh-page__col:nth-child(5) {
  width: 100px;
}

.operation-teh-page__col:nth-child(6) {
  width: 100px;
}

.operation-teh-page__col:nth-child(7) {
  width: 100px;
}
.operation-teh-page__col:nth-child(8) {
  width: 100px;
}

.operation-teh-page__col:nth-child(9) {
  width: 140px;
}

.operation-teh-page__col_method {
  width: 140px;
}

.operation-teh-page__row_active {
  background-color: var(--table-surface-hover);
}

.operation-teh-page__td {
  line-height: 1em;
  --td-vertical-padding: 10px;
}

.operation-teh-page__td-name {
  position: relative;
  padding-block-end: 22px;
  overflow-wrap: anywhere;
}

.operation-teh-page__hourly-cost {
  position: absolute;
  inset-inline-end: 6px;
  inset-block-end: 5px;
  font-size: 12px;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
  white-space: nowrap;
}

.operation-teh-page__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.operation-teh-page__td-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
}

.operation-teh-page__td-wrapper::after {
  position: absolute;
  content: '';
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

:deep(.operation-teh-page__td-wrapper input.checkbox-yui-kit),
:deep(.operation-teh-page__td-wrapper input.radio) {
  cursor: pointer;
}

:deep(.operation-teh-page__td-wrapper input.radio::after) {
  left: 51%;
  top: 51%;
}

:deep(
    .operation-teh-page__td:nth-child(7)
      .operation-teh-page__td-wrapper
      input.radio::after
  ) {
  left: 50%;
}

.operation-teh-page__badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
}

.operation-teh-page__skeleton {
  width: 100%;
  height: 16px;
}

.operation-teh-page__td:nth-child(1) .operation-teh-page__skeleton,
.operation-teh-page__td:nth-child(3) .operation-teh-page__skeleton,
.operation-teh-page__td:nth-child(4) .operation-teh-page__skeleton,
.operation-teh-page__td:nth-child(5) .operation-teh-page__skeleton,
.operation-teh-page__td:nth-child(6) .operation-teh-page__skeleton,
.operation-teh-page__td:nth-child(7) .operation-teh-page__skeleton,
.operation-teh-page__td:nth-child(8) .operation-teh-page__skeleton {
  width: 16px;
  margin: 0 auto;
}

.operation-teh-page__td:nth-child(9) .operation-teh-page__skeleton {
  width: 80%;
}

.operation-teh-page__buttons {
  height: 40px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.operation-teh-page .operation-teh-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

:deep(.operation-teh-page__checkbox.checkbox-yui-kit_medium) {
  --size: 16px;
}

.operation-teh-page__icon {
  height: 19px;
  display: flex;
}
</style>
