<template>
  <div class="recources-represintation" :data-testid="`${props.dataTestid}`">
    <YSwitch
      v-if="!props.hideEntityTypeSwitch"
      class="recources-represintation__switch"
      data-tour-id="RecourcesRepresintation-TypesEntity"
      :data-testid="`${props.dataTestid}-SwitchTypesEntity`"
      :default-value="selectedType ?? selectedEntityLabel"
      :disabled="isDisabledFilter || props.disableEntityTypeSwitch"
      :items="switchTypesEntity"
      :theme="type"
      @change="unmountSwitchEntityType"
    />

    <div
      v-if="stateRecourcesTable.type === EnumEntityDeliveryItem.material"
      class="recources-represintation__material-filters"
    >
      <YSwitch
        class="recources-represintation__switch"
        data-tour-id="RecourcesRepresintation-MaterialTypes"
        :data-testid="`${props.dataTestid}-SwitchMaterialTypes`"
        :default-value="selectedSubtype"
        :disabled="isDisabledFilter"
        :items="switchMaterialTypes"
        :theme="type"
        @change="unmountSwitchMaterialWithReset"
      />

      <div
        v-if="isShowEntity"
        aria-label="Показывать дефицитные"
        class="recources-represintation__deficit-filter"
        role="group"
      >
        <span>Показывать дефицитные</span>
        <YCheckbox
          v-model="stateRecourcesTable.showDeficitOnly"
          :data-testid="`${props.dataTestid}-DeficitOnly`"
          :disabled="isDisabledFilter || stateEntity.isPaginating"
          @change="clearSelectedMaterial"
        />
      </div>
    </div>

    <YSwitch
      v-if="stateRecourcesTable.type === EnumEntityDeliveryItem.instrument"
      class="recources-represintation__switch"
      data-tour-id="RecourcesRepresintation-InstrumentTypes"
      :data-testid="`${props.dataTestid}-SwitchInstrumentTypes`"
      :default-value="selectedSubtype"
      :items="switchInstrumentTypes"
      :theme="type"
      @change="unmountSwitchInstrumentWithReset"
    />
    <RecourcesTables
      class="recources-represintation__table"
      :data-testid="`${props.dataTestid}-RecourcesTables`"
      :entity-items="stateEntity.items"
      :hiden-ids
      :instance
      :is-entity-fetch-error="stateEntity.isFetchError"
      :is-entity-loading="stateEntity.loader"
      :is-entity-paginating="stateEntity.isPaginating"
      :is-show-entity
      :is-subtype-fetch-error="stateSubtype.isFetchError"
      :is-subtype-loading="stateSubtype.loader"
      :is-subtype-paginating="stateSubtype.isPaginating"
      :is-type-fetch-error="stateType.isFetchError"
      :is-type-loading="stateType.loader"
      :is-type-paginating="stateType.isPaginating"
      :selected-entity-id="stateEntity.selectedId"
      :selected-subtype-id="selectedSubtypeId"
      :selected-type-id="selectedTypeId"
      :show-material-stock
      :subtype-items="stateSubtype.items"
      :type="stateRecourcesTable.type"
      :type-items="stateType.items"
      @unmount-refresh="unmountRefresh"
      @unmount-scroll="unmountScroll"
      @unmount-search="unmountSearch"
      @unmount-select="unmountSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { EnumRecourceTable } from '@/components/Recources/enum/enum';
import useRecourcesTables from '@/components/Recources/extensions/use-recources-tables';
import {
  IRecourcesRepresintationEmit,
  IRecourcesRepresintationProps
} from '@/components/Recources/interface/interface';
import RecourcesTables from '@/components/Recources/RecourcesTables.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument
} from '@pksep/zod-shared';
import { computed, onMounted } from 'vue';

defineOptions({
  name: 'RecourcesRepresintation'
});
const props = withDefaults(defineProps<IRecourcesRepresintationProps>(), {
  dataTestid: 'RecourcesRepresintation',
  isShowEntity: true,
  type: 'default'
});
const emit = defineEmits<IRecourcesRepresintationEmit>();

const instance = computed(() => {
  switch (stateRecourcesTable.type) {
    case EnumEntityDeliveryItem.material:
      return stateRecourcesTable.materialType;

    case EnumEntityDeliveryItem.instrument:
      return stateRecourcesTable.instumentType;

    default:
      return undefined;
  }
});

const {
  state: stateRecourcesTable,
  stateSubtype,
  stateType,
  stateEntity,
  switchTypesEntity,
  selectedEntityLabel,
  switchMaterialTypes,
  switchInstrumentTypes,
  unmountSwitchEntity,
  unmountSwitchInstrument,
  unmountSwitchMaterial,
  fetchTypeItems,
  fetchSubtypeItems,
  fetchRecourceEntity,
  callPaginationSubtype,
  callPaginationType,
  callPaginationEntity,
  unmountSearchSubtype,
  unmountSearchType,
  unmountSearchEntity
} = useRecourcesTables(
  {
    switches: () => props.switchesType,
    filters: {
      selectedTypeId: props.selectedTypeId,
      excludedMaterialIds: () => props.hidenIds
    }
  },
  props.isShowEntity
);

const isDisabledFilter = computed(
  () =>
    (stateEntity.loader && props.isShowEntity) ||
    stateSubtype.loader ||
    stateType.loader
);

/** Сбрасывает выбор материала при смене набора результатов. */
const clearSelectedMaterial = (): void => {
  stateEntity.selectedId = null;
  emit('unmount-select', null);
};

const unmountScroll = (type: EnumRecourceTable, event: Event): void => {
  switch (type) {
    case EnumRecourceTable.type:
      callPaginationType(event);
      break;

    case EnumRecourceTable.subtype:
      callPaginationSubtype(event);
      break;

    case EnumRecourceTable.entity:
      callPaginationEntity(event);
      break;

    default:
      break;
  }
};

const unmountSearch = (type: EnumRecourceTable, value: string): void => {
  switch (type) {
    case EnumRecourceTable.type:
      unmountSearchType(value);
      break;

    case EnumRecourceTable.subtype:
      unmountSearchSubtype(value);
      break;

    case EnumRecourceTable.entity:
      unmountSearchEntity(value);
      break;

    default:
      break;
  }
};

/** Повторяет последний запрос выбранной таблицы ресурсов. */
const unmountRefresh = async (type: EnumRecourceTable): Promise<void> => {
  // Выбираем независимый загрузчик по типу таблицы.
  switch (type) {
    case EnumRecourceTable.type:
      await fetchTypeItems();
      break;

    case EnumRecourceTable.subtype:
      await fetchSubtypeItems();
      break;

    case EnumRecourceTable.entity:
      await fetchRecourceEntity();
      break;

    default:
      break;
  }
};

const unmountSelect = (type: EnumRecourceTable, id: number | null): void => {
  switch (type) {
    case EnumRecourceTable.type:
      stateEntity.selectedTypeId = id;
      stateSubtype.selectedTypeId = id;

      stateEntity.selectedSubtypeId = null;

      if (id) {
        const item = stateType.items.find(item => item.id === id);
        emit('unmount-select-type', item);
      } else {
        emit('unmount-select-type', null);
      }
      break;

    case EnumRecourceTable.subtype:
      stateEntity.selectedSubtypeId = id;

      if (id) {
        const item = stateSubtype.items.find(item => item.id === id);
        emit('unmount-select-subtype', item);
      } else {
        emit('unmount-select-subtype', null);
      }
      break;

    case EnumRecourceTable.entity:
      stateEntity.selectedId = id;
      if (id) {
        const item = stateEntity.items.find(item => item.id === id);
        emit('unmount-select', item);
      } else {
        emit('unmount-select', null);
      }

      break;

    default:
      break;
  }
};

const unmountSwitchMaterialWithReset = (
  filter: ISwitchEmitItem<InstansMaterial>
): void => {
  emit('unmount-select', null);
  const key = unmountSwitchMaterial(filter);

  emit('unmount-change-entity-subtype', key);
};

const unmountSwitchInstrumentWithReset = (
  filter: ISwitchEmitItem<InstansTypeInstrument>
): void => {
  emit('unmount-select', null);
  const key = unmountSwitchInstrument(filter);

  emit('unmount-change-entity-subtype', key);
};

/**
 * Обрабатывает изменение типа сущнсоти (материал, инструмент, оборудование, техника и инвентарь)
 *
 * Отдает выбаранный тип родительскому компоненту
 * @param filter
 */
const unmountSwitchEntityType = (
  filter: ISwitchEmitItem<EnumEntityDeliveryItem>
): void => {
  const key = unmountSwitchEntity(filter);
  emit('unmount-change-entity-type', key);
};

onMounted(async () => {
  if (props.isShowEntity) stateEntity.loader = true;

  stateSubtype.loader = true;
  stateType.loader = true;
  await Promise.all([
    fetchTypeItems(),
    fetchSubtypeItems(),
    fetchRecourceEntity()
  ]);
});
</script>

<style scoped>
.recources-represintation {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.recources-represintation .recources-represintation__switch {
  width: max-content;
}

.recources-represintation__material-filters,
.recources-represintation__deficit-filter {
  display: flex;
  align-items: center;
  gap: 8px;
}

.recources-represintation__material-filters {
  flex-wrap: wrap;
  gap: 8px 16px;
}
</style>
