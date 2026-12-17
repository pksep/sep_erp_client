<template>
  <ModalRight
    class="modal-operation-teh"
    data-testid="ModalOperationTeh"
    data-tour-id="ModalOperationTeh-Main"
    width="587px"
    :open
    @unmount-close="handleCancel"
    @unmount-support="startThisTour"
  >
    <template #title><slot /></template>

    <template #default>
      <div
        class="modal-operation-teh__content"
        data-testid="ModalOperationTeh-Content"
      >
        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-1"
        >
          <div
            class="modal-operation-teh__input-title"
            data-testid="ModalOperationTeh-Content-Block-1-Title"
          >
            Наименование:
          </div>
          <YInput
            v-model="state.form.name"
            class="secondary modal-operation-teh__input"
            data-testid="ModalOperationTeh-Content-Block-1-Input"
            data-tour-id="ModalOperationTeh-Field-VvediteNaimenovanie-1"
            placeholder="Введите наименование"
            hide-clear-button
            @change="checkNameExistingHandle"
          />
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-StartTime"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-StartTime-Title"
          >
            Расчет Начала работ для типа операции:
          </div>

          <YBaseFilter
            v-model="state.form.workStartCalcType"
            class="modal-operation-teh__filter-start-time"
            data-tour-id="ModalOperationTeh-Filter-TipRascheta-1"
            default-option="Автоматический"
            title="Тип расчета:"
            is-search
            is-use-anchor
            :disabled="isDisabledTypeStartTime"
            :options="optionsStartTime"
          />
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-Subdivisions"
        >
          <div class="modal-operation-teh__block-title">
            Выбор подразделения:
          </div>

          <FilterSubdivision
            v-model="state.form.subdivisions"
            class="modal-operation-teh__filter-subdivisions"
            data-testid="ModalOperationTeh-Subdivisions"
            data-tour-id="ModalOperationTeh-Subdivisions"
            default-option="Не выбрано"
          />
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-2"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-2-Title"
          >
            Учёт выработки сотрудником в нормо-часах
          </div>

          <div
            class="modal-operation-teh__box"
            data-testid="ModalOperationTeh-Content-Block-2-box"
          >
            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-2-box-Label-1"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-2-box-Lable-1-text"
              >
                Подготовительное
              </div>

              <YCheckbox
                v-model="state.form.preparatory"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-1-checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-2-box-Label-2"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-2-text"
              >
                Вспомогательное
              </div>

              <YCheckbox
                v-model="state.form.auxiliary"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-2-checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-2-box-Label-3"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-3-text"
              >
                Основное
              </div>

              <YCheckbox
                v-model="state.form.main"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-3-checkbox"
              />
            </label>
          </div>
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-HourlyCostBlock"
        >
          <div class="modal-operation-teh__input-title">
            Себестоимость часа работы, ₽
          </div>
          <YInputNumber
            class="secondary modal-operation-teh__input"
            data-testid="ModalOperationTeh-HourlyCost"
            :disabled="!canSave"
            :max="MAX_HOURLY_COST"
            :min="0"
            :model-value="state.form.hourlyCost"
            @update:model-value="state.form.hourlyCost = Number($event)"
          />
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-3"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-3-Title"
          >
            Прочие параметры
          </div>

          <div
            class="modal-operation-teh__box"
            data-testid="ModalOperationTeh-Content-Block-3-Box"
          >
            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-3-Box-Lable-1"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-3-Box-Lable-text"
              >
                С ЧПУ
              </div>

              <YCheckbox
                v-model="state.form.CNC"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-3-Box-Lable-checkbox"
              />
            </label>

            <div
              class="modal-operation-teh__row"
              data-testid="ModalOperationTeh-Content-Block-3-Box-row"
            >
              <label
                class="modal-operation-teh__label"
                data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-1"
              >
                <div
                  class="modal-operation-teh__label-text"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-1-text"
                >
                  Резка круга/профиля
                </div>

                <YRadio
                  v-model="state.form.cut"
                  class="modal-operation-teh__radio"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-1-radio"
                  name="cat"
                  :value="OperationTehCutType.square"
                  @click="handleClickRadio(OperationTehCutType.square)"
                />
              </label>

              <label
                class="modal-operation-teh__label"
                data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-2"
              >
                <div
                  class="modal-operation-teh__label-text"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-2-text"
                >
                  Листовая резка
                </div>

                <YRadio
                  v-model="state.form.cut"
                  class="modal-operation-teh__radio"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-2-radio"
                  name="cat"
                  :value="OperationTehCutType.list"
                  @click="handleClickRadio(OperationTehCutType.list)"
                />
              </label>
            </div>

            <YBaseFilter
              v-model="state.form.usersId"
              class="modal-operation-teh__filter"
              data-testid="ModalOperationTeh-Content-Block-3-Filter"
              data-tour-id="ModalOperationTeh-Filter-Otvetstvennye-2"
              default-option="Не выбран"
              title="Ответственные:"
              is-posible-to-clear
              is-search
              :options="usersOptions"
            />
          </div>
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-UseSection"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-UseSection-Title"
          >
            Распределение времени
          </div>

          <div
            class="modal-operation-teh__box"
            data-testid="ModalOperationTeh-Content-Block-UseSection-box"
          >
            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-2"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-2-text"
              >
                Подготовительное время (мин)
              </div>

              <YInputNumber
                v-model="state.form.preTimeMinute"
                class="modal-operation-teh__input-number"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-2-input"
                style="width: 100px"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-3"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-3-text"
              >
                Вспомогательное время (мин)
              </div>

              <YInputNumber
                v-model="state.form.helperTimeMinute"
                class="modal-operation-teh__input-number"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-3-input"
                style="width: 100px"
              />
            </label>
          </div>
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-Equipment"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-Equipment-Title"
          >
            Оборудование
          </div>

          <YTable
            v-if="state.equipments.length > 0"
            ref="dragTable"
            class="modal-operation-teh__table-list production-queue-drag-enabled"
          >
            <template #head>
              <YHeadTableRow class="modal-operation-teh__equipment-head-row">
                <YTableTh
                  aria-label="Порядок оборудования"
                  class="modal-operation-teh__equipment-th modal-operation-teh__equipment-th_drag"
                />
                <YTableTh class="modal-operation-teh__equipment-th">
                  Наименование
                </YTableTh>
                <YTableTh
                  class="modal-operation-teh__equipment-th modal-operation-teh__equipment-th_delete"
                />
              </YHeadTableRow>
            </template>

            <template #body-group>
              <draggableComponent
                v-bind="productionQueueDragOptions"
                v-model="state.equipments"
                class="table-yui-kit__body"
                handle=".modal-operation-teh__drag-handle"
                item-key="id"
                tag="tbody"
                :disabled="state.equipments.length < 2"
                @change="handleEquipmentOrderChange"
                @end="stopQueueDrag"
                @start="startQueueDrag"
                @unchoose="stopQueueDrag"
              >
                <template #item="{ element: equipment }">
                  <YTableRow
                    class="modal-operation-teh__equipment-row"
                    :data-testid="`ModalOperationTeh-Equipment-Row${equipment.id}`"
                  >
                    <YTableTd
                      class="modal-operation-teh__equipment-td modal-operation-teh__equipment-td_drag"
                    >
                      <button
                        class="modal-operation-teh__drag-handle drag-handle_active"
                        type="button"
                        :aria-label="`Изменить порядок: ${equipment.name}`"
                        :data-testid="`ModalOperationTeh-Equipment-Drag${equipment.id}`"
                        :disabled="state.equipments.length < 2"
                        @keydown.down.prevent="moveEquipment(equipment.id, 1)"
                        @keydown.up.prevent="moveEquipment(equipment.id, -1)"
                      >
                        <YIcon height="20" name="move" width="20" />
                      </button>
                    </YTableTd>

                    <YTableTd class="modal-operation-teh__equipment-td">
                      {{ equipment.name }}
                    </YTableTd>

                    <YTableTd
                      class="modal-operation-teh__equipment-td modal-operation-teh__equipment-td_delete"
                    >
                      <div
                        class="modal-operation-teh__equipment-delete-wrapper"
                      >
                        <YIcon
                          class="modal-operation-teh__equipment-delete"
                          height="24"
                          name="delete-small"
                          width="24"
                          @click="unmountDeleteEquipment(equipment.id)"
                        />
                      </div>
                    </YTableTd>
                  </YTableRow>
                </template>
              </draggableComponent>
            </template>
          </YTable>

          <YButton
            class="modal-operation-teh__equipment-button"
            data-tour-id="ModalOperationTeh-Button-DobavitIzBazy-1"
            size="small"
            @click="handleClickOnAddEquipment"
          >
            <template #left-icon>
              <YIcon height="16" name="plus" width="16" />
            </template>

            <template #default> Добавить из базы </template>
          </YButton>
        </div>
      </div>

      <ModalBaseEquipment
        :list-equipment="state.equipments"
        :open="state.isShowEquipmentChooseModal"
        @unmount-close="unmountCloseModal"
        @unmount-response="unmountSelectEquipment"
      />
    </template>

    <template #bottom>
      <div
        class="modal-operation-teh__buttons"
        data-testid="ModalOperationTeh-BOttom"
      >
        <YButton
          class="modal-operation-teh__button"
          data-testid="ModalOperationTeh-BOttom-Button-Cancle"
          data-tour-id="ModalOperationTeh-Button-Otmenit-2"
          type="outline"
          autofocus
          @click="handleCancel"
        >
          Отменить
        </YButton>

        <YButton
          v-permission-disabled="savePermission"
          class="modal-operation-teh__button"
          data-testid="ModalOperationTeh-BOttom-Confirm"
          data-tour-id="ModalOperationTeh-Button-Sohranit-3"
          :disabled="!canSave"
          @click="handleSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalOperationTehTour } from './modal-operation-teh.tour';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment.vue';
import { IOption, IOptionWithHint } from '@/components/interface';
import {
  IModalOperationTehEmit,
  IModalOperationTehProps,
  IModalOperationTehForm
} from '@/components/OperationTeh/interface';
import useOperation from '@/api/operation';
import { IListType } from '@/layouts/interfaces/interfaces';
import { usePermissionsStore } from '@/stores/permissions';
import ModalRight from '@/UI/ModalRight.vue';
import FilterSubdivision from '@/UI/Filters/FilterSubdivision.vue';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { WorkStartCalcTypeLabelEnum } from '@/utils/enums';
import { SETTINGS_OPERATIONS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import {
  OperationTehCutType,
  OperationTehTypeEntity
} from '@/views/Settings/enum';
import { isClientError } from '@pksep/reqi';
import { WorkStartCalcType } from '@pksep/zod-shared';
import { computed, reactive, useTemplateRef, watch } from 'vue';
import { Table } from '@pksep/yui';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import draggableComponent from 'vuedraggable';

defineOptions({
  name: 'ModalOperationTeh'
});
const operationApi = useOperation();
const permissionsStore = usePermissionsStore();
const MAX_HOURLY_COST = 9_999_999_999.99;

const props = defineProps<IModalOperationTehProps>();
const emit = defineEmits<IModalOperationTehEmit>();

/** Возвращает разрешение, соответствующее режиму создания или редактирования. */
const savePermission = computed(() =>
  props.typeEntity === OperationTehTypeEntity.edit
    ? SETTINGS_OPERATIONS_PERMISSIONS.update
    : SETTINGS_OPERATIONS_PERMISSIONS.create
);

/** Определяет доступность сохранения типа операции для текущей роли. */
const canSave = computed(() =>
  permissionsStore.canRequirement(savePermission.value)
);

const users = computed(() => props.users);
const usersOptions = computed<IOptionWithHint[]>(() =>
  users.value.map(user => ({
    hint: user.initial,
    key: String(user.id),
    value: user.login
  }))
);

const dragTable = useTemplateRef<InstanceType<typeof Table>>('dragTable');

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => dragTable.value?.scrollWrapperRef?.slotRef,
    () => props.open
  );

const optionsStartTime: IOption<WorkStartCalcType>[] = [
  {
    key: WorkStartCalcType.automatic,
    value: WorkStartCalcTypeLabelEnum.automatic
  },
  {
    key: WorkStartCalcType.prevOperationReadinessDate,
    value: WorkStartCalcTypeLabelEnum.prevOperationReadinessDate
  },
  {
    key: WorkStartCalcType.nextOperationWorkStart,
    value: WorkStartCalcTypeLabelEnum.nextOperationWorkStart
  }
];

const state = reactive<{
  hashObjet: any;
  form: IModalOperationTehForm;
  isShowEquipmentChooseModal: boolean;
  equipments: IListType[];
}>({
  hashObjet: {},
  form: {
    auxiliary: false,
    CNC: false,
    main: false,
    name: '',
    hourlyCost: 0,
    preparatory: false,
    cut: null,
    usersId: [],
    subdivisions: [],
    metaloworking: false,
    assembly: false,
    sclad: false,
    preTimeMinute: 0,
    helperTimeMinute: 0,
    equipmentIds: undefined,
    equipmentSort: [],
    workStartCalcType: WorkStartCalcType.automatic
  },
  isShowEquipmentChooseModal: false,
  equipments: []
});

const isDisabledTypeStartTime = computed<boolean>(
  () =>
    state.form.workStartCalcType === WorkStartCalcType.byDeficitChildren ||
    state.form.workStartCalcType === WorkStartCalcType.byStockOrderDate
);

/** Синхронизирует идентификаторы и позиции оборудования с порядком строк. */
const syncEquipmentOrder = (): void => {
  // Позиция равна индексу строки, поэтому список всегда покрывает все выбранные ID.
  state.form.equipmentIds = state.equipments.map(equipment => equipment.id);
  state.form.equipmentSort = state.equipments.map((equipment, position) => ({
    id: equipment.id,
    position
  }));
};

/** Сохраняет новый порядок после перетаскивания строк. */
const handleEquipmentOrderChange = (): void => {
  // draggableComponent уже переставил строки в state.equipments.
  syncEquipmentOrder();
};

/** Перемещает строку стрелками с клавиатуры, когда в фокусе ручка. */
const moveEquipment = (id: number, offset: number): void => {
  const currentIndex = state.equipments.findIndex(
    equipment => equipment.id === id
  );
  const nextIndex = currentIndex + offset;

  if (currentIndex < 0 || nextIndex < 0 || nextIndex >= state.equipments.length)
    return;

  // Меняем только локальный порядок до нажатия «Сохранить».
  const [equipment] = state.equipments.splice(currentIndex, 1);
  state.equipments.splice(nextIndex, 0, equipment);
  syncEquipmentOrder();
};

/** Закрывает выбор оборудования без изменения порядка строк. */
const unmountCloseModal = (): void => {
  state.isShowEquipmentChooseModal = false;
};

/** Применяет выбор оборудования, сохраняя текущий порядок оставшихся строк. */
const unmountSelectEquipment = (equipments: IListType[]): void => {
  // Оставляем порядок уже выбранных строк и добавляем новые в конец.
  const selectedById = new Map(
    equipments.map(equipment => [equipment.id, equipment])
  );
  const existing = state.equipments
    .map(equipment => selectedById.get(equipment.id))
    .filter((equipment): equipment is IListType => equipment !== undefined);
  const existingIds = new Set(existing.map(equipment => equipment.id));

  state.equipments = [
    ...existing,
    ...equipments.filter(equipment => !existingIds.has(equipment.id))
  ];
  syncEquipmentOrder();
};

/** Удаляет строку оборудования и обновляет позиции остальных. */
const unmountDeleteEquipment = (id: number): void => {
  state.equipments = state.equipments.filter(eq => eq.id !== id);
  syncEquipmentOrder();
};

/**
 * Проверяет уникальность наименования технологической операции перед сохранением.
 */
const checkNameExistingHandle = async (): Promise<boolean> => {
  // Делегируем кеширование проверенных имён общей утилите модалки.
  const result = await checkNameExistingHandleUtilit(
    state.form.name,
    state.hashObjet,
    () =>
      // Запрашиваем проверку напрямую через API-слой без обращения к store.
      operationApi.fetchCheckOperationNameExisting({
        name: state.form.name
      }),
    props.typeOperation?.id
  );

  // Возвращаем признак разрешения на сохранение формы.
  return result;
};

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleClickOnAddEquipment = (): void => {
  state.isShowEquipmentChooseModal = true;
};

/** Передаёт локальный порядок оборудования вместе с остальными полями формы. */
const handleSave = async (): Promise<void> => {
  // Программная проверка исключает событие сохранения и последующий API-запрос.
  if (!canSave.value) return;

  if (state.form.name.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return;
  }

  // Стоимость хранится в рублях с точностью до копейки.
  const { hourlyCost } = state.form;
  if (
    !Number.isFinite(hourlyCost) ||
    hourlyCost < 0 ||
    hourlyCost > MAX_HOURLY_COST ||
    Math.round(hourlyCost * 100) / 100 !== hourlyCost
  ) {
    showMessage(
      '',
      'Укажите себестоимость часа с точностью до двух знаков после запятой',
      'w'
    );
    return;
  }

  try {
    const result = await checkNameExistingHandle();
    if (result) {
      // Фиксируем актуальный порядок непосредственно перед отправкой формы.
      syncEquipmentOrder();
      emit('unmount-save', state.form);
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const handleClickRadio = (value: OperationTehCutType): void => {
  if (state.form.cut === value) state.form.cut = null;
};

/** Заполняет форму и строки оборудования в порядке, сохранённом на сервере. */
const setForm = (): void => {
  const savedPositions = new Map(
    (props.typeOperation?.equipmentSort ?? []).map(item => [
      item.id,
      item.position
    ])
  );

  // Отображаем сохранённый порядок; новые связи без позиции остаются в конце.
  state.equipments = [...(props.typeOperation?.equipments ?? [])].sort(
    (left, right) =>
      (savedPositions.get(left.id) ?? Number.MAX_SAFE_INTEGER) -
      (savedPositions.get(right.id) ?? Number.MAX_SAFE_INTEGER)
  );

  state.form = {
    auxiliary: Boolean(props.typeOperation?.helperTime),
    CNC: Boolean(props.typeOperation?.cpu),
    main: Boolean(props.typeOperation?.mainTime),
    name: props.typeOperation?.name || '',
    hourlyCost: props.typeOperation?.hourlyCost ?? 0,
    preparatory: Boolean(props.typeOperation?.preTime),
    cut: props.typeOperation?.list
      ? OperationTehCutType.list
      : props.typeOperation?.square
        ? OperationTehCutType.square
        : null,
    usersId: props.typeOperation?.users.map(user => String(user.id)) || [],
    // Копия списка не меняет исходную запись при выборе и отмене формы.
    subdivisions: [...(props.typeOperation?.subdivisions ?? [])],
    metaloworking: Boolean(props.typeOperation?.metaloworking),
    assembly: Boolean(props.typeOperation?.assembly),
    sclad: Boolean(props.typeOperation?.sclad),
    preTimeMinute: Number(props.typeOperation?.preTimeMinute || 0),
    helperTimeMinute: Number(props.typeOperation?.helperTimeMinute || 0),
    equipmentIds: state.equipments.map(equipment => equipment.id),
    equipmentSort: state.equipments.map((equipment, position) => ({
      id: equipment.id,
      position
    })),
    workStartCalcType:
      props.typeOperation?.workStartCalcType || WorkStartCalcType.automatic
  };
};

watch(
  () => props.open,
  () => {
    if (props.open) setForm();
    else {
      state.hashObjet = {};
      state.form.name = '';
      state.form.hourlyCost = 0;
      state.form.equipmentIds = [];
      state.form.equipmentSort = [];
      state.form.subdivisions = [];
      state.equipments = [];
    }
  },
  { immediate: true }
);

const { startThisTour } = useTour(
  'modal-operation-teh-tour',
  modalOperationTehTour
);
</script>

<style scoped>
.modal-operation-teh__table-list {
  max-height: calc(100dvh - 260px);
}

.modal-operation-teh__content,
.modal-operation-teh__block,
.modal-operation-teh__box {
  display: flex;
  flex-direction: column;
}

.modal-operation-teh__content {
  gap: 20px;
}

.modal-operation-teh__block {
  gap: 10px;
}

.modal-operation-teh__block-title {
  font-size: 18px;
}

.modal-operation-teh__filter-subdivisions {
  align-self: flex-start;
}

.modal-operation-teh__box {
  padding: 20px;
  background-color: var(--surface-input-secondary);
  border-radius: 10px;

  gap: 15px;
}

.modal-operation-teh__label {
  display: flex;
  align-items: center;
  gap: 10px;

  cursor: pointer;
}

.modal-operation-teh__label-text {
  font-size: 16px;
  line-height: 18px;
}

.modal-operation-teh__checkbox {
  margin: 0;
}

.modal-operation-teh__row {
  display: flex;
  gap: 20px;
}

.modal-operation-teh__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
.modal-operation-teh__filter {
  --options-max-height: 280px;
}

:deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  font-size: 14px;
  line-height: 21px;
}

.modal-operation-teh__equipment-button {
  align-self: flex-start;
}

.modal-operation-teh__equipment-th {
  height: 40px;
}

.modal-operation-teh__equipment-th_drag {
  width: 50px;
}

.modal-operation-teh__equipment-th_delete {
  width: 50px;
}

.modal-operation-teh__equipment-td {
  --td-vertical-padding: 7px;
}

.modal-operation-teh__equipment-td_drag {
  text-align: center;
}

.modal-operation-teh__drag-handle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: grab;
}

.modal-operation-teh__drag-handle:active {
  cursor: grabbing;
}

.modal-operation-teh__drag-handle:disabled {
  cursor: default;
  opacity: 0.5;
}

.modal-operation-teh__drag-handle:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.modal-operation-teh__equipment-delete-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-operation-teh__equipment-delete {
  color: var(--status-error);
}

.modal-operation-teh__input {
  background-color: var(--surface-input-secondary);
}

.modal-operation-teh__input-number {
  background-color: var(--table-surface);
}
</style>
