<template>
  <YSelectList
    class="filter-by-attachment"
    :data-testid="`${props.dataTestid}`"
    :is-opened="state.isFilterByAttachmentOpened"
    @change="val => (state.isFilterByAttachmentOpened = val)"
  >
    <template #header>
      <p v-if="props.label" data-testid="FilterByAttachment-Header-Label">
        {{ props.label }}
      </p>

      <YButton
        data-testid="FilterByAttachment-Button-Choose"
        size="little"
        type="primary"
        @click="() => (state.showDialog = true)"
      >
        Выбрать поставки
      </YButton>

      <YButton
        data-testid="FilterByAttachment-Button-Clear"
        size="little"
        type="outline"
        :disabled="!hasSelectedItems"
        @click.stop="removeAllItems"
      >
        Сбросить
      </YButton>

      <YIcon
        v-if="state.isFilterByAttachmentOpened"
        class="parent-filter__close-icon"
        data-testid="FilterByAttachment-Icon-Up"
        name="chevron-up"
      />

      <YIcon
        v-else
        class="parent-filter__close-icon"
        data-testid="FilterByAttachment-Icon-Down"
        name="chevron-down"
      />

      <ModalAttachmentCompanyEntity
        :list="state.obj"
        :open="state.showDialog"
        @unmount-close="state.showDialog = false"
        @unmount-select="setAttachment"
      />
    </template>

    <template #options>
      <YTable
        v-if="hasSelectedItems"
        class="parent-filter__table"
        data-testid="FilterByAttachment-Table"
      >
        <template #head>
          <YHeadTableRow>
            <YTableTh data-testid="FilterByAttachment-Table-Head-Name">
              Наименование
            </YTableTh>

            <YTableTh
              class="parent-filter__th-remove"
              data-testid="FilterByAttachment-Table-Head-Remove"
            />
          </YHeadTableRow>
        </template>

        <template #body>
          <template
            v-for="attachment in state.attachmentDialogElements"
            :key="attachment.is"
          >
            <YTableRow
              v-if="state.obj[attachment.is].length"
              data-testid="FilterByAttachment-Table-Row-Category"
            >
              <YTableTd class="parent-filter__sub-header" colspan="2">
                {{ attachment.title }}
              </YTableTd>
            </YTableRow>

            <YTableRow
              v-for="(item, i) in state.obj[attachment.is]"
              :key="item.id"
              data-testid="FilterByAttachment-Table-Row-Item"
            >
              <YTableTd class="parent-filter__td">
                {{ item.name }}
              </YTableTd>

              <YTableTd class="parent-filter__td">
                <div class="parent-filter__wrapper">
                  <YButton
                    class="remove-button"
                    data-testid="FilterByAttachment-Table-Button-Remove"
                    size="little"
                    type="ghost"
                    @click="deleteAttachment(i, attachment.is)"
                  >
                    <YIcon height="24" name="delete-small" width="24" />
                  </YButton>
                </div>
              </YTableTd>
            </YTableRow>
          </template>
        </template>
      </YTable>

      <span
        v-else
        class="parent-filter__description"
        data-testid="FilterByAttachment-Empty"
      >
        <span class="red">*</span>
        Ничего не выбрано. Нажмите «Выбрать объект», чтобы добавить.
      </span>
    </template>
  </YSelectList>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import ModalAttachmentCompanyEntity from '@/components/Company/ModalAttachmentCompanyEntity.vue';
import type { IFilterAttachmentList } from '@/components/Company/interfaces/interface';
import { useMaterialStore } from '@/stores/material';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import type {
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@pksep/zod-shared';

const emits = defineEmits(['unmount']);
const materialStore = useMaterialStore();
const equipmentStore = useEquipmentStore();
const instrumentStore = useInstrumentStore();
const inventaryStore = useInventaryStore();
let syncRequestId = 0;

interface IFilterByAttachmentProps extends IFilterProps {
  initialAttachmentIds?: {
    equipmentIds?: number[];
    instrumentIds?: number[];
    inventaryIds?: number[];
    materialIds?: number[];
  };
}

const state = reactive({
  showDialog: false,
  showAttachmentModal: false,
  typeRecource: null as RecourcesEntityEnum | null,
  obj: {
    [RecourcesEntityEnum.material]: [],
    [RecourcesEntityEnum.equipment]: [],
    [RecourcesEntityEnum.instrument]: [],
    [RecourcesEntityEnum.inventary]: []
  },
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      is: RecourcesEntityEnum.material
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      is: RecourcesEntityEnum.equipment
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      is: RecourcesEntityEnum.instrument
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      is: RecourcesEntityEnum.inventary
    }
  ],
  isFilterByAttachmentOpened: false
});

/**
 * Проверяет, есть ли выбранные связанные объекты.
 */
const hasSelectedItems = computed((): boolean => {
  // Хотя бы один непустой список означает активный фильтр.
  return Object.values(state.obj).some(arr => arr.length > 0);
});

/**
 * Возвращает пустую структуру выбранных связанных объектов.
 */
const getEmptyAttachmentList = (): IFilterAttachmentList => {
  // Все категории нужны, чтобы модальное окно всегда получало полный объект.
  return {
    [RecourcesEntityEnum.material]: [],
    [RecourcesEntityEnum.equipment]: [],
    [RecourcesEntityEnum.instrument]: [],
    [RecourcesEntityEnum.inventary]: []
  };
};

/**
 * Проверяет, совпадает ли текущий выбор с ids из сохраненного фильтра.
 * @param ids Список ids из query.
 * @param items Текущий список выбранных объектов.
 */
const isSameIds = (ids: number[], items: { id: number }[]): boolean => {
  // Сравниваем отсортированные списки, чтобы порядок выбора не влиял на результат.
  const currentIds = items.map(item => item.id).sort((a, b) => a - b);
  const savedIds = [...ids].sort((a, b) => a - b);

  // Разная длина сразу означает разные наборы.
  if (currentIds.length !== savedIds.length) return false;

  // Каждый id должен стоять на той же позиции после сортировки.
  return savedIds.every((id, index) => id === currentIds[index]);
};

/**
 * Загружает материалы по сохраненным ids.
 * @param ids Список ids материалов.
 */
const loadMaterials = async (ids: number[]): Promise<ModelMaterial[]> => {
  // Запрашиваем только те материалы, которые реально сохранены в query.
  const result = await Promise.allSettled(
    ids.map(id => materialStore.fetchGetOneMaterial({ id, light: true }))
  );

  // Удаляем пустые ответы, если часть сущностей уже недоступна.
  return result.flatMap(res =>
    res.status === 'fulfilled' && res.value ? [res.value] : []
  );
};

/**
 * Загружает оборудование по сохраненным ids.
 * @param ids Список ids оборудования.
 */
const loadEquipments = async (ids: number[]): Promise<ModelEquipment[]> => {
  // Запрашиваем только сохраненные элементы, чтобы восстановить подписи в UI.
  const result = await Promise.allSettled(
    ids.map(id => equipmentStore.fetchOneEquipment(id))
  );

  // Удаляем пустые ответы, если сервер не вернул часть объектов.
  return result.flatMap(res =>
    res.status === 'fulfilled' && res.value ? [res.value] : []
  );
};

/**
 * Загружает инструменты по сохраненным ids.
 * @param ids Список ids инструментов.
 */
const loadInstruments = async (ids: number[]): Promise<ModelInstrument[]> => {
  // Сохраненные ids превращаем в полноценные объекты для таблицы выбранного.
  const result = await Promise.allSettled(
    ids.map(id => instrumentStore.fetchOneNameInstrument(id))
  );

  // Удаляем пустые ответы, чтобы таблица не рисовала битые строки.
  return result.flatMap(res =>
    res.status === 'fulfilled' && res.value
      ? [res.value as ModelInstrument]
      : []
  );
};

/**
 * Загружает инвентарь по сохраненным ids.
 * @param ids Список ids инвентаря.
 */
const loadInventary = async (ids: number[]): Promise<ModelInventary[]> => {
  // Подгружаем объекты по ids, потому что в query хранится только компактный список.
  const result = await Promise.allSettled(
    ids.map(id => inventaryStore.fetchOneInventary(id))
  );

  // Оставляем только успешно загруженные сущности.
  return result.flatMap(res =>
    res.status === 'fulfilled' && res.value ? [res.value] : []
  );
};

/**
 * Выставляет сохраненные фильтры связанных объектов в локальное состояние.
 */
const syncInitialAttachmentIds = async (): Promise<void> => {
  // Номер запроса защищает от перезаписи состояния устаревшим ответом.
  const requestId = ++syncRequestId;
  const ids = props.initialAttachmentIds;

  // Если сохраненных ids нет, фильтр должен быть визуально пустым.
  if (!ids) {
    state.obj = getEmptyAttachmentList();
    return;
  }

  const materialIds = ids.materialIds || [];
  const equipmentIds = ids.equipmentIds || [];
  const instrumentIds = ids.instrumentIds || [];
  const inventaryIds = ids.inventaryIds || [];

  // Повторно не грузим сущности, когда локальный выбор уже соответствует query.
  if (
    isSameIds(materialIds, state.obj[RecourcesEntityEnum.material]) &&
    isSameIds(equipmentIds, state.obj[RecourcesEntityEnum.equipment]) &&
    isSameIds(instrumentIds, state.obj[RecourcesEntityEnum.instrument]) &&
    isSameIds(inventaryIds, state.obj[RecourcesEntityEnum.inventary])
  ) {
    return;
  }

  // Собираем все категории параллельно, чтобы фильтр быстрее отрисовал сохраненное.
  const [materials, equipments, instruments, inventary] = await Promise.all([
    loadMaterials(materialIds),
    loadEquipments(equipmentIds),
    loadInstruments(instrumentIds),
    loadInventary(inventaryIds)
  ]);

  // Если после старта загрузки пришел новый sync, старый результат игнорируем.
  if (requestId !== syncRequestId) return;

  // Локальное состояние должно содержать объекты, а не ids, чтобы UI показал названия.
  state.obj = {
    [RecourcesEntityEnum.material]: materials,
    [RecourcesEntityEnum.equipment]: equipments,
    [RecourcesEntityEnum.instrument]: instruments,
    [RecourcesEntityEnum.inventary]: inventary
  };
};

/**
 * Сбрасывает выбранные связанные объекты.
 */
const removeAllItems = (): void => {
  // Возвращаем все категории к пустому состоянию.
  state.obj = getEmptyAttachmentList();

  // Родитель применяет очистку и сохраняет query.
  emits('unmount', state.obj);
};

/**
 * Устанавливает выбранные в модальном окне связанные объекты.
 * @param res Новое состояние выбранных объектов по категориям.
 */
const setAttachment = (res: any): void => {
  // Модальное окно возвращает полный объект выбранных категорий.
  state.obj = res;

  // Родитель применяет фильтр и сохраняет ids в query.
  emits('unmount', state.obj);

  // После выбора закрываем модальное окно.
  state.showDialog = false;
};

/**
 * Удаляет один выбранный связанный объект.
 * @param index Индекс объекта в выбранной категории.
 * @param is Категория выбранного объекта.
 */
const deleteAttachment = (index: number, is: RecourcesEntityEnum): void => {
  // Удаляем элемент по индексу только в выбранной категории.
  state.obj[is] = state.obj[is].filter((_, i) => i !== index);

  // Родитель синхронизирует параметры таблицы и query.
  emits('unmount', state.obj);
};

const props = withDefaults(defineProps<IFilterByAttachmentProps>(), {
  initialAttachmentIds: () => ({})
});

watch(
  () => props.initialAttachmentIds,
  () => {
    // При открытии страницы и смене route props восстанавливаем визуальное состояние.
    syncInitialAttachmentIds();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style scoped>
.filter-by-attachment {
  width: inherit;
}

.filter-by-attachment :deep(.select-list-yui-kit__current) {
  display: flex;
  gap: 10px;
  justify-content: flex-start;
  padding: 6px 5px;
}

.filter-by-attachment :deep(.select-list-yui-kit__current.active-yui-kit) {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-bottom: 0;
}

.parent-filter__close-icon {
  margin-left: auto;
  font-size: 16px;
}

.filter-by-attachment :deep(.select-list-yui-kit__list) {
  border-top: 0;
  border-radius: 0 0 10px 10px;
  margin-top: -1px;
  padding: 5px;
}

.parent-filter__description {
  font-size: 12px;
  cursor: pointer;
}

.parent-filter__description .red {
  color: var(--status-error);
}

.parent-filter__table {
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7px;
  --td-vertical-padding: 5px;
  --td-horizontal-padding: 5px;
  --border-radius: 10px;
  font-size: 12px;
}

.parent-filter__th-remove {
  width: 30px;
}

.parent-filter__sub-header {
  --td-vertical-padding: 2.5px;
  font-size: 12px;
  color: var(--text-brand);
  font-weight: bold;
  text-align: center;
}

.parent-filter__td {
  overflow: hidden;
  overflow-wrap: break-word;
}

.remove-button {
  padding: 1px;
}

.remove-button :deep(.icon-yui-kit) {
  color: var(--color, var(--status-error));
}

.parent-filter__wrapper {
  display: flex;
  justify-content: center;
}
</style>
