<template>
  <ModalRight
    v-bind="props"
    width="785px"
    class="modal-kits-list"
    @unmount-close="unmountClose"
  >
    <template #title> Скомплектованные наборы </template>

    <template #default>
      <div class="modal-kits-list__main">
        <KitsListTable
          :kits="state.kits"
          :max-create-quantity
          class="modal-kits-list__table"
          @unmount-change="umountChangeKits"
        />

        <div class="modal-kits-list__text">Итоги: {{ maxSelectReceived }}</div>

        <div class="modal-kits-list__text">Осталось: {{ leftByMax }}</div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-kits-list__buttons">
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
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import {
  IKitAssemble,
  IModalKitsListEmit,
  IModalKitsListProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import KitsListTable from '@/components/Sclad/ComingToSclad/KitsListTable.vue';
import { ModelAssembleKit } from '@sep-erp-server/zod-shared';

const assembleStore = useAssembleStore();
const usersStore = useUsersStore();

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
  if (!props.assemblyId) return exit('Ошибка в передаче ID сборки');

  state.loader = true;
  // Получаем все наборы
  const result = (await assembleStore.fetchAssembleKitByAssId(
    props.assemblyId
  )) as ModelAssembleKit[];
  if (!result) return exit('Произошла ошибка при получении наборов');

  // Получаем не архивные наборы
  const sorted = result.filter(el => !el.ban);

  // получаем пользователей
  const users = await usersStore.getAllUsers({
    light: true,
    checkedCaсhе: true
  });
  if (users) {
    let totalQunatity = 0;

    // перебираем каждый набор
    for (const kitOrigin of sorted) {
      let kit: IKitAssemble = {
        ...kitOrigin,
        countToReceived: 0,
        user: 'Неизвестен'
      };
      let isSelected = true;
      // находим уже сохраненные наборы
      const oldKit = props?.kits?.find(old => old.id === kit.id);

      const oldQuantity = totalQunatity;

      // если нет сохраненного набор, то выставляем значения по умолчанию
      if (!oldKit) {
        totalQunatity += kit.kolvo_collected;

        console.log('totalQunatity', totalQunatity);

        if (totalQunatity >= props.maxCreateQuantity) {
          kit.countToReceived = Math.max(
            props.maxCreateQuantity - oldQuantity,
            0
          );

          if (kit.countToReceived === 0) isSelected = false;
        } else {
          kit.countToReceived = kit.kolvo_collected;
        }

        for (const item of users) {
          if (item.id === kit?.responsible_id) {
            kit.user = item.login;
          }
        }
        // если сохраненный набор есть, то устанавливаем его
      } else {
        kit = oldKit;
        totalQunatity += Number(kit.countToReceived);

        if (totalQunatity > props.maxCreateQuantity) {
          kit.countToReceived = Math.max(
            props.maxCreateQuantity - oldQuantity,
            0
          );
        }
      }

      // добавляем в массивы
      state.kits.push(kit);

      if (isSelected) state.selectKits.push(kit);
    }
  }
  state.loader = false;
};

/**
 * Сбрасывает данные модалки
 */
const reset = (): void => {
  assembleStore.countAssembleKit();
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
