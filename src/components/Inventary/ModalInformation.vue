<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    :data-tour-id="props.open ? 'ModalInventaryInformation-Main' : undefined"
    :is-error="state.isFetchError"
    :on-unmount-support="startThisTour"
    @unmount-close="closeModal"
    @unmount-refresh="loadInventary"
  >
    <template v-if="state.inventary?.name" #title>
      Краткая информация о технике и инвентаре
    </template>

    <section
      v-if="state.inventary && state.inventary.name"
      class="short-information"
    >
      <div class="short-information__informations">
        <div
          class="short-information__information"
          data-tour-id="ModalInventaryInformation-Name"
        >
          <span class="short-information__information-title">
            Наименование:
          </span>
          <div class="short-information__information-text">
            <span>{{ state.inventary.name }}</span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.inventary.name" />
            </YTooltip>
          </div>
        </div>
        <div
          class="short-information__information"
          data-tour-id="ModalInventaryInformation-Type"
        >
          <span class="short-information__information-title"> Тип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.inventary.parent_type.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.inventary.parent_type.name" />
            </YTooltip>
          </div>
        </div>
        <div
          class="short-information__information"
          data-tour-id="ModalInventaryInformation-Subtype"
        >
          <span class="short-information__information-title"> Подтип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.inventary.parent_pt.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.inventary.parent_pt.name" />
            </YTooltip>
          </div>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__media-content">
        <div class="short-information__btns">
          <YButton
            v-if="state.inventary"
            data-tour-id="ModalInformation-Button-PolnayaInformaciya-1"
            type="outline"
            @click="
              $router.push({
                name: 'inventary-edit',
                params: { copy: 'false', id: state.inventary.id }
              })
            "
          >
            Полная информация
          </YButton>
        </div>
        <MediaSlider
          ref="mediaSliderRef"
          class="short-information__slider"
          data-tour-id="ModalInventaryInformation-MediaSlider"
          :data="state.inventary.documents"
        />
      </div>
      <TableDocument
        class="short-information__document"
        data-tour-id="ModalInventaryInformation-Documents"
        permission-resource="files.attachments.inventory"
        :change-slide="changeSlide"
        :documents="state.inventary.documents"
      />
      <div
        v-if="state.inventary?.companies?.length"
        class="short-information__category"
        data-tour-id="ModalInventaryInformation-Providers"
      >
        <h4
          class="short-information__category-title"
          data-tour-id="ModalInventaryInformation-ProvidersTitle"
        >
          Поставщики
        </h4>
        <GeneralTableProvider :all-provider="state.inventary.companies" />
      </div>

      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          data-tour-id="ModalInformation-Field-Otsutstvuet-1"
          maxlength="250"
          placeholder="Отсутствует"
          title="Описание"
          readonly
          :value="state.inventary.description"
        />
      </div>
      <YButton
        class="w-full center_block"
        data-tour-id="ModalInformation-Button-IstoriyaIzmenenii-2"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-HistoryButton`"
        @click="state.historyShow = true"
        >История изменений</YButton
      >
    </section>

    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state?.inventary?.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.inventary"
      @unmount-close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalInformationTour } from './modal-information.tour';
import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';

import { computed, reactive, ref, watch } from 'vue';
import { useInventaryStore } from '@/stores/inventary';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const emits = defineEmits<IYModalEmit>();

const props = withDefaults(defineProps<IModalInformationProps>(), {});

const inventaryStore = useInventaryStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  isFetchError: false,
  inventary: computed(() => inventaryStore.getOneInventary),
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Инвентарь'
    }
  ])
});

const mediaSliderRef = ref(null);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const closeModal = (): void => {
  emits('unmount-close');
};

/** Загружает основную информацию об инвентаре. */
const loadInventary = async (): Promise<void> => {
  // Не выполняем запрос без идентификатора инвентаря.
  if (!props.id) return closeModal();
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  try {
    // Выполняем основной запрос модального окна.
    const inventary = await inventaryStore.fetchOneInventary(props.id);
    if (!inventary) state.isFetchError = true;
  } catch (error) {
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      // При открытии загружаем основную сущность.
      await loadInventary();
    } else {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
    }
  },
  {
    immediate: true
  }
);

const { startThisTour } = useTour(
  'modal-inventary-information-tour',
  modalInformationTour
);
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
</style>
