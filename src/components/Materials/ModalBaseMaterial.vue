<template>
  <BaseModal
    v-model="state.material"
    class="modal-base-material"
    data-testid="ModalBaseMaterial"
    is-designation-possible-to-edit
    :data-tour-id="state.openModal ? 'ModalBaseMaterial-Main' : undefined"
    :get-one="props.getOneMaterial"
    :is-disabled="state.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="getListMaterial"
    :open-modal="state.openModal"
    :selected-row-offset="props.selectedRowOffset"
    :title
    @response="response"
    @response-add="responseAdd"
    @setIgnoreIds="setIgnoreIds"
    @unmount="closeModal"
  >
    <template #title="{ title: modalTitle }">
      <BaseTitle
        class="modal-base-material__title"
        data-testid="ModalBaseMaterial-Title"
        @unmount-support="startThisTour"
      >
        {{ modalTitle }}
      </BaseTitle>
    </template>

    <MaterialTableList
      ref="tableMaterial"
      data-testid="ModalBaseMaterial-TableList"
      no-filter
      :default-instans="props.instanMaterial"
      :hidden-ids="state.idsToIgnore"
      :light="props.light"
      @unmount-set="unmountSetMaterial"
    />
  </BaseModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseMaterialTour } from './modal-base-material.tour';
/**
 * [TemplateDiscovery]:
 * Создать изделие
 * [DiscoveryConditions]:
 * Кликнул на "Комплектация - Добавить" Выбрать "Стандартную или покупную деталь (тип ПД)"
 */
import { reactive, computed, onMounted, ref, watch } from 'vue';
import { useMaterialStore } from '@/stores/material';
import BaseModal from '@/layouts/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import MaterialTableList from '@/components/Materials/MaterialTableList.vue';
import type {
  IMaterialTableListRef,
  IModalBaseMaterialProps
} from '@/components/Materials/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const materialStore = useMaterialStore();
const tableMaterial = ref<IMaterialTableListRef | null>(null);
const props = withDefaults(defineProps<IModalBaseMaterialProps>(), {
  light: false,
  open: true,
  title: 'Добавление материала'
});

const emits = defineEmits(['respons-material', 'unmount']);

const getListMaterial = computed(() =>
  props.instanMaterial == 2 ? state.pokDetList : state.materialList
);

const state = reactive({
  material: null,
  isDisabled: true,
  isDisabledAdd: true,
  materialList: [],
  pokDetList: [],
  openBanDialog: false,
  openModal: false,
  idsToIgnore: []
});

/**
 * Обновляет список скрытых материалов в таблице выбора.
 */
const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  // Оставляем только валидные идентификаторы для фильтра таблицы.
  state.idsToIgnore = [...newIdsToIgnore].filter(id => id);
};

/**
 * Запоминает выбранный материал и активирует нужную кнопку действия.
 */
const unmountSetMaterial = (
  id: number | null,
  type: PaginationTableTypes
): void => {
  // Обрабатываем только выбор строки материала, а не служебные события таблицы.
  if (type === PaginationTableTypes.item) {
    // Находим строку по id, сохраняя прежнее обнуление при служебном событии.
    state.material = id
      ? tableMaterial.value?.getMaterialById(id) ?? null
      : null;

    // Для одиночного выбора сразу разрешаем финальное добавление.
    if (props.getOneMaterial) {
      state.isDisabledAdd = false;
    } else {
      // Для множественного выбора сначала разрешаем добавить материал в список.
      state.isDisabled = false;
    }
  }
};

/**
 * Обрабатывает промежуточное добавление материала во внутренний список модалки.
 */
const responseAdd = (): void => {
  // После добавления текущего выбора запрещаем повторно добавлять ту же строку.
  state.isDisabled = true;

  // Финальная кнопка сохранения должна стать доступной после изменения списка.
  state.isDisabledAdd = false;
};

/**
 * Сохраняет выбранные материалы только после нажатия финальной кнопки модалки.
 */
const response = (list): void => {
  // Наружу отправляем только подтвержденный пользователем список.
  emits('respons-material', list);

  // Возвращаем состояние кнопок к исходному режиму после сохранения.
  if (props.getOneMaterial) {
    state.isDisabledAdd = true;
  } else {
    state.isDisabled = true;
  }
};

/**
 * Закрывает модальное окно без сохранения промежуточных изменений.
 */
const closeModal = (): void => {
  // Скрываем модалку локально перед уведомлением родителя.
  state.openModal = false;

  // Сообщаем родителю только о закрытии, без передачи текущего списка.
  emits('unmount');
};

onMounted((): void => {
  watch(
    () => props.open,
    async (isOpen, _, onCleanup): Promise<void> => {
      if (!isOpen) {
        state.openModal = false;
        return;
      }

      // Начинаем выбор с материалов, переданных для этого открытия.
      state.material = null;
      state.isDisabled = true;
      state.isDisabledAdd = true;
      state.materialList = [];
      state.pokDetList = [];

      let active = true;

      onCleanup((): void => {
        // Закрытый выбор не должен открываться по завершении загрузки.
        active = false;
      });

      for (const item of props.listMaterial ?? []) {
        if (item.entries) {
          if (item.instan == 2) {
            state.pokDetList.push(...item.entries);
          } else if (item.instan == 3) {
            state.materialList.push(...item.entries);
          }
        } else {
          if (item?.id) {
            await materialStore.fetchGetOneMaterial({
              id: item.id,
              light: true
            });

            if (!active) return;
          }

          if (item.instance_type == 2) {
            state.pokDetList.push(item);
          } else if (item.instance_type == 3 || item.instance_type == 1) {
            state.materialList.push(item);
          }
        }
      }

      const selectedIds = [...state.materialList, ...state.pokDetList].map(
        item => item.id
      );
      setIgnoreIds(selectedIds);
      state.openModal = true;
    },
    { immediate: true }
  );
});

const { startThisTour } = useTour(
  'modal-base-material-tour',
  modalBaseMaterialTour
);
</script>

<style scoped>
.modal-base-material {
  width: 1540px;
}

.modal-base-material__title {
  --base-title-font-size: 20px;
  margin-bottom: 5px;

  & :deep(.base-title__title) {
    line-height: normal;
  }
}

:deep(.switch) {
  margin-top: 0;
}

:deep(.base-modal__section__tables) {
  display: grid;
  grid-template-columns: initial;
}

:deep(div.tables) {
  gap: 10px;
}

:deep(div.switch) {
  margin-top: 0;
}
</style>
