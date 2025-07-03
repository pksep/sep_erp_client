<template>
  <ModalRight
    v-bind="props"
    width="785px"
    class="modal-kits-list"
    @unmount-close="unmountClose"
  >
    <template #title> Скомплектованные наборы </template>

    <template #default>
      <div class="modal-kits-list__main" data-testId="ModalKitsList-Main">
        <KitsListTable
          :kits="state.kits"
          :max-create-quantity
          class="modal-kits-list__table"
          @unmount-change="umountChangeKits"
        />

        <div class="modal-kits-list__text" data-testId="ModalKitsList-Text">
          Итоги: {{ maxSelectReceived }}
        </div>

        <div class="modal-kits-list__text" data-testId="ModalKitsList-Text">
          Осталось: {{ leftByMax }}
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-kits-list__buttons" data-testId="ModalKitsList-Buttons">
        <YButton
          class="modal-kits-list__button"
          type="outline"
          @click="unmountClose"
        >
          Отменить
        </YButton>

        <YButton class="modal-kits-list__button" @click="unmountSave">
          Сохранить
        </YButton>
      </div>

      <Loader v-if="state.loader" data-testid="ModalKitsList-Loader" />
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход" - "сборка"
 */

import { showMessage } from '@/utils';
import { computed, onUnmounted, reactive, watch } from 'vue';
import {
  IKitAssemble,
  IModalKitsListEmit,
  IModalKitsListProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import KitsListTable from '@/components/Sclad/ComingToSclad/KitsListTable.vue';

const emits = defineEmits<IModalKitsListEmit>();
const props = withDefaults(defineProps<IModalKitsListProps>(), {
  maxCreateQuantity: 0
});

const maxSelectReceived = computed(() =>
  state.selectKits.reduce((acc, cur) => acc + Number(cur.countToReceived), 0)
);

const leftByMax = computed(() => {
  if (props.maxCreateQuantity) {
    return (
      props.maxCreateQuantity -
      state.selectKits.reduce(
        (acc, cur) => acc + Number(cur.countToReceived),
        0
      )
    );
  }

  return 0;
});

const state = reactive<{
  loader: boolean;
  kits: IKitAssemble[];
  selectKits: IKitAssemble[];
}>({
  loader: false,
  kits: [],
  selectKits: []
});

/**
 * Обрабатывает изменения в наборах
 * @param kits
 */
const umountChangeKits = (kits: IKitAssemble[]): void => {
  state.selectKits = kits;
};
/**
 * Обрабатывает закрытие модального окна
 */
const unmountClose = () => {
  emits('unmount-close');
};

/**
 * Обрабатывает действией сохранить в модальном окне
 */
const unmountSave = (): void => {
  if (state.selectKits.length !== 0) {
    emits('unmount-save', state.selectKits);
    emits('unmount-close');
  } else {
    showMessage('', 'Нельзя отправлять пустую комплектацию', 'w');
  }
};

const exit = (message = ''): void => {
  state.loader = false;
  showMessage('', message, 'i');
  unmountClose();
};

/**
 * инициализирует данные
 */
const init = async (): Promise<void> => {
  if (!props.kits) return exit('Ошибка получения наборов');

  // перебираем каждый набор
  for (const kit of props.kits) {
    let isSelected = true;

    if (kit.countToReceived === 0) isSelected = false;

    // добавляем в массивы
    state.kits.push(kit);

    if (isSelected) state.selectKits.push(kit);
  }
};

/**
 * Сбрасывает данные модалки
 */
const reset = (): void => {
  state.kits = [];
  state.selectKits = [];
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);

onUnmounted(() => {
  reset();
});
</script>

<style scoped>
.modal-kits-list {
}
.modal-kits-list__table {
}

.modal-kits-list__buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.modal-kits-list__main {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-kits-list__text {
  font-weight: 700;
  color: var(--blue1);
}
</style>
