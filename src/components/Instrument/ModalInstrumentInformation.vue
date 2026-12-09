<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    :data-tour-id="props.open ? 'ModalInstrumentInformation-Main' : undefined"
    :is-error="state.isFetchError"
    :on-unmount-support="startThisTour"
    @unmount-close="closeModal"
    @unmount-refresh="loadInstrument"
  >
    <template v-if="state.getOneNameInstrument?.name" #title>
      Краткая информация об инструменте или оснастке
    </template>

    <section
      v-if="state.getOneNameInstrument && state.getOneNameInstrument.name"
      class="short-information"
    >
      <div class="short-information__informations">
        <div
          class="short-information__information"
          data-tour-id="ModalInstrumentInformation-Name"
        >
          <span class="short-information__information-title">
            Наименование:
          </span>
          <div class="short-information__information-text">
            <span>{{ state.getOneNameInstrument.name }}</span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.getOneNameInstrument.name" />
            </YTooltip>
          </div>
        </div>
        <div
          class="short-information__information"
          data-tour-id="ModalInstrumentInformation-Type"
        >
          <span class="short-information__information-title"> Тип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.getOneNameInstrument.instrumentType?.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon
                :content="state.getOneNameInstrument.instrumentType?.name"
              />
            </YTooltip>
          </div>
        </div>
        <div
          class="short-information__information"
          data-tour-id="ModalInstrumentInformation-Subtype"
        >
          <span class="short-information__information-title"> Подтип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.getOneNameInstrument.parent?.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.getOneNameInstrument.parent?.name" />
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
            v-if="state.getOneNameInstrument"
            data-tour-id="ModalInstrumentInformation-Button-PolnayaInformaciya-1"
            type="outline"
            @click="handleClickFullInformation"
          >
            Полная информация
          </YButton>
        </div>
        <MediaSlider
          ref="mediaSliderRef"
          class="short-information__slider"
          data-tour-id="ModalInstrumentInformation-MediaSlider"
          :data="state.getOneNameInstrument.documents || []"
        />
      </div>
      <TableDocument
        v-if="state.getOneNameInstrument?.documents?.length"
        class="short-information__document"
        data-tour-id="ModalInstrumentInformation-Documents"
        permission-resource="files.attachments.instrument"
        :change-slide="changeSlide"
        :documents="state.getOneNameInstrument.documents"
      />
      <div
        v-if="state.getOneNameInstrument?.companies?.length"
        class="short-information__category"
        data-tour-id="ModalInstrumentInformation-Providers"
      >
        <h4
          class="short-information__category-title"
          data-tour-id="ModalInstrumentInformation-ProvidersTitle"
        >
          Поставщики
        </h4>
        <GeneralTableProvider
          :all-provider="state.getOneNameInstrument.companies"
        />
      </div>

      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          data-tour-id="ModalInstrumentInformation-Field-Otsutstvuet-1"
          maxlength="250"
          placeholder="Отсутствует"
          title="Описание"
          readonly
          :value="state.getOneNameInstrument.description"
        />
      </div>

      <YButton
        class="w-full center_block"
        data-tour-id="ModalInstrumentInformation-Button-IstoriyaIzmenenii-2"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-HistoryButton`"
        @click="state.historyShow = true"
        >История изменений</YButton
      >
    </section>

    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state?.getOneNameInstrument?.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.detal"
      @unmount-close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalInstrumentInformationTour } from './modal-instrument-information.tour';
import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';

import { computed, reactive, ref, watch } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { ActionEntityTypes, openInNewTab } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import { useRouter } from 'vue-router';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const emits = defineEmits<IYModalEmit>();

const props = withDefaults(defineProps<IModalInformationProps>(), {});
const instrumentStore = useInstrumentStore();
const router = useRouter();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  isFetchError: false,
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Интрумент'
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

const handleClickFullInformation = (): void => {
  const route = router.resolve({
    name: 'instrument-edit',
    params: { copy: 'false', id: state.getOneNameInstrument.id }
  });

  openInNewTab(route.fullPath);
};

/** Загружает основную информацию об инструменте. */
const loadInstrument = async (): Promise<void> => {
  // Не выполняем запрос без идентификатора инструмента.
  if (!props.id) return closeModal();
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  try {
    // Выполняем основной запрос модального окна.
    const instrument = await instrumentStore.fetchOneNameInstrument(props.id);
    if (!instrument) {
      state.isFetchError = true;
      return;
    }
    // Нормализуем документы только после успешной загрузки.
    state.getOneNameInstrument.documents = state.getOneNameInstrument?.documents
      ?.length
      ? state.getOneNameInstrument.documents
      : [];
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
      await loadInstrument();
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
  'modal-instrument-information-tour',
  modalInstrumentInformationTour
);
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
.short-information {
  padding: 0;
}
</style>
