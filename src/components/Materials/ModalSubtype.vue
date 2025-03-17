<template>
  <ModalRight
    class="modal-subtype"
    width="639px"
    data-testid="ModalSubtype"
    @unmount-close="handleCancel"
  >
    <template #title> <slot name="title" /> </template>

    <template #default>
      <div class="modal-subtype__content" data-testid="ModalSubtype-Content">
        <div
          v-if="typeString"
          class="modal-subtype__type"
          data-testid="ModalSubtype-Content-Type"
        >
          <span
            class="modal-subtype__span"
            data-testid="ModalSubtype-Content-Type-Span"
          >
            Тип:
          </span>
          {{ typeString }}
        </div>

        <div
          class="modal-subtype__label"
          data-testid="ModalSubtype-Content_Label"
        >
          <div
            class="modal-subtype__label-text"
            data-testid="ModalSubtype-Content-Label-text"
          >
            Наименование:
          </div>

          <YInput
            data-testid="ModalSubtype-Content-NameInput"
            placeholder="Введите наименование"
            class="minor"
            v-model="nameType"
          />
        </div>

        <div
          v-if="instance === 1"
          class="modal-subtype__characters"
          data-testid="ModalSubtype-Content-Characters"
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
              <YHeadTableRow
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
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow data-testid="ModalSubtype-Content-Characters-Row">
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
                    v-model="density"
                    min="0"
                    class="minor modal-subtype__input"
                    size="small"
                  />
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
        class="modal-subtype__buttons"
        data-testid="ModalSubtype-Content-Buttons"
      >
        <YButton
          autofocus
          type="outline"
          @click="handleCancel"
          data-testid="ModalSubtype-Content-Button-1"
        >
          Отменить
        </YButton>
        <YButton @click="create" data-testid="ModalSubtype-Content-Button-2">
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
  IModalSubtypeProps,
  ISubtypeMaterial
} from '@/components/Materials/interfaces/interfaces';
import { useAuthStore } from '@/stores/auth';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { computed, onMounted } from 'vue';
import { ref } from 'vue';

defineOptions({
  name: 'ModalType'
});

const authStore = useAuthStore();

const props = defineProps<IModalSubtypeProps>();
const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (
    e: 'unmount',
    data: {
      name: string;
      density: number;
      typeMaterial: ISubtypeMaterial;
    }
  );
}>();

const density = ref<number>(0);
const nameType = ref<string>('');
const hasAcess = computed(() =>
  authStore.hasRoleAccess('baseMaterial', 'changeEverything')
);
const typesName = ref<string[]>([]);
const typeString = computed(() => typesName.value.join(', '));

const handleCancel = () => {
  emit('unmount-close');
};

const create = () => {
  if (nameType.value.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return;
  }

  emit('unmount-close');

  emit('unmount', {
    name: nameType.value,
    density: density.value,
    typeMaterial: props.subtypeMaterial
  });
};

const setData = () => {
  const parentNames = props.subtypeMaterial
    ? props.subtypeMaterial.typeMaterials
    : props.typeMaterial
      ? [props.typeMaterial]
      : null;

  typesName.value = parentNames.map(type => type.name);

  if (props.subtypeMaterial) {
    nameType.value = props.subtypeMaterial.name;
    if (props.instance === 1) {
      density.value = props.subtypeMaterial.density;
    }
  }
};

onMounted(() => {
  setData();
});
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
  --text-color: #1d2433;
}

.modal-subtype__row_disabled {
  --text-color: var(--grey6);
}

.modal-subtype__row_disabled .modal-subtype__td {
  background-color: var(--table-background-color);
}
.modal-subtype__row_disabled .modal-subtype__td {
  background-color: var(--grey1);
}
.modal-subtype .modal-subtype__th {
  --th-horizontal-padding: 8px;
  --th-vertical-padding: 10.5px;
  line-height: 17px;
}

.modal-subtype__td_input {
  --td-vertical-padding: 5px;
}
.modal-subtype__row_disabled .modal-subtype__radio-label {
  cursor: default;
}
.modal-subtype__td {
  color: var(--text-color);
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

.modal-subtype__radio-text {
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
  color: var(--black);
}

.modal-subtype__span {
  color: var(--blue1);
}

.modal-subtype .modal-subtype__input {
  width: 100%;
  margin: 0;

  background-color: #f2f7ff;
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
