<template>
  <ModalRight
    class="modal-type"
    data-testid="ModalType"
    data-tour-id="ModalType-Main"
    width="639px"
    :open
    @unmount-close="handleCancel"
    @unmount-support="startThisTour"
  >
    <template #title> <slot name="title" /> </template>

    <template #default>
      <div class="modal-type__content" data-testid="ModalType-Content">
        <div
          class="modal-type__label"
          data-testid="ModalType-Content-Label"
          data-tour-id="ModalType-NameField"
        >
          <div
            class="modal-type__label-text"
            data-testid="ModalType-Content-LabelText"
          >
            Наименование:
          </div>

          <YInput
            v-model="state.nameType"
            class="minor"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
          />
        </div>

        <div
          v-if="state.workpieceMassFormulaOptions.length"
          class="modal-type__formula"
          data-testid="ModalType-Content-Formula"
          data-tour-id="ModalType-Formula"
        >
          <YBaseFilter
            v-model="state.selectedWorkpieceMassFormulaKey"
            class="modal-type__formula-filter"
            data-testid="ModalType-Content-Formula-Filter"
            default-option="Не выбрана"
            title="Формула расчета массы заготовки:"
            is-posible-to-clear
            is-search
            :options="state.workpieceMassFormulaOptions"
          />
        </div>

        <div
          v-if="instance === 1"
          class="modal-type__characters"
          data-testid="ModalType-Content-Characters"
          data-tour-id="ModalType-Characteristics"
        >
          <div
            class="modal-type__characters-title"
            data-testid="ModalType-Content-Characters-Title"
          >
            Характеристики
          </div>

          <YTable data-testid="ModalType-Content-Characters-Table">
            <template #colspan>
              <col
                class="modal-type__col"
                data-testid="ModalType-Content-Characters-col-1"
              />
              <col
                class="modal-type__col"
                data-testid="ModalType-Content-Characters-col-2"
              />
              <col
                class="modal-type__col"
                data-testid="ModalType-Content-Characters-col-3"
              />
              <col
                class="modal-type__col"
                data-testid="ModalType-Content-Characters-col-4"
              />
            </template>

            <template #head>
              <YHeadTableRow
                data-testid="ModalType-Content-Characters-Table-HeadRow"
              >
                <YTableTh
                  class="modal-type__th"
                  data-testid="ModalType-Content-Characters-Table-HeadRow-th-1"
                  data-tour-id="ModalType-Table-Checkbox"
                />

                <YTableTh
                  class="modal-type__th"
                  data-testid="ModalType-Content-Characters-Table-HeadRow-th-2"
                  data-tour-id="ModalType-Table-Name"
                  >Наименование</YTableTh
                >

                <YTableTh
                  class="modal-type__th"
                  data-testid="ModalType-Content-Characters-Table-HeadRow-th-3"
                  data-tour-id="ModalType-Table-MeasurementUnit"
                  >ЕИ</YTableTh
                >

                <YTableTh
                  class="modal-type__th"
                  data-testid="ModalType-Content-Characters-Table-HeadRow-th-4"
                  data-tour-id="ModalType-Table-Value"
                  >Значение</YTableTh
                >
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                v-for="(row, idx) in state.characters"
                :key="idx"
                class="modal-type__row"
                :class="{
                  'modal-type__row_disabled': !row.isActive
                }"
                :data-testid="`ModalType-Content-Characters-Table-Row-${idx}`"
              >
                <YTableTd
                  class="modal-type__col"
                  :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-1`"
                >
                  <div
                    class="modal-type__wrapper-checkbox"
                    :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-1-WrapperCheckbox`"
                  >
                    <YCheckbox
                      v-model="row.isActive"
                      size="small"
                      :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-1-WrapperCheckbox-Checkbox`"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="modal-type__td modal-type__col"
                  :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-2`"
                >
                  {{ row.name }}
                </YTableTd>

                <YTableTd
                  class="modal-type__td modal-type__col modal-type__col-center"
                  :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-3`"
                >
                  {{ getWorkpieceUnitLabel(row.measure) }}
                </YTableTd>

                <YTableTd
                  class="modal-type__td modal-type__col"
                  :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4`"
                >
                  <div
                    class="modal-type__radios"
                    :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios`"
                  >
                    <label
                      class="modal-type__radio-label"
                      :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-1`"
                    >
                      <div
                        class="modal-type__radio-text"
                        :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-1-RadioText`"
                      >
                        Постоянное
                      </div>
                      <YRadio
                        v-model="row.type"
                        class="modal-type__radio"
                        :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-1-Radio`"
                        :disabled="!row.isActive"
                        :name="row.name"
                        :value="MaterialCharacterTypeEnum.permanent"
                      />
                    </label>

                    <label
                      class="modal-type__radio-label"
                      :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-2`"
                    >
                      <div
                        class="modal-type__radio-text"
                        :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-2-RadioText`"
                      >
                        Переменное
                      </div>
                      <YRadio
                        v-model="row.type"
                        class="modal-type__radio"
                        :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-2-Radio`"
                        :disabled="!row.isActive"
                        :name="row.name"
                        :value="MaterialCharacterTypeEnum.variable"
                      />
                    </label>
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-type__buttons" data-testid="ModalType-Content-Buttons">
        <YButton
          data-testid="ModalType-Content-Buttons-Button-1"
          data-tour-id="ModalType-ButtonCancel"
          type="outline"
          autofocus
          @click="handleCancel"
          >Отменить</YButton
        >
        <YButton
          v-permission-disabled="savePermission"
          data-testid="ModalType-Content-Buttons-Button-2"
          data-tour-id="ModalType-ButtonSave"
          :disabled="!canSave"
          @click="create"
          >Сохранить</YButton
        >
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /materials/3 5. Расходные материалы (типы и подтипы)
 * [DiscoveryConditions]:
 * Кликнул на "Создать тип" или "Редактировать"
 */

import { computed, onMounted, reactive, watch } from 'vue';

import { checkNameExistingHandleUtilit, showMessage } from '@/utils';

import ModalRight from '@/UI/ModalRight.vue';
import { useTour } from '@/extensions/use-tour';
import { modalTypeTour } from './modal-type.tour';
import { getWorkpieceUnitLabel } from '@/components/Materials/constants/workpiece-unit-labels';

import type { IOption } from '@/components/interface';

import { MaterialCharacterTypeEnum } from '@/components/Materials/enums/enums';
import type {
  IMaterialCharacter,
  IModalTypeEmit,
  IModalTypeProps,
  TCharacter,
  TItemCharacteristics
} from '@/components/Materials/interfaces/interfaces';
import { TypeSubTypeEntities } from '@pksep/zod-shared';
import useMaterials, {
  type IWorkpieceMassFormula,
  type IWorkpieceMassFormulasResponse
} from '@/api/materials';
import { isClientError } from '@pksep/reqi';
import { usePermissionsStore } from '@/stores/permissions';
import { SETTINGS_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const permissionsStore = usePermissionsStore();
const { fetchWorkpieceMassSettings, fetchCheckMaterialNameExisting } =
  useMaterials();
let shouldSkipFormulaSync = false;

defineOptions({
  name: 'ModalType'
});

const props = defineProps<IModalTypeProps>();
const emit = defineEmits<IModalTypeEmit>();

/** Возвращает разрешение, соответствующее режиму создания или редактирования. */
const savePermission = computed(() =>
  props.typeMaterial
    ? SETTINGS_MATERIALS_PERMISSIONS.update
    : SETTINGS_MATERIALS_PERMISSIONS.create
);

/** Определяет доступность сохранения типа материала для текущей роли. */
const canSave = computed(() =>
  permissionsStore.canRequirement(savePermission.value)
);

const { startThisTour } = useTour('modal-type', modalTypeTour);

const getEmptyCharacters = (): Record<TCharacter, IMaterialCharacter> =>
  ({}) as Record<TCharacter, IMaterialCharacter>;

const copyCharacters = (
  characters: Record<TCharacter, IMaterialCharacter>
): Record<TCharacter, IMaterialCharacter> =>
  JSON.parse(JSON.stringify(characters));

const state = reactive<{
  nameType: string;
  density: any;
  hashObjet: any;
  characters: Record<TCharacter, IMaterialCharacter>;
  defaultCharacteristics: Record<TCharacter, IMaterialCharacter>;
  defaultFormulas: IWorkpieceMassFormula[];
  workpieceMassFormulas: IWorkpieceMassFormula[];
  workpieceMassFormulaOptions: IOption<string>[];
  selectedWorkpieceMassFormulaKey: string | null;
}>({
  hashObjet: {},
  nameType: '',
  density: null,
  characters: getEmptyCharacters(),
  defaultCharacteristics: getEmptyCharacters(),
  defaultFormulas: [],
  workpieceMassFormulas: [],
  workpieceMassFormulaOptions: [],
  selectedWorkpieceMassFormulaKey: null
});

const syncCharactersWithState = (
  characters: Record<TCharacter, IMaterialCharacter>
): void => {
  const nextCharacters = copyCharacters(characters);

  for (const key of Object.keys(state.characters) as TCharacter[]) {
    if (!(key in nextCharacters)) {
      delete state.characters[key];
    }
  }

  for (const [key, value] of Object.entries(nextCharacters)) {
    const characterKey = key as TCharacter;

    if (!state.characters[characterKey]) {
      state.characters[characterKey] = value;
      continue;
    }

    Object.assign(state.characters[characterKey], value);
  }
};

const resetToDefaults = (): void => {
  state.nameType = '';
  syncCharactersWithState(state.defaultCharacteristics);
  state.selectedWorkpieceMassFormulaKey = null;
};

const syncCharactersByFormula = (formulaKey: string | null): void => {
  syncCharactersWithState(state.defaultCharacteristics);

  if (!formulaKey) return;

  const formula = state.defaultFormulas.find(item => item.key === formulaKey);
  if (!formula) return;

  for (const variable of formula.variables) {
    if (!(variable.key in state.characters)) continue;

    const characterKey = variable.key as TCharacter;
    state.characters[characterKey].isActive = true;
  }
};

onMounted(async () => {
  await fetchWorkpieceMassFormulaSettings();
  resetToDefaults();

  if (props.open) setCharacters();
});

watch(
  () => props.open,
  () => {
    if (props.open) {
      setCharacters();
      return;
    }

    shouldSkipFormulaSync = false;
    resetToDefaults();
  }
);

watch(
  () => state.selectedWorkpieceMassFormulaKey,
  formulaKey => {
    if (shouldSkipFormulaSync) {
      shouldSkipFormulaSync = false;
      return;
    }

    syncCharactersByFormula(formulaKey);
  }
);

const handleCancel = () => {
  emit('unmount-close');
};

const setCharacters = () => {
  state.hashObjet = {};

  if (props.typeMaterial) {
    state.nameType = props.typeMaterial.name;
    syncCharactersWithState(state.defaultCharacteristics);

    const initialFormulaKey =
      props.typeMaterial.workpieceMassFormulaKey || null;
    shouldSkipFormulaSync = initialFormulaKey !== null;
    state.selectedWorkpieceMassFormulaKey = initialFormulaKey;

    if (state.selectedWorkpieceMassFormulaKey) {
      syncCharactersByFormula(state.selectedWorkpieceMassFormulaKey);
    }

    if (props.instance === 1 && props.typeMaterial.characteristics) {
      for (const [key, value] of Object.entries(
        props.typeMaterial.characteristics
      )) {
        state.characters[key] = {
          id: value.edizmId,
          isActive: value.znach !== null,
          name: state.characters[key].name,
          measure: value.shortName,
          type: value.znach ? value.znach : MaterialCharacterTypeEnum.permanent
        };
      }
    }

    return;
  }

  shouldSkipFormulaSync = false;
  resetToDefaults();
};

const fetchWorkpieceMassFormulaSettings = async (): Promise<void> => {
  const result: IWorkpieceMassFormulasResponse =
    await fetchWorkpieceMassSettings();

  state.defaultCharacteristics = Object.fromEntries(
    Object.entries(result.defaultCharacteristics).map(([key, value]) => [
      key,
      {
        ...value,
        isActive: false,
        type: MaterialCharacterTypeEnum.permanent
      }
    ])
  ) as Record<TCharacter, IMaterialCharacter>;
  state.defaultFormulas = result.defaultFormulas;
  state.workpieceMassFormulaOptions = state.defaultFormulas.map(formula => ({
    key: formula.key,
    value: `${formula.name}: ${formula.description}`
  }));
};

/** Проверяет уникальность введённого наименования типа материала. */
const checkNameExistingHandle = async (): Promise<boolean> => {
  // Передаём утилите прямой API-запрос и текущее состояние формы.
  const result = await checkNameExistingHandleUtilit(
    state.nameType,
    state.hashObjet,
    () =>
      fetchCheckMaterialNameExisting({
        name: state.nameType,
        type: TypeSubTypeEntities.type
      }),
    props.typeMaterial?.id
  );

  // Возвращаем результат проверки обработчику сохранения.
  return result;
};

const getCharacteries = (): Partial<TItemCharacteristics> => {
  const result: Partial<TItemCharacteristics> = {};

  for (const [key, value] of Object.entries(state.characters)) {
    result[key] = {
      edizmId: value.id,
      shortName: value.measure,
      znach: value.isActive ? value.type : null
    };
  }

  return result;
};

const create = async (): Promise<void> => {
  // Программная проверка исключает запрос даже при вызове обработчика не через UI.
  if (!canSave.value) return;

  if (state.nameType.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return;
  }

  try {
    const result = await checkNameExistingHandle();
    if (result) {
      emit('unmount', {
        name: state.nameType,
        density: state.density,
        characteristics: getCharacteries(),
        workpieceMassFormulaKey: state.selectedWorkpieceMassFormulaKey || null,
        typeMaterial: props.typeMaterial
      });

      emit('unmount-close');
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};
</script>

<style scoped>
.modal-type__content,
.modal-type__label,
.modal-type__radios,
.modal-type__formula {
  display: flex;
  flex-direction: column;
}

.modal-type:deep(.modal-right__main_with-bottom) {
  padding-bottom: 0;
}

.modal-type__content {
  gap: 20px;
}

.modal-type__label {
  gap: 10px;
}

.modal-type__formula {
  gap: 10px;
}

.modal-type__formula-filter:deep(.filter__header) {
  width: fit-content;
  max-width: 580px;
}

.modal-type__formula-filter:deep(.select-list-yui-kit__list) {
  display: grid;
  width: max-content !important;
}

.modal-type__row {
  --text-primary: #1d2433;
}

.modal-type__row_disabled {
  --text-primary: var(--text-secondary);
}

.modal-type__row_disabled .modal-type__td {
  background-color: var(--table-background-color);
}
.modal-type__row_disabled .modal-type__td {
  background-color: var(--button-neutral-color);
}

.modal-type__row_disabled .modal-type__radio-label {
  cursor: default;
}
.modal-type__td {
  color: var(--text-primary);
}
.modal-type__th {
  --th-vertical-padding: 18px;
}

.modal-type__characters {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-type__characters-title {
  font-size: 18px;
  color: var(--text-primary);
}

.modal-type__wrapper-checkbox {
  display: flex;
  justify-content: center;
}

.modal-type__col {
  height: 67px;
}

.modal-type__col:first-child {
  width: 26px;
}

.modal-type__col:nth-child(2) {
  width: clamp(150px, 274px, 100%);
}

.modal-type__col:nth-child(3) {
  width: 50px;
}

.modal-type__col:nth-child(4) {
  width: 180px;
}

.modal-type__radios {
  gap: 9px;
}

.modal-type__radio-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;

  cursor: pointer;
}

.modal-type__radio {
  margin: 0;
}

.modal-type__type {
  font-size: 18px;
}

.modal-type__span {
  color: var(--text-brand);
}

.modal-type__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
.modal-type__col-center {
  text-align: center;
}
</style>
