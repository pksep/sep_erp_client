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
import { moreMinusNum } from '@sep-erp-server/zod-shared';
import { computed, onUnmounted, reactive, watch } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
const assembleStore = useAssembleStore();
import { useUsersStore } from '@/stores/users';
import {
  IKitAssemble,
  IModalKitsListEmit,
  IModalKitsListProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import KitsListTable from '@/components/Sclad/ComingToSclad/KitsListTable.vue';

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
  emits('unmount-save', state.selectKits);
  emits('unmount-close');
};

const toggleKits = (item: IKitAssemble, e): void => {
  const findKit = state.selectKits.find(el => el.id === item.id);
  if (findKit) {
    findKit.countToReceived = 0;
    state.selectKits = state.selectKits.filter(el => el.id !== item.id);
    if (e.classList) e.classList.toggle('checkbox_block_select');
  } else {
    if (leftByMax.value < 1) return;
    if (e.classList) e.classList.toggle('checkbox_block_select');

    const kol = moreMinusNum(item.kolvo_collected);

    const maxByRelative =
      props.maxCreateQuantity < kol ? props.maxCreateQuantity : kol;

    item.countToReceived = maxByRelative;
    if (leftByMax.value < 0) item.countToReceived -= Math.abs(leftByMax.value);
    state.selectKits.push(item);
  }
};

const push = (): void => {
  emits('unmount-save', state.selectKits);
  exit();
};

const exit = (message = ''): void => {
  state.loader = false;
  showMessage('', message, 'i');
};

const isDisabled = kit =>
  state.selectKits.find(el => el.id === kit.id) ? false : true;

const changeCountToReceived = (
  event: Event,
  maxKolvo: number,
  item: IKitAssemble
): void => {
  const target = event.target as HTMLInputElement;
  const newVal = Number(target.value);
  const maxByRelative =
    props.maxCreateQuantity < maxKolvo ? props.maxCreateQuantity : maxKolvo;

  if (maxByRelative < newVal || !newVal || newVal <= 0) {
    target.value = item.countToReceived.toString();
  } else {
    item.countToReceived = newVal;
    if (leftByMax.value <= 0) item.countToReceived -= Math.abs(leftByMax.value);
  }
};

/**
 * инициализирует данные
 */
const init = async (): Promise<void> => {
  if (!props.assemblyId) return exit('Ошибка в передаче ID сборки');

  state.loader = true;
  const result = await assembleStore.fetchAssembleKitByAssId(props.assemblyId);
  if (!result) return exit('Произошла ошибка при получении наборов');

  const sorted = result.filter(el => !el.ban);

  const users = await usersStore.getAllUsers({
    light: true,
    checkedCaсhе: true
  });
  if (users) {
    for (const kit of sorted) {
      kit.countToReceived = kit.kolvo_collected;
      kit.user = 'Неизвестен';

      for (const item of users) {
        if (item.id === kit?.responsible_id) {
          kit.user = item.login;
        }
      }

      state.kits.push(kit);
      state.selectKits.push(kit);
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
  gap: 5px;
}

.modal-kits-list__text {
  font-weight: 700;
  color: var(--blue1);
}
</style>
