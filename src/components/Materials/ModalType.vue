<template>
  <ModalRight
    class="modal-type"
    data-testid="ModalType"
    width="639px"
    @unmount-close="handleCancel"
  >
    <template #title> <slot name="title" /> </template>

    <template #default>
      <div class="modal-type__content" data-testid="ModalType-Content">
        <div class="modal-type__label" data-testid="ModalType-Content-Label">
          <div
            class="modal-type__label-text"
            data-testid="ModalType-Content-LabelText"
          >
            Наименование:
          </div>

          <YInput
            placeholder="Введите наименование"
            class="minor"
            @change="checkNameExistingHandle"
            v-model="state.nameType"
          />
        </div>

        <div
          v-if="instance === 1"
          class="modal-type__characters"
          data-testid="ModalType-Content-Characters"
        >
          <div
            class="modal-type__characters-title"
            data-testid="ModalType-Content-Characters-Title"
          >
            Характеристики
          </div>

          <YTable data-testid="ModalType-Content-Characters-Table">
            <template #colgroup>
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
                />

                <YTableTh
                  class="modal-type__th"
                  data-testid="ModalType-Content-Characters-Table-HeadRow-th-2"
                  >Наименование</YTableTh
                >

                <YTableTh
                  class="modal-type__th"
                  data-testid="ModalType-Content-Characters-Table-HeadRow-th-3"
                  >ЕИ</YTableTh
                >

                <YTableTh
                  class="modal-type__th"
                  data-testid="ModalType-Content-Characters-Table-HeadRow-th-4"
                  >Значение</YTableTh
                >
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                v-for="(row, idx) in state.characters"
                :key="idx"
                class="modal-type__row"
                :data-testid="`ModalType-Content-Characters-Table-Row-${idx}`"
                :class="{
                  'modal-type__row_disabled': !row.isActive
                }"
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
                  class="modal-type__td modal-type__col"
                  :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-3`"
                >
                  {{ row.measure }}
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
                        :disabled="!row.isActive"
                        :name="row.name"
                        :value="MaterialCharacterTypeEnum.permanent"
                        :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-1-Radio`"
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
                        :disabled="!row.isActive"
                        class="modal-type__radio"
                        :name="row.name"
                        :value="MaterialCharacterTypeEnum.variable"
                        :data-testid="`ModalType-Content-Characters-Table-Row-${idx}-Td-4-Radios-RadioLabel-2-Radio`"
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
      <div
        v-if="hasAcess"
        class="modal-type__buttons"
        data-testid="ModalType-Content-Buttons"
      >
        <YButton
          autofocus
          type="outline"
          @click="handleCancel"
          data-testid="ModalType-Content-Buttons-Button-1"
          >Отменить</YButton
        >
        <YButton
          @click="create"
          data-testid="ModalType-Content-Buttons-Button-2"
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

import { computed, onMounted, reactive } from 'vue';

import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';

import ModalRight from '@/UI/ModalRight.vue';

import { MaterialCharacterTypeEnum } from '@/components/Materials/enums/enums';
import type {
  IMaterialCharacter,
  IModalTypeEmit,
  IModalTypeProps,
  TCharacter,
  TItemCharacteristics
} from '@/components/Materials/interfaces/interfaces';
import { sha256 } from 'js-sha256';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';
import { useMaterialStore } from '@/stores/material';

const authStore = useAuthStore();
const materialStore = useMaterialStore();

const props = defineProps<IModalTypeProps>();
const emit = defineEmits<IModalTypeEmit>();

const hasAcess = computed(() =>
  authStore.hasRoleAccess('baseMaterial', 'changeEverything')
);

const state = reactive<{
  nameType: string;
  density: any;
  hashObjet: any;
  characters: Record<TCharacter, IMaterialCharacter>;
}>({
  hashObjet: {},
  nameType: '',
  density: null,
  characters: {
    length: {
      id: 6,
      isActive: false,
      name: 'Длина (Д)',
      measure: 'мм',
      type: MaterialCharacterTypeEnum.permanent
    },
    width: {
      id: 6,
      isActive: false,
      name: 'Ширина (Ш)',
      measure: 'мм',
      type: MaterialCharacterTypeEnum.permanent
    },
    height: {
      id: 6,
      isActive: false,
      name: 'Высота (В)',
      measure: 'мм',
      type: MaterialCharacterTypeEnum.permanent
    },
    wallThickness: {
      id: 6,
      isActive: false,
      name: 'Толщина стенки (ТС)',
      measure: 'мм',
      type: MaterialCharacterTypeEnum.permanent
    },
    outsideDiameter: {
      id: 6,
      isActive: false,
      name: 'Наружный диаметр (НД)',
      measure: 'мм',
      type: MaterialCharacterTypeEnum.permanent
    },
    thickness: {
      id: 6,
      isActive: false,
      name: 'Толщина (Т)',
      measure: 'мм',
      type: MaterialCharacterTypeEnum.permanent
    },
    areaCrossSectional: {
      id: 8,
      isActive: true,
      name: 'Площадь сечения (ПС)',
      measure: 'м.кв',
      type: MaterialCharacterTypeEnum.variable
    }
  }
});

const handleCancel = () => {
  emit('unmount-close');
};

const setCharacters = () => {
  if (props.typeMaterial) {
    state.nameType = props.typeMaterial.name;

    if (props.instance === 1) {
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
  }
};

const checkNameExistingHandle = async (): Promise<boolean> => {
  const hash = sha256(state.nameType);

  let materialThisSameNameId;
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    materialThisSameNameId = state.hashObjet[hash];
  } else {
    materialThisSameNameId = await materialStore.checkNameExisting({
      name: state.nameType,
      type: TypeSubTypeEntities.type
    });
    state.hashObjet[hash] = materialThisSameNameId;
  }

  const isNotUniq =
    (props.typeMaterial?.id !== materialThisSameNameId ||
      !props.typeMaterial?.id) &&
    materialThisSameNameId;

  if (isNotUniq) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }

  return true;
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
  if (state.nameType.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return;
  }
  const result = await checkNameExistingHandle();
  if (result) {
    emit('unmount', {
      name: state.nameType,
      density: state.density,
      characteristics: getCharacteries(),
      typeMaterial: props.typeMaterial
    });

    emit('unmount-close');
  }
};

onMounted(() => {
  setCharacters();
});
</script>

<style scoped>
.modal-type__content,
.modal-type__label,
.modal-type__radios {
  display: flex;
  flex-direction: column;
}

.modal-type__content {
  gap: 20px;
}

.modal-type__label {
  gap: 10px;
}

.modal-type__row {
  --text-color: #1d2433;
}

.modal-type__row_disabled {
  --text-color: var(--grey6);
}

.modal-type__row_disabled .modal-type__td {
  background-color: var(--table-background-color);
}
.modal-type__row_disabled .modal-type__td {
  background-color: var(--grey1);
}

.modal-type__row_disabled .modal-type__radio-label {
  cursor: default;
}
.modal-type__td {
  color: var(--text-color);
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
  color: var(--black);
}

.modal-type__wrapper-checkbox {
  display: flex;
  justify-content: center;
}

.modal-type__col:first-child {
  width: 8.981001727%;
}

.modal-type__col:nth-child(2) {
  width: 53.540587219%;
}

.modal-type__col:nth-child(3) {
  width: 12.435233161%;
}

.modal-type__col:nth-child(4) {
  width: 25.043177893%;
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
  color: var(--blue1);
}

.modal-type__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
