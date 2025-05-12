<template>
  <ModalRight class="order-modal" v-bind="props" @unmount-close="unmountClose">
    <template #title> {{ titleLabel }} </template>

    <template #bottom>
      <div class="order-modal__buttons">
        <template v-if="!isEdit">
          <YButton
            class="order-modal__button"
            type="outline"
            @click="unmountClose"
          >
            Отменить
          </YButton>

          <YButton class="order-modal__button">
            <template #left-icon>
              <YIcon name="archive" :width="16" :height="16" />
            </template>

            <template #default>Архив</template>
          </YButton>

          <YButton
            class="order-modal__button order-modal__button_right"
            type="outline"
            @click="handleClickEdit"
          >
            <template #left-icon>
              <YIcon name="editing" :width="16" :height="16" />
            </template>

            <template #default>Редактировать</template>
          </YButton>
        </template>

        <template v-else>
          <YButton
            class="order-modal__button"
            type="outline"
            @click="handleCancelEdit"
            >Отменить</YButton
          >

          <YButton class="order-modal__button"> Сохранить </YButton>
        </template>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { ActionsEnum } from '@/layouts/enums/enums';
import ModalRight from '@/UI/ModalRight.vue';
import {
  IOrderModalProps,
  IOrderModalEmit,
  TOrderModalType
} from '@/UI/OrderFilter/interface';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'OrderModal'
});

const props = withDefaults(defineProps<IOrderModalProps>(), {
  type: ActionsEnum.show,
  width: '758px'
});
const emit = defineEmits<IOrderModalEmit>();

const titleLabel = computed(() =>
  state.type === ActionsEnum.show ? 'Заказ' : 'Редактирование заказа'
);

const isEdit = computed(() => state.type === ActionsEnum.update);

const state = reactive<{
  type: TOrderModalType;
}>({
  type: props.type
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const handleClickEdit = (): void => {
  state.type = ActionsEnum.update;
};

const handleCancelEdit = (): void => {
  state.type = ActionsEnum.show;
};
</script>

<style scoped>
.order-modal__buttons {
  position: relative;
  display: flex;
  justify-content: center;
  gap: 20px;
}

button.order-modal__button {
  gap: 10px;
}

.order-modal__button_right {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
}
</style>
