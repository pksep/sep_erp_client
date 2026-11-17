<template>
  <ModalRight
    class="modal-subtype"
    data-testid="ModalSubtype"
    data-tour-id="ModalSubtype-Main"
    width="639px"
    :open
    @unmount-close="handleCancel"
    @unmount-support="startThisTour"
  >
    <template #title> <slot name="title" /> </template>

    <template #default>
      <div class="modal-subtype__content" data-testid="ModalSubtype-Content">
        <div data-tour-id="ModalSubtype-TypeFilter">
          <FilterTypeMaterial
            v-model="state.typeIds"
            data-testid="ModalSubtype-Content-FilterTypeMaterial"
            :instance="props.instance"
          />
        </div>

        <div
          class="modal-subtype__label"
          data-testid="ModalSubtype-Content_Label"
          data-tour-id="ModalSubtype-NameField"
        >
          <div
            class="modal-subtype__label-text"
            data-testid="ModalSubtype-Content-Label-text"
          >
            Наименование:
          </div>

          <YInput
            v-model="state.nameType"
            class="secondary"
            data-testid="ModalSubtype-Content-NameInput"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
          />
        </div>

        <div
          v-if="instance === 1"
          class="modal-subtype__characters"
          data-testid="ModalSubtype-Content-Characters"
          data-tour-id="ModalSubtype-Characteristics"
        >
          <div
            class="modal-subtype__characters-title"
            data-testid="ModalType-Content-Characters-Title"
          >
            Характеристики
          </div>
          <YTable
            class="modal-subtype__table"
            data-testid="ModalSubtype-Content-Characters-Table"
          >
            <template #colgroup>
              <col
                class="modal-subtype__col"
                data-testid="ModalSubtype-Content-Characters-Col-1"
              />
              <col
                class="modal-subtype__col"
                data-testid="ModalSubtype-Content-Characters-Col-2"
              />
              <col
                class="modal-subtype__col"
                data-testid="ModalSubtype-Content-Characters-Col-3"
              />
            </template>

            <template #head>
              <YHeadTableRowNew
                data-testid="ModalSubtype-Content-Characters-HeadRow"
              >
                <YTableTh
                  class="modal-subtype__th"
                  data-testid="ModalSubtype-Content-Characters-HeadRow-Th-1"
                >
                  Наименование
                </YTableTh>

                <YTableTh
                  class="modal-subtype__th"
                  data-testid="ModalSubtype-Content-Characters-HeadRow-Th-2"
                >
                  ЕИ
                </YTableTh>

                <YTableTh
                  class="modal-subtype__th"
                  data-testid="ModalSubtype-Content-Characters-HeadRow-Th-3"
                >
                  Значение
                </YTableTh>
              </YHeadTableRowNew>
            </template>

            <template #body>
              <YTableRowNew data-testid="ModalSubtype-Content-Characters-Row">
                <YTableTd
                  class="modal-subtype__col"
                  data-testid="ModalSubtype-Content-Characters-Row-Td-1"
                >
                  Плотность
                </YTableTd>
                <YTableTd
                  class="modal-subtype__col"
                  data-testid="ModalSubtype-Content-Characters-Row-Td-2"
                >
                  кг/м.Куб
                </YTableTd>
                <YTableTd
                  class="modal-subtype__td modal-subtype__td_input modal-subtype__col"
                  data-testid="ModalSubtype-Content-Characters-Row-Td-3"
                >
                  <YInputNumber
                    v-model="state.density"
                    class="modal-subtype__input secondary"
                    min="0"
                    size="small"
                  />
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTable>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-subtype__buttons"
        data-testid="ModalSubtype-Content-Buttons"
      >
        <YButton
          data-testid="ModalSubtype-Content-Button-1"
          data-tour-id="ModalSubtype-ButtonCancel"
          type="outline"
          autofocus
          @click="handleCancel"
        >
          Отменить
        </YButton>

        <YButton
          v-permission-disabled="savePermission"
          data-testid="ModalSubtype-Content-Button-2"
          data-tour-id="ModalSubtype-ButtonSave"
          :disabled="isDisabledCreate || !canSave"
          @click="create"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /materials/3 5. Расходные материалы (типы и подтипы)
 * [DiscoveryConditions]:
 * Кликнул на "Создать подтип" или "Редактировать"
 */

import {
  IModalSubtypeEmit,
  IModalSubtypeProps
} from '@/components/Materials/interfaces/interfaces';
import { usePermissionsStore } from '@/stores/permissions';
import { useTour } from '@/extensions/use-tour';
import FilterTypeMaterial from '@/UI/Filters/FilterTypeMaterial.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { TypeSubTypeEntities } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';
import { modalSubtypeTour } from './modal-subtype.tour';
import { SETTINGS_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { isClientError } from '@pksep/reqi';
import useMaterials from '@/api/materials';

defineOptions({
  name: 'ModalSubtype'
});

const { fetchCheckMaterialNameExisting } = useMaterials();
const permissionsStore = usePermissionsStore();

const props = defineProps<IModalSubtypeProps>();
const emit = defineEmits<IModalSubtypeEmit>();

/** Возвращает разрешение, соответствующее режиму создания или редактирования. */
const savePermission = computed(() =>
  props.subtypeMaterial
    ? SETTINGS_MATERIALS_PERMISSIONS.update
    : SETTINGS_MATERIALS_PERMISSIONS.create
);

/** Определяет доступность сохранения подтипа материала для текущей роли. */
const canSave = computed(() =>
  permissionsStore.canRequirement(savePermission.value)
);

const { startThisTour } = useTour('modal-subtype', modalSubtypeTour);

const state = reactive<{
  density: number;
  nameType: string;
  typeIds: string[];
  initTypeIds: string[];
  hashObjet: any;
}>({
  hashObjet: {},
  density: 0,
  nameType: '',
  typeIds: [],
  initTypeIds: []
});

const isDisabledCreate = computed(() => state.typeIds.length === 0);

watch(
  () => props.open,
  () => {
    setData();

    if (!props.open) {
      state.density = 0;
      state.initTypeIds = [];
    }
  }
);

const handleCancel = () => {
  emit('unmount-close');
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
        typeMaterial: props.subtypeMaterial,
        typeIds: state.typeIds.map(id => Number(id))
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

/** Проверяет уникальность введённого наименования подтипа материала. */
const checkNameExistingHandle = async (): Promise<boolean> => {
  // Передаём утилите прямой API-запрос и текущее состояние формы.
  const result = await checkNameExistingHandleUtilit(
    state.nameType,
    state.hashObjet,
    () =>
      fetchCheckMaterialNameExisting({
        name: state.nameType,
        type: TypeSubTypeEntities.subtype
      }),
    props.subtypeMaterial?.id
  );

  // Возвращаем результат проверки обработчику сохранения.
  return result;
};

const setData = () => {
  state.hashObjet = {};
  const parentNames = props.subtypeMaterial
    ? props.subtypeMaterial.typeMaterials || []
    : props.typeMaterial
      ? [props.typeMaterial]
      : null;

  const types = parentNames.filter(type => !type.ban);

  state.typeIds = types.map(type => String(type.id));
  state.initTypeIds = types.map(type => String(type.id));

  if (props.subtypeMaterial) {
    state.nameType = props.subtypeMaterial.name;
    if (props.instance === 1) {
      state.density = props.subtypeMaterial.density;
    }
  } else {
    state.nameType = '';
  }
};
</script>

<style scoped>
.modal-subtype__content,
.modal-subtype__label,
.modal-subtype__radios {
  display: flex;
  flex-direction: column;
}

.modal-subtype__content {
  gap: 20px;
}

.modal-subtype__label {
  gap: 10px;
}
.modal-subtype__row {
  --text-primary: #1d2433;
}

.modal-subtype__row_disabled {
  --text-primary: var(--text-secondary);
}

.modal-subtype__row_disabled .modal-subtype__td {
  background-color: var(--table-background-color);
}
.modal-subtype__row_disabled .modal-subtype__td {
  background-color: var(--button-neutral-color);
}
.modal-subtype .modal-subtype__th {
  --th-horizontal-padding: 8px;
  --th-vertical-padding: 11px;
}

.modal-subtype__td_input {
  --td-vertical-padding: 4.5px;
}
.modal-subtype__row_disabled .modal-subtype__radio-label {
  cursor: default;
}

.modal-subtype .modal-subtype__col {
  --td-vertical-padding: 4.5px;
}
.modal-subtype__td {
  color: var(--text-primary);
}

.modal-subtype__wrapper-checkbox {
  display: flex;
  justify-content: center;
}

.modal-subtype__col:first-child {
  width: 287px;
}

.modal-subtype__col:nth-child(2) {
  width: 88px;
}

.modal-subtype__col:nth-child(3) {
  width: 150px;
}

.modal-subtype__radios {
  gap: 9px;
}

.modal-subtype__radio-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;

  cursor: pointer;
}

.modal-subtype__type {
  font-size: 18px;
}
.modal-subtype__characters {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.modal-subtype__characters-title {
  font-size: 18px;
  color: var(--text-primary);
}

.modal-subtype__span {
  color: var(--text-brand);
}

.modal-subtype .modal-subtype__input {
  width: 100%;
  margin: 0;
}
.modal-subtype__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

:deep(.modal-subtype__wrapper-checkbox .checkbox-yui-kit) {
  padding: 2px;
}
</style>
