<template>
  <div
    class="editor__specification-characteristic__table"
    :data-testid="props.dataTestid"
    :data-tour-id="props.dataTestid"
  >
    <h3
      class="editor__specification-headings"
      :data-testid="`${props.dataTestid}-Title`"
    >
      {{ props.title }}
    </h3>
    <YTable class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
      <template #head>
        <YHeadTableRow
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-Thead-TableRow`"
        >
          <YTableTh
            class="table-yui-kit__th"
            width="45%"
            :data-testid="`${props.dataTestid}-Thead-Name`"
            :data-tour-id="`${props.dataTestid}-Thead-Name`"
          >
            Наименование
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th"
            width="20%"
            :data-testid="`${props.dataTestid}-Thead-Ez`"
            :data-tour-id="`${props.dataTestid}-Thead-Ez`"
          >
            ЕИ
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th"
            width="25%"
            :data-testid="`${props.dataTestid}-Thead-Znach`"
            :data-tour-id="`${props.dataTestid}-Thead-Znach`"
          >
            Значение
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th"
            width="10%"
            :data-testid="`${props.dataTestid}-Thead-Recycle`"
            :data-tour-id="`${props.dataTestid}-Thead-Recycle`"
          />
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-Tbody-TableRow`"
        >
          <YTableTd
            class="table-yui-kit__td left"
            :data-testid="`${props.dataTestid}-Tbody-MaterialZag`"
            :data-tour-id="`${props.dataTestid}-Tbody-MaterialZag`"
          >
            Материал заготовки
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-Tbody-MaterialZagUnit`"
          >
            шт
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-SelectedMaterialName`"
            :data-tour-id="`${props.dataTestid}-Tbody-SelectedMaterialName`"
          >
            <span
              v-if="state.selectedMaterial"
              v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
              class="characteristic__table-span link"
              :data-testid="`${props.dataTestid}-SelectedMaterialName-Text`"
              @click="openInformationModal(state.selectedMaterial)"
            >
              {{ state.selectedMaterial?.name }}
            </span>

            <YButton
              v-else
              v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
              class="characteristic__table-td__button"
              size="small"
              type="secondary"
              :data-testid="`${props.dataTestid}-SelectedMaterialName-Set`"
              @click="state.showMaterialListModal = true"
            >
              Задать
            </YButton>
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Selected-Reset`"
          >
            <div class="characteristic-blancks-table__wrapper">
              <YButton
                v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
                class="characteristic__button-choose-modal"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-SelectedMaterialName-Reset`"
                :disabled="!state.selectedMaterial"
                @click="getClearMaterial('main')"
              >
                <YIcon name="reset" />
              </YButton>
            </div>
          </YTableTd>
        </YTableRow>

        <YTableRow
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-Tbody-MaterialZagZam`"
        >
          <YTableTd
            class="table-yui-kit__td left"
            :data-testid="`${props.dataTestid}-MaterialZagZam-Title`"
            :data-tour-id="`${props.dataTestid}-MaterialZagZam-Title`"
          >
            {{ 'Материал заготовки(Заменитель)' }}
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-MaterialZagZam-Unit`"
          >
            шт
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-MaterialZagZam-Name`"
            :data-tour-id="`${props.dataTestid}-MaterialZagZam-Name`"
          >
            <span
              v-if="state.selectedZamMaterial"
              v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
              class="characteristic__table-span link"
              :data-testid="`${props.dataTestid}-MaterialZagZamName-Text`"
              @click="openInformationModal(state.selectedZamMaterial)"
            >
              {{ state.selectedZamMaterial?.name }}
            </span>

            <YButton
              v-else
              v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
              class="characteristic__table-td__button"
              size="small"
              type="secondary"
              :data-testid="`${props.dataTestid}-MaterialZagZamName-Set`"
              @click="state.showZamMaterialListModal = true"
            >
              Задать
            </YButton>
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-MaterialZagZam-Recycle`"
          >
            <div class="characteristic-blancks-table__wrapper">
              <YButton
                v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
                class="characteristic__button-choose-modal"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-MaterialZagZam-RecycleButton`"
                :disabled="!state.selectedZamMaterial"
                @click="getClearMaterial('zam')"
              >
                <YIcon
                  name="reset"
                  :data-testid="`${props.dataTestid}-MaterialZagZam-RecycleIcon`"
                />
              </YButton>
            </div>
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="(har, inx) in state.workpieceCharacterization"
          :key="inx"
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-TbodyRow-Workpiece${inx}`"
        >
          <YTableTd
            class="table-yui-kit__td left"
            :data-testid="`${props.dataTestid}-Tbody-Name${inx}`"
          >
            <span :data-testid="`${props.dataTestid}-Tbody-NameText${inx}`">
              {{ har.name }}
            </span>
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-Tbody-Ez${inx}`"
          >
            <span :data-testid="`${props.dataTestid}-Tbody-EzText${inx}`">
              {{ har.ez }}
            </span>
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-Tbody-Znach${inx}`"
          >
            <div class="characteristic-blancks-table__wrapper">
              <template v-if="!har.editable">
                {{ har.znach }}
              </template>
              <template v-else>
                <YInputNumber
                  v-model="har.znach"
                  class="initial table-input input-number"
                  size="small"
                  :data-testid="`${props.dataTestid}-Tbody-InputNumber${inx}`"
                  :min="0"
                  @update:model-value="syncWorkpieceCharacterization()"
                />
              </template>
            </div>
          </YTableTd>

          <YTableTd :class="['table-yui-kit__td', 'table-yui-kit__td_button']">
            <div class="characteristic-blancks-table__wrapper">
              <YButton
                class="characteristic__button-choose-modal"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-Tbody-Reset${inx}`"
                :disabled="!har.znach?.name"
                @click="har.znach?.openChooseModal"
              >
                <YIcon name="reset" />
              </YButton>
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>

  <ModalBaseMaterial
    v-if="state.showMaterialListModal"
    get-one-material
    light
    :data-testid="`${props.dataTestid}-ModalBaseMaterial`"
    :instan-material="1"
    @respons-material="unmountMaterial"
    @unmount="state.showMaterialListModal = false"
  />

  <ModalBaseMaterial
    v-if="state.showZamMaterialListModal"
    get-one-material
    :data-testid="`${props.dataTestid}-ModalBaseZamMaterial`"
    :instan-material="1"
    @respons-material="unmountZamMaterial"
    @unmount="state.showZamMaterialListModal = false"
  />

  <ModalMaterialInformation
    :id="state.selectedMaterialIdForInfo"
    :data-testid="`${props.dataTestid}-ModalBaseMaterialInformation`"
    :open="state.selectedMaterialShow"
    @unmount-close="closeMaterialInformation"
  />
  <ModalConfirm
    :open="state.openBanDialog"
    @unmount-close="state.openBanDialog = false"
    @unmount-confirm="clearMaterial"
  >
    <template #title>Сбросить материал</template>

    <template #default>
      Вы уверены, что хотите сбросить материал “{{
        state.selectedMaterial?.name || state.selectedZamMaterial?.name
      }}”?
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { reactive, watch, computed, onMounted } from 'vue';
import {
  calculateWorkpieceMassPreview,
  type ModelMaterial,
  moreMinusNum,
  TypeMaterialCharZnachEnum,
  UnitsEnum
} from '@pksep/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useMaterialStore } from '@/stores/material';
import { useWorkpieceCharacterizationItems } from '@/extensions/items/use-workpiece-characterization';
import { showMessage } from '@/utils';

import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { CATALOG_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import ModalConfirm from '@/UI/ModalConfirm.vue';

import type { ICharacteristicBlanksTableProps } from './interfaces/interfaces';

const props = defineProps<ICharacteristicBlanksTableProps>();
const permissionsStore = usePermissionsStore();

const model = defineModel();

const state = reactive({
  characteristic: model.value,
  units: Object.values(UnitsEnum),
  selectedMaterial: props.matZag,
  selectedZamMaterial: props.matZagZam,
  selectedMaterialShow: false,
  showMaterialListModal: false,
  showZamMaterialListModal: false,
  selectedMaterialIdForInfo: null,
  workpieceCharacterization: [],
  openBanDialog: false,
  resetMaterial: null,
  getOneSelectalDetal: computed(() => detalStore.getOneSelectDetal)
});

const emits = defineEmits([
  'change',
  'change-mat-zag',
  'change-mat-zag-zam',
  'check-variables-records'
]);

const detalStore = useDetalStore();
const materialStore = useMaterialStore();

const isAllVariableRecord = (checkedValues): boolean => {
  if (!state.selectedMaterial?.characteristics) return true;
  const keys = Object.keys(checkedValues);

  for (const key of keys) {
    const value = Number(checkedValues[key]?.znach);
    if (
      checkedValues[key].key === 'trash' ||
      checkedValues[key].key === 'mass'
    ) {
      return true;
    }
    if (
      (value === 0 || !checkedValues[key].znach) &&
      checkedValues[key].editable
    ) {
      return false;
    }
  }

  return true;
};

const checkedValuesEmit = (value): void => {
  emits('check-variables-records', !isAllVariableRecord(value));
};

const roundPreviewValue = (value: number): number => {
  return Number(Number(value || 0).toFixed(7));
};

const normalizeMaterialForWorkpiecePreview = (
  material: ModelMaterial | null | undefined
): ModelMaterial | null => {
  if (!material?.characteristics) {
    return material || null;
  }

  const normalizedCharacteristics = Object.entries(
    material.characteristics
  ).reduce((acc, [key, value]) => {
    acc[key] = {
      ...value,
      znach:
        typeof value?.znach === 'string'
          ? Number(value.znach) || 0
          : value?.znach
    };

    return acc;
  }, {});

  return {
    ...material,
    characteristics: normalizedCharacteristics
  } as ModelMaterial;
};

const getWorkpieceCharacteristicPayload = (): Record<string, number> => {
  return state.workpieceCharacterization.reduce((acc, item) => {
    if (!item?.key) return acc;

    const value = Number(item.znach);

    if (Number.isNaN(value)) return acc;

    acc[item.key] = value;

    return acc;
  }, {});
};

const setWorkpieceCalculatedValue = (
  key: 'mass' | 'trash',
  value: number
): void => {
  const item = state.workpieceCharacterization.find(
    characteristic => characteristic.key === key
  );

  if (!item) return;

  item.znach = roundPreviewValue(value);
};
const getTypeCharacteristicMode = (key: string): string | null => {
  return (
    state.selectedMaterial?.typeMaterial?.characteristics?.[key]?.znach || null
  );
};

const getMaterialCharacteristicValue = (key: string): number => {
  return Number(state.selectedMaterial?.characteristics?.[key]?.znach) || 0;
};

const getPayloadValue = (
  payload: Record<string, number>,
  key: string
): number => {
  return Number(payload?.[key]) || 0;
};

const getLegacyResolvedCharacteristicValue = (
  payload: Record<string, number>,
  key: string,
  preferPayloadValue: boolean = false
): number => {
  const materialValue = getMaterialCharacteristicValue(key);
  const payloadValue = getPayloadValue(payload, key);
  const values = preferPayloadValue
    ? [payloadValue, materialValue]
    : [materialValue, payloadValue];

  for (const value of values) {
    if (!Number.isNaN(value) && value > 0) {
      return value;
    }
  }

  for (const value of values) {
    if (!Number.isNaN(value)) {
      return value;
    }
  }

  return 0;
};

const getLegacyWorkpieceMassPreview = (): number | null => {
  if (!state.selectedMaterial?.typeMaterial?.characteristics) {
    return null;
  }

  const payload = getWorkpieceCharacteristicPayload();
  const isLengthVariable =
    getTypeCharacteristicMode('length') === TypeMaterialCharZnachEnum.variable;
  const isWidthVariable =
    getTypeCharacteristicMode('width') === TypeMaterialCharZnachEnum.variable;
  const isHeightVariable =
    getTypeCharacteristicMode('height') === TypeMaterialCharZnachEnum.variable;
  const isAreaSectionalVariable =
    getTypeCharacteristicMode('areaCrossSectional') ===
    TypeMaterialCharZnachEnum.variable;

  const density = getLegacyResolvedCharacteristicValue(
    payload,
    'density',
    true
  );
  const width =
    getLegacyResolvedCharacteristicValue(payload, 'width', isWidthVariable) /
    1000;
  const length =
    getLegacyResolvedCharacteristicValue(payload, 'length', isLengthVariable) /
    1000;
  const height =
    getLegacyResolvedCharacteristicValue(payload, 'height', isHeightVariable) /
    1000;
  const areaCrossSectional = getLegacyResolvedCharacteristicValue(
    payload,
    'areaCrossSectional',
    isAreaSectionalVariable
  );

  if (width > 0 && length > 0 && height > 0 && density > 0) {
    return width * length * height * density;
  }

  if (length <= 0 || areaCrossSectional <= 0 || density <= 0) {
    return null;
  }

  return length * areaCrossSectional * density;
};

const syncWorkpieceMassPreview = (): void => {
  if (!state.selectedMaterial) {
    setWorkpieceCalculatedValue('mass', 0);
    setWorkpieceCalculatedValue('trash', 0);
    return;
  }

  const normalizedMaterial = normalizeMaterialForWorkpiecePreview(
    state.selectedMaterial
  );

  if (!normalizedMaterial) {
    setWorkpieceCalculatedValue('mass', 0);
    setWorkpieceCalculatedValue('trash', 0);
    return;
  }

  try {
    const preview = normalizedMaterial.typeMaterial?.workpieceMassFormulaKey
      ? calculateWorkpieceMassPreview({
          typeMaterial: normalizedMaterial.typeMaterial,
          material: normalizedMaterial,
          workpieceCharacterization: getWorkpieceCharacteristicPayload()
        })
      : null;

    const previewMass = preview?.mass ?? getLegacyWorkpieceMassPreview();

    if (previewMass === null || Number.isNaN(previewMass)) {
      setWorkpieceCalculatedValue('mass', 0);
      setWorkpieceCalculatedValue('trash', 0);
      return;
    }

    const mass = roundPreviewValue(previewMass);
    const trash = roundPreviewValue(moreMinusNum(mass - props.massDetal));

    setWorkpieceCalculatedValue('mass', mass);
    setWorkpieceCalculatedValue('trash', trash);
  } catch (_error) {
    setWorkpieceCalculatedValue('mass', 0);
    setWorkpieceCalculatedValue('trash', 0);
  }
};

const syncWorkpieceCharacterization = (): void => {
  syncWorkpieceMassPreview();
  model.value = state.workpieceCharacterization;
  emits('change', state.workpieceCharacterization);
  checkedValuesEmit(state.workpieceCharacterization);
};

watch(
  () => props.matZag,
  () => {
    state.selectedMaterial = props.matZag;

    state.workpieceCharacterization = useWorkpieceCharacterizationItems(
      state.selectedMaterial,
      state.getOneSelectalDetal?.workpiece_characterization
    );
    syncWorkpieceCharacterization();
  },
  { immediate: true }
);

watch(
  () => props.matZagZam,
  () => {
    state.selectedZamMaterial = props.matZagZam;
  }
);

const openInformationModal = (material): void => {
  if (!permissionsStore.canRequirement(CATALOG_MATERIALS_PERMISSIONS.view))
    return;

  state.selectedMaterialIdForInfo = material.id;
  state.selectedMaterialShow = true;
};

/** Загружает выбранный материал вместе с типом перед обновлением таблицы. */
const unmountMaterial = async (
  materials: ModelMaterial[] | null
): Promise<void> => {
  // Строка из списка содержит ID, но не содержит настройки переменных размеров.
  const materialId = materials?.[0]?.id;

  try {
    // Запрашиваем полную запись через существующий путь загрузки материала.
    const material = materialId
      ? await materialStore.fetchGetOneMaterial({ id: materialId, light: true })
      : null;

    if (!material) throw new Error('Не удалось загрузить выбранный материал');

    // Передаем родителю полную запись и строим строки по характеристикам ее типа.
    state.selectedMaterial = material;
    emits('change-mat-zag', material);
    state.workpieceCharacterization = useWorkpieceCharacterizationItems(
      material,
      null
    );
    syncWorkpieceCharacterization();

    state.showMaterialListModal = false;
  } catch {
    // Оставляем прежние данные детали и даем повторить выбор после ошибки.
    showMessage('', 'Не удалось загрузить выбранный материал', 'e');
    state.showMaterialListModal = true;
  }
};

const unmountZamMaterial = (materials: ModelMaterial[]): void => {
  state.showZamMaterialListModal = false;
  state.selectedZamMaterial = materials[0];

  emits('change-mat-zag-zam', state.selectedZamMaterial);
};

/** Не сбрасывает материал перед открытием недоступного справочника. */
const getClearMaterial = (type: 'main' | 'zam'): void => {
  if (!permissionsStore.canRequirement(CATALOG_MATERIALS_PERMISSIONS.view))
    return;

  state.openBanDialog = true;
  state.resetMaterial = type;
};

const closeMaterialInformation = (): void => {
  state.selectedMaterialShow = false;
  state.selectedMaterialIdForInfo = null;
};

const clearMaterial = (): void => {
  state.openBanDialog = false;
  detalStore.resetWorkpiceCharacterization();

  if (state.resetMaterial === 'main') {
    state.selectedMaterial = null;
    state.workpieceCharacterization = useWorkpieceCharacterizationItems(
      state.selectedMaterial,
      state.getOneSelectalDetal?.workpiece_characterization
    );
    emits('change-mat-zag', null);
    syncWorkpieceCharacterization();
    state.showMaterialListModal = true;
  } else if (state.resetMaterial === 'zam') {
    state.selectedZamMaterial = null;
    emits('change-mat-zag-zam', null);
    state.showZamMaterialListModal = true;
  }
};

onMounted(async () => {
  state.selectedMaterial = props.matZag;

  if (!state.getOneSelectalDetal) {
    detalStore.resetWorkpiceCharacterization();
  }
  state.workpieceCharacterization = useWorkpieceCharacterizationItems(
    state.selectedMaterial,
    state.getOneSelectalDetal?.workpiece_characterization
  );
  syncWorkpieceCharacterization();
});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-top: 15px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 5px 9px;
  &.left {
    text-align: left;
  }
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--status-error));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: var(--text-disabled);
    }
  }
}

.table-input {
  width: 100%;
  font-size: 14px;
  height: 32px !important;
  margin-left: 0;

  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
  }

  &.input-number {
    & :deep(.input-yui-kit__input) {
      padding: 3px 6px !important;
    }
  }
}

:deep(fieldset.input-yui-kit.small.table-input) {
  & input.input-yui-kit__input {
    padding: 6.5px !important;
    padding-right: 0 !important;
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit tr.table-yui-kit__tr:hover {
  --background: var(--surface-overlay);
  cursor: default;
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  height: 40px;
}

tr.table-yui-kit__tr:hover:has(td.table-yui-kit__td_buttons) {
  --background: var(--surface-overlay);
}

.table-yui-kit__td_buttons {
  border: none;
  text-align: center;
  vertical-align: middle;
}

.editor__specification-characteristic__table {
  & h3 {
    margin: 0 0 15px;
    font-size: 18px;
  }
}

.characteristic__table-td__button {
  width: 75px;
  justify-content: center;
  margin: 0 auto;
  min-height: 30px !important;
  padding: 0;
}

span.characteristic__table-span {
  text-decoration: underline;
  cursor: pointer;
}

.characteristic__button-choose-modal {
  padding: 4px !important;
  min-height: 30px !important;
  & .icon-yui-kit {
    --color: var(--text-brand);
  }
}

.table-yui-kit__th {
  height: 40px;
}

.characteristic-blancks-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
