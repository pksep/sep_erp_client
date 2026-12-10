<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    :data-tour-id="props.open ? 'ModalEquipmentInformation-Main' : undefined"
    :is-error="state.isFetchError"
    :on-unmount-support="startThisTour"
    @unmount-close="closeModal"
    @unmount-refresh="loadEquipment"
  >
    <template v-if="state.equipment?.name" #title>
      Краткая информация об оборудовании
    </template>

    <section
      v-if="state.equipment && state.equipment.name"
      class="short-information"
    >
      <div class="short-information__informations">
        <div
          class="short-information__information"
          data-tour-id="ModalEquipmentInformation-Name"
        >
          <span class="short-information__information-title">
            Наименование:
          </span>
          <div class="short-information__information-text">
            <span>{{ state.equipment.name }}</span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.equipment.name" />
            </YTooltip>
          </div>
        </div>
        <div
          class="short-information__information"
          data-tour-id="ModalEquipmentInformation-Type"
        >
          <span class="short-information__information-title"> Тип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.equipment.equipmentType.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.equipment.equipmentType.name" />
            </YTooltip>
          </div>
        </div>
        <div
          class="short-information__information"
          data-tour-id="ModalEquipmentInformation-Subtype"
        >
          <span class="short-information__information-title"> Подтип: </span>
          <div class="short-information__information-text">
            <span>
              {{ state.equipment.equipmentPType.name }}
            </span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
            >
              <YCopyIcon :content="state.equipment.equipmentPType.name" />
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
            v-if="state.equipment"
            data-tour-id="ModalInformation-Button-PolnayaInformaciya-1"
            type="outline"
            @click="handleClickFullInformation"
          >
            Полная информация
          </YButton>
        </div>
        <MediaSlider
          ref="mediaSliderRef"
          class="short-information__slider"
          data-tour-id="ModalEquipmentInformation-MediaSlider"
          :data="state.equipment.documents || []"
        />
      </div>
      <TableDocument
        v-if="state.equipment.documents?.length"
        class="short-information__document"
        data-tour-id="ModalEquipmentInformation-Documents"
        permission-resource="files.attachments.equipment"
        :change-slide="changeSlide"
        :documents="state.equipment.documents"
      />
      <div
        v-if="state.equipment?.companies?.length"
        class="short-information__category"
        data-tour-id="ModalEquipmentInformation-Providers"
      >
        <h4
          class="short-information__category-title"
          data-tour-id="ModalEquipmentInformation-ProvidersTitle"
        >
          Поставщики
        </h4>
        <GeneralTableProvider :all-provider="state.equipment.companies" />
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          data-tour-id="ModalInformation-Field-Otsutsvuet-1"
          maxlength="250"
          placeholder="Отсутсвует"
          title="Описание"
          readonly
          :value="state.equipment.description"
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
      :entity-id="state.equipment?.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.equipment"
      @unmount-close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalInformationTour } from './modal-information.tour';
/**
 * [TemplateDiscovery]:
 * /baseequipment База Оборудования
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Наименование(Марка / типоразмер) "Название оборудование"
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { computed, reactive, ref, watch } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import { IModalInformationProps } from '@/components/Equipment/interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { ActionEntityTypes, openInNewTab } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { useRouter } from 'vue-router';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const equipmentStore = useEquipmentStore();

const emits = defineEmits<IYModalEmit>();
const props = withDefaults(defineProps<IModalInformationProps>(), {});
const router = useRouter();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  isFetchError: false,
  equipment: computed(() => equipmentStore.equipment),
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Оборудования'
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
    name: 'equipment-edit',
    params: { copy: 'false', id: state.equipment.id }
  });

  openInNewTab(route.fullPath);
};

/** Загружает основную информацию об оборудовании. */
const loadEquipment = async (): Promise<void> => {
  // Не выполняем запрос без идентификатора оборудования.
  if (!props.id) return closeModal();
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  try {
    // Выполняем основной запрос модального окна.
    const equipment = await equipmentStore.fetchOneEquipment(props.id);
    if (!equipment) state.isFetchError = true;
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
      await loadEquipment();
    } else {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
    }
  }
);

const { startThisTour } = useTour(
  'modal-equipment-information-tour',
  modalInformationTour
);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
