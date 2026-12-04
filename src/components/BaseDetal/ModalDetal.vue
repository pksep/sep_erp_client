<template>
  <ModalRight
    class="short-information__modal"
    display-close-btn
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalDetal-Main' : undefined"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :on-unmount-support="startThisTour"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-refresh="updateDetalForModal"
  >
    <template #title> Краткая информация о детали </template>

    <template #default>
      <section
        class="short-information"
        :data-testid="`${props.dataTestid}-SectionInformation`"
      >
        <div class="short-information__informations">
          <div
            class="short-information__information"
            data-tour-id="ModalDetal-Name"
            :data-testid="`${props.dataTestid}-SectionInformation-Name`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-InformationName-Title`"
              >Наименование:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-InformationName-Text`"
            >
              <span :data-testid="`${props.dataTestid}-InformationName-Name`">{{
                state.getOneSelectDetal.name
              }}</span>
              <YTooltip
                hint="Копировать"
                position="top-right"
                size="small"
                type="black"
                :data-testid="`${props.dataTestid}-InformationName-CopyTooltip`"
              >
                <YCopyIcon
                  :content="state.getOneSelectDetal.name"
                  :data-testid="`${props.dataTestid}-InformationName-Copy`"
                />
              </YTooltip>
            </div>
          </div>
          <div
            class="short-information__information"
            data-tour-id="ModalDetal-Designation"
            :data-testid="`${props.dataTestid}-SectionInformation-Designation`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-Designation-Title`"
            >
              Обозначение:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-DesignationInformation-Text`"
            >
              <span
                :data-testid="`${props.dataTestid}-DesignationInformation-Title`"
              >
                {{ state.getOneSelectDetal.designation }}</span
              >
              <YTooltip
                hint="Копировать"
                position="top-right"
                size="small"
                type="black"
                :data-testid="`${props.dataTestid}-DesignationInformation-CopyIconTooltip`"
              >
                <YCopyIcon
                  :content="state.getOneSelectDetal.designation"
                  :data-testid="`${props.dataTestid}-DesignationInformation-CopyIcon`"
                />
              </YTooltip>
            </div>
          </div>
          <div
            class="short-information__information"
            data-tour-id="ModalDetal-Discontinued"
            :data-testid="`${props.dataTestid}-SectionInformation-Discontinued`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-discontinued-Title`"
            >
              Снято с производства:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-DiscontinuedInformation-Text`"
            >
              <YCheckbox
                v-model="state.getOneSelectDetal.discontinued"
                color="red"
                disabled
              />
            </div>
          </div>
        </div>
        <h4
          class="short-information__category-title short-information__media"
          :data-testid="`${props.dataTestid}-Media`"
        >
          Медиа файлы
        </h4>

        <div class="short-information__media-content">
          <div
            class="short-information__btns"
            :data-testid="`${props.dataTestid}-Buttons`"
          >
            <YButton
              v-if="state.getOneSelectDetal"
              data-tour-id="ModalDetal-Button-PolnayaInformaciya-1"
              type="outline"
              :data-testid="`${props.dataTestid}-Buttons-ShowFullInformationButton`"
              @click="openInNewTabHandle"
            >
              Полная информация
            </YButton>

            <YButton
              v-if="state.getOneSelectDetal?.techProcesses"
              data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-2"
              type="outline"
              :data-testid="`${props.dataTestid}-Buttons-ShowTechProcessButton`"
              @click="showTechProcess"
            >
              Технологический процесс
            </YButton>

            <YButton
              v-else
              data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-3"
              type="outline"
              :data-testid="`${props.dataTestid}-Buttons-createTechProcessButton`"
              @click="createTechProcess"
            >
              Технологический процесс ({{ countOperation }})
            </YButton>

            <YButton
              class="short-information__btns-icon"
              data-tour-id="ModalDetal-Button-Deistvie4-4"
              type="outline"
              disabled
              :data-testid="`${props.dataTestid}-Buttons-Icon`"
            >
              <YIcon name="external-link" />
            </YButton>
          </div>

          <MediaSlider
            v-if="state.selectedDetal"
            ref="mediaSliderRef"
            class="short-information__slider"
            data-tour-id="ModalDetal-MediaSlider"
            :data="state.selectedDetal.documents || []"
            :data-testid="`${props.dataTestid}-MediaSlider`"
          />
        </div>
        <TableDocument
          class="short-information__document"
          data-tour-id="ModalDetal-Documents"
          permission-resource="files.attachments.detal"
          :change-slide="changeSlide"
          :data-testid="`${props.dataTestid}-TableDocument`"
          :documents="state.getOneSelectDetal.documents"
        />
        <div
          class="short-information__category"
          :data-testid="`${props.dataTestid}-Category-Characteristics`"
        >
          <h4
            class="short-information__category-title"
            data-tour-id="ModalDetal-Characteristics"
            :data-testid="`${props.dataTestid}-Characteristics-Title`"
          >
            Характеристики
          </h4>
          <div
            class="short-information__characteristic-border"
            :data-testid="`${props.dataTestid}-Characteristics-Border`"
          >
            <div
              class="short-information__characteristic short-information__characteristic_har"
              data-tour-id="ModalDetal-Mass"
              :data-testid="`${props.dataTestid}-Characteristics-MassHar`"
            >
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicsMass-Title`"
              >
                Масса (кг)
              </span>
              <span
                class="short-information__characteristic-items"
                :data-testid="`${props.dataTestid}-CharacteristicsMass-Items`"
              >
                {{ state.getOneSelectDetal.characteristic?.[0]?.znach ?? '' }}
              </span>
            </div>
            <div
              class="short-information__characteristic short-information__characteristic_har"
              data-tour-id="ModalDetal-WorkpieceMaterial"
              :data-testid="`${props.dataTestid}-Characteristics-MaterialHar`"
            >
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicsMaterial-Title`"
              >
                Материал
              </span>
              <span
                class="short-information__characteristic-items"
                :data-testid="`${props.dataTestid}-CharacteristicsMaterial-Items`"
              >
                {{ state.mat_zag ? state.mat_zag.name : '' }}
              </span>
            </div>
            <div
              class="short-information__characteristic short-information__characteristic_har"
              data-tour-id="ModalDetal-WorkpieceMass"
              :data-testid="`${props.dataTestid}-CharacteristicsMassZag-Har`"
            >
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicsMassZag-Title`"
              >
                Масса заготовки (кг)
              </span>
              <span
                class="short-information__characteristic-items"
                :data-testid="`${props.dataTestid}-CharacteristicsMassZag-Items`"
              >
                {{ state.getCharacteristics?.mass }}
              </span>
            </div>
            <div
              v-if="state.getCharacteristics"
              class="short-information__characteristic short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristics-Zag`"
            >
              <div
                class="short-information__characteristic-title short-information__characteristic-title_table"
                data-tour-id="ModalDetal-WorkpieceCharacteristics"
                :data-testid="`${props.dataTestid}-CharacteristicsZag-Title`"
              >
                Характеристики заготовки
              </div>
              <div
                class="short-information__characteristic-table"
                :data-testid="`${props.dataTestid}-CharacteristicsZag-TableWrapper`"
              >
                <TableZag
                  :characteristics="state.getCharacteristics"
                  :data-testid="`${props.dataTestid}-CharacteristicsZag-Table`"
                />
              </div>
            </div>
          </div>
        </div>
        <div
          class="short-information__category"
          :data-testid="`${props.dataTestid}-Category-Description`"
        >
          <h4
            class="short-information__category-title"
            :data-testid="`${props.dataTestid}-Description-Title`"
          >
            Описание / Примечание
          </h4>
          <YTextarea
            v-model="state.getOneSelectDetal.description"
            data-tour-id="ModalDetal-Field-Otsutstvuet-1"
            maxlength="250"
            placeholder="Отсутствует"
            title="Описание"
            readonly
            :data-testid="`${props.dataTestid}-Description-Textarea`"
          />
        </div>
        <Accessory
          v-if="checkIsArrayExist(Object.values(state.getAccessoryFields))"
          :data-testid="`${props.dataTestid}-Accessory`"
          :items="state.getAccessoryFields"
        />
        <div class="center_block">
          <YButton
            class="short-information__btn-last w-full"
            data-tour-id="ModalDetal-Button-Sebestoimost-5"
            size="small"
            type="outline"
            disabled
            :data-testid="`${props.dataTestid}-CostPrice`"
            >Себестоимость</YButton
          >
          <YButton
            class="short-information__btn-last w-full"
            data-tour-id="ModalDetal-Button-IstoriyaIzmenenii-6"
            size="small"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryButton`"
            @click="state.historyShow = true"
            >История изменений</YButton
          >
        </div>
      </section>
    </template>
  </ModalRight>
  <ModalTechProcess
    :documents="state.getOneSelectDetal?.documents"
    :entity-id="state.getOneSelectDetal?.id"
    :entity-type="IzdType.detal"
    :open="state.techProcessIsShow"
    :tech-process-id="state.techProcess?.id"
    @unmount-close="unmountCloseModal"
    @unmount-save="unmountTechProcess"
  />

  <ModalHistoryAction
    :data-testid="`${props.dataTestid}-ModalHistoryAction`"
    :entity-id="state?.getOneSelectDetal?.id"
    :name="state.historyActionName"
    :open="state.historyShow"
    :type="ActionEntityTypes.detal"
    @unmount-close="state.historyShow = false"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalDetalTour } from './modal-detal.tour';
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать" выбрал изделие и далее дважды кликнул на ячейку с типом "Д" в столбце "Наименование СБ или детали"
 */

import { isEmpty } from 'lodash';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { computed, onMounted, reactive, ref, watchEffect, watch } from 'vue';
import {
  ActionEntityTypes,
  IzdType,
  ModelTechProcess,
  ModuleInclude,
  openInNewTab
} from '@pksep/zod-shared';
import { useDetalStore } from '@/stores/detal';
import {
  IModalDetalEmits,
  IModalDetalProps
} from '@/components/BaseDetal/interfaces/interfaces';
import Accessory from '@/components/Accessory/Accessory.vue';
import { checkIsArrayExist, isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { useRouter } from 'vue-router';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';

const detalStore = useDetalStore();
const router = useRouter();

const emits = defineEmits<IModalDetalEmits>();
const props = withDefaults(defineProps<IModalDetalProps>(), {
  dataTestid: 'ModalDetal'
});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showProviders: false,
  mat_zag: null,
  getAccessoryFields: null,
  generateTime: null,

  techProcessIsShow: false,
  techProcess: null,
  loader: false,
  isFetchError: false,

  getOneSelectDetal: null,
  getCharacteristics: computed(
    () => detalStore.getOneSelectDetal?.workpiece_characterization || null
  ),
  selectedDetal: null,
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Деталь'
    }
  ])
});

const countOperation = computed(
  () => state.techProcess?.operations?.length || 0
);

const mediaSliderRef = ref(null);

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.techProcessIsShow = false;
};

const unmountTechProcess = async (tp: ModelTechProcess): Promise<void> => {
  if (!tp?.id) return;

  await setDetal(props.id);
  if (tp && tp.id) {
    state.techProcess = tp;
  }

  emits('unmount-change-techprocess', tp);

  if (!tp.id || !tp.operations.length) return;
  tp.operations.forEach(op => {
    state.generateTime = (
      Number(op.preTime) +
      Number(op.helperTime) +
      Number(op.mainTime)
    ).toPrecision(4);
  });
};

const openInNewTabHandle = () => {
  const route = router.resolve({
    name: 'detal-edit',
    params: {
      copy: 'false',
      id: state.getOneSelectDetal?.id
    }
  });
  openInNewTab(route.fullPath);
};

const createTechProcess = () => {
  state.techProcessIsShow = true;
};

/** Загружает основную сущность детали. */
const setDetal = async (_id: number): Promise<boolean> => {
  // Сохраняем текущую деталь для восстановления после ошибки обновления.
  const previousDetal = state.getOneSelectDetal;
  try {
    // Выполняем основной запрос модального окна.
    const getDetal = await detalStore.getOneDetal({
      id: _id,
      modelsInclude: [
        ModuleInclude.material,
        ModuleInclude.document,
        ModuleInclude.cbed,
        ModuleInclude.product
      ]
    });
    if (isEmpty(getDetal)) {
      // Пустой ответ отображаем как ошибку всего модального окна.
      state.isFetchError = true;
      return false;
    }
    // Обновляем состояние только после успешного ответа.
    state.getOneSelectDetal = getDetal;
    state.selectedDetal = getDetal;
    return true;
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.getOneSelectDetal = previousDetal;
    state.selectedDetal = previousDetal;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return false;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return false;
    }
    throw error;
  }
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
};

const closeModal = (): void => {
  emits('unmount-close');
};

watchEffect(() => {
  if (!state.getOneSelectDetal) return;
  const { cbed, products } = state.getOneSelectDetal;
  state.getAccessoryFields = { cbeds: cbed, products };
});

const updateDetalForModal = async (): Promise<void> => {
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  state.loader = true;

  try {
    // Сначала загружаем обязательную сущность детали.

    const isDetalLoaded = await setDetal(props.id);

    // После пустого ответа модалка закрывается без обращения к отсутствующим полям.
    if (!isDetalLoaded) return;

    state.getOneSelectDetal.materials.forEach(element => {
      if (element.id == state.getOneSelectDetal.mat_zag)
        state.mat_zag = element;
    });
    const prs = state.getOneSelectDetal.parametrs;
    state.generateTime = (
      Number(prs.preTime.znach) +
      Number(prs.helperTime.znach) +
      Number(prs.mainTime.znach)
    ).toPrecision(4);

    // Технологический процесс загружаем после основной сущности.
    const { techProcesses } = await detalStore.getOneDetalTechProcess(props.id);
    state.techProcess = techProcesses;
  } finally {
    // Всегда завершаем состояние загрузки.
    state.loader = false;
  }
};

const resetState = (): void => {
  state.getOneSelectDetal = null;
  state.loader = false;
  state.isFetchError = false;
  state.mat_zag = null;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await updateDetalForModal();
    } else {
      resetState();
    }
  }
);

onMounted(async () => {
  if (!props.id) {
    emits('unmount-close');
    return;
  }

  await updateDetalForModal();
});

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const { startThisTour } = useTour('modal-detal-tour', modalDetalTour);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__characteristic_har:not(:last-child) {
  border-bottom: 0.5px solid var(--border-table);
}

.short-information__characteristic-title {
  display: grid;
  align-content: center;
  height: 100%;
}

.short-information__characteristic-items {
  word-break: break-all;
  padding: 8px 11.5px;
}

.short-information__characteristic-table {
  padding: 8px 20px;
}

.center_block {
  gap: 15px;
}
</style>
