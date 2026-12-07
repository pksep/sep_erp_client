<template>
  <ModalRight
    class="short-information__modal"
    display-close-btn
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalCbed-Main' : undefined"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :on-unmount-support="startThisTour"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-refresh="updateCbedForModal"
  >
    <template #title> Краткая информация о Cборочной единице </template>

    <template #default>
      <section
        class="short-information"
        :data-testid="`${props.dataTestid}-Section`"
      >
        <div class="short-information__informations">
          <div
            class="short-information__information"
            data-tour-id="ModalCbed-Name"
            :data-testid="`${props.dataTestid}-Section-Information`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-Information-Title`"
              >Наименование:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-Information-Name`"
            >
              <span :data-testid="`${props.dataTestid}-Name-Title`">{{
                state.selectedCbEd?.name
              }}</span>
              <YTooltip
                hint="Копировать"
                position="top-right"
                size="small"
                type="black"
                :data-testid="`${props.dataTestid}-Name-CopyIconTooltip`"
              >
                <YCopyIcon
                  :content="state.selectedCbEd?.name"
                  :data-testid="`${props.dataTestid}-Name-CopyIcon`"
                />
              </YTooltip>
            </div>
          </div>

          <div
            class="short-information__information"
            data-tour-id="ModalCbed-Designation"
            :data-testid="`${props.dataTestid}-Information-Designation`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-Designation-Title`"
            >
              Обозначение:
            </span>

            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-Designation-Text`"
            >
              <span> {{ state.selectedCbEd?.designation }}</span>

              <YTooltip
                hint="Копировать"
                position="top-right"
                size="small"
                type="black"
                :data-testid="`${props.dataTestid}-Designation-CopyIconTooltip`"
              >
                <YCopyIcon
                  :content="state.selectedCbEd?.designation"
                  :data-testid="`${props.dataTestid}-Designation-CopyIcon`"
                />
              </YTooltip>
            </div>
          </div>

          <div
            class="short-information__information"
            data-tour-id="ModalCbed-Discontinued"
            :data-testid="`${props.dataTestid}-SectionInformation-Designation`"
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
                v-model="state.selectedCbEd.discontinued"
                color="red"
                disabled
              />
            </div>
          </div>
        </div>
        <h4
          class="short-information__category-title short-information__media"
          :data-testid="`${props.dataTestid}-MediaTitle`"
        >
          Медиа файлы
        </h4>

        <div class="short-information__media-content">
          <div class="short-information__btns">
            <YButton
              v-if="state.selectedCbEd"
              data-tour-id="ModalCbed-Button-PolnayaInformaciya-1"
              type="outline"
              :data-testid="`${props.dataTestid}-FullInfoButton`"
              @click="openInNewTabHandle"
            >
              Полная информация
            </YButton>

            <YButton
              v-if="state.selectedCbEd?.techProcesses"
              data-tour-id="ModalCbed-Button-TehnologicheskiiProcess-2"
              type="outline"
              :data-testid="`${props.dataTestid}-TechProcessButton`"
              @click="showTechProcess"
            >
              Технологический процесс ({{ countOperation }})
            </YButton>

            <YButton
              v-else
              data-tour-id="ModalCbed-Button-TehnologicheskiiProcess-3"
              type="outline"
              :data-testid="`${props.dataTestid}-AddTechProcessButton`"
              @click="createTechProcess"
            >
              Технологический процесс
            </YButton>

            <YButton
              class="short-information__btns-icon"
              data-tour-id="ModalCbed-Button-Deistvie4-4"
              type="outline"
              disabled
              @click="openDrafts"
            >
              <YIcon name="external-link" />
            </YButton>
          </div>

          <MediaSlider
            ref="mediaSliderRef"
            class="short-information__slider"
            data-tour-id="ModalCbed-MediaSlider"
            :data="state.selectedCbEd.documents || []"
            :data-testid="`${props.dataTestid}-MediaSlider`"
          />
        </div>

        <TableDocument
          :key="state.selectedCbEd.id"
          class="short-information__document"
          data-tour-id="ModalCbed-Documents"
          permission-resource="files.attachments.cbed"
          :change-slide="changeSlide"
          :data-testid="`${props.dataTestid}-TableDocument`"
          :documents="state.selectedCbEd.documents"
        />

        <Specification
          :key="state.selectedCbEd.id"
          class="short-information__specification"
          data-tour-id="ModalCbed-Specification"
          title="Спецификация"
          disabled
          :data-testid="`${props.dataTestid}-Specification`"
          :is-short-information="true"
          :izd="state.selectedCbEd"
          :table-specification="state.tableSpecification"
          :type="ActionEntityTypes.cbed"
        />

        <div
          class="short-information__category"
          :data-testid="`${props.dataTestid}-Category`"
        >
          <h4
            class="short-information__category-title"
            data-tour-id="ModalCbed-Characteristics"
            :data-testid="`${props.dataTestid}-CategoryCharactestic-Title`"
          >
            Характеристики
          </h4>
          <div
            class="short-information__characteristic-border"
            :data-testid="`${props.dataTestid}-CategoryCharactestic-Border`"
          >
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                data-tour-id="ModalCbed-CharacteristicName"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
              </span>
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                data-tour-id="ModalCbed-CharacteristicUnit"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                ЕИ
              </span>
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                data-tour-id="ModalCbed-CharacteristicValue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >Значение
              </span>
            </div>
            <div
              v-for="har in state.selectedCbEd.characteristic"
              :key="har"
              class="short-information__characteristic-scoped short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                {{ har?.name }}
              </span>
              <span
                class="short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                {{ isHourUnit(har.ez) ? 'чч:мм' : har.ez }}
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >{{
                  isHourUnit(har?.ez)
                    ? getTimeFromHour(Number(har?.znach))
                    : har?.znach
                }}
              </span>
            </div>
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              data-tour-id="ModalCbed-MetalworkingTime"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                Общее время на металлообработку
              </span>
              <span
                class="short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                чч:мм
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >{{
                  getDurationFromMinutes(
                    calculateProducitonTime(
                      state.selectedCbEd?.production_time_metalloworking
                    )
                  )
                }}
              </span>
            </div>
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              data-tour-id="ModalCbed-AssemblyTime"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                Общее время на сборку
              </span>
              <span
                class="short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                чч:мм
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
              >
                {{
                  getDurationFromMinutes(
                    calculateProducitonTime(
                      state.selectedCbEd?.production_time_assemble
                    )
                  )
                }}
              </span>
            </div>
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              data-tour-id="ModalCbed-TotalLaborTime"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                Общая трудоемкость
              </span>
              <span
                class="short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                чч:мм
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title short-information__value"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >{{
                  getDurationFromMinutes(
                    calculateProducitonTime(
                      state.selectedCbEd?.production_time_metalloworking
                    ) +
                      calculateProducitonTime(
                        state.selectedCbEd?.production_time_assemble
                      )
                  )
                }}
              </span>
            </div>
          </div>
        </div>
        <div
          v-if="state.selectedCbEd?.parametrs"
          class="short-information__category"
          data-tour-id="ModalCbed-Parameters"
          :data-testid="`${props.dataTestid}-Parameters-Category`"
        >
          <h4
            class="short-information__category-title"
            :data-testid="`${props.dataTestid}-Parameters-Title`"
          >
            Параметры
          </h4>
          <div
            class="short-information__characteristic-border"
            :data-testid="`${props.dataTestid}-Parameters-Border`"
          >
            <div
              v-for="par in state.selectedCbEd?.parametrs"
              :key="par"
              class="short-information__characteristic"
              :data-testid="`${props.dataTestid}-Parameters-Table`"
            >
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-ParametersTable-Title`"
                >{{ par?.name }} ({{ par?.ez }})
              </span>
              <span
                class="short-information__characteristic-items"
                :data-testid="`${props.dataTestid}-ParametersTable-Items`"
                >{{ par?.znach }}
              </span>
            </div>
          </div>
        </div>
        <div
          class="short-information__category"
          :data-testid="`${props.dataTestid}-Description-Category`"
        >
          <h4
            class="short-information__category-title"
            :data-testid="`${props.dataTestid}-DescriptionCategory-Title`"
          >
            Описание / Примечание
          </h4>
          <YTextarea
            v-model="state.selectedCbEd.description"
            data-tour-id="ModalCbed-Field-Otsutstvuet-1"
            maxlength="250"
            placeholder="Отсутствует"
            title="Описание"
            readonly
            :data-testid="`${props.dataTestid}-DescriptionTextarea`"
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
            data-tour-id="ModalCbed-Button-Sebestoimost-5"
            size="small"
            type="outline"
            disabled
            :data-testid="`${props.dataTestid}-CostButton`"
          >
            Себестоимость
          </YButton>

          <YButton
            class="short-information__btn-last w-full"
            data-tour-id="ModalCbed-Button-IstoriyaIzmenenii-6"
            size="small"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryButton`"
            @click="state.historyShow = true"
          >
            История изменений
          </YButton>

          <YButton
            class="short-information__btn-last w-full"
            data-tour-id="ModalCbed-Button-Komplektaciya-7"
            size="small"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryButton`"
            @click="handleClickOnComplectation"
          >
            Комплектация
          </YButton>
        </div>
      </section>

      <ModalTechProcess
        data-testid="`ModalCbed-ModalTechProcess${state.selectedCbEd?.id}`"
        :documents="state.selectedCbEd?.documents"
        :entity-id="state.selectedCbEd?.id"
        :entity-type="IzdType.cbed"
        :open="state.isShowTechProcessModal"
        :tech-process-id="state.selectedCbEd?.techProcesses?.id"
        @unmount-close="unmountCloseModal"
        @unmount-save="unmountTechProcess"
      />

      <ModalHistoryAction
        :data-testid="`${props.dataTestid}-ModalHistoryAction`"
        :entity-id="state?.selectedCbEd?.id"
        :name="state.historyActionName"
        :open="state.historyShow"
        :type="ActionEntityTypes.cbed"
        @unmount-close="state.historyShow = false"
      />

      <ModalAddWaybill
        type-open="change"
        :cbed-id="props.id"
        :open="state.isShowWaybillModal"
        @close="unmountCloseModal"
      />
    </template>

    <template #bottom>
      <div class="short-information__buttons">
        <YButton
          class="short-information__button"
          data-tour-id="ModalCbed-Button-Zakryt-8"
          type="outline"
          @click="closeModal"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import {
  getDurationFromMinutes,
  getTimeFromHour,
  isHourUnit
} from '@/utils/time';
import { useTour } from '@/extensions/use-tour';
import { modalCbedTour } from './modal-cbed.tour';
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на столбец "Наименование на ячейку с именем сборочной единицы"
 */

import { isEmpty, random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import Specification from '@/components/Specification/Specification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { reactive, ref, watchEffect, watch, computed } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import {
  ActionEntityTypes,
  IzdType,
  ModuleInclude,
  openInNewTab,
  ProductionTimeType,
  OperationTime,
  ModelTechProcess
} from '@pksep/zod-shared';
import {
  IModalCbedEmit,
  IModalCbedProps
} from '@/components/CbEd/interfaces/interfaces';
import Accessory from '@/components/Accessory/Accessory';
import { checkIsArrayExist } from '@/utils';
import { useRouter } from 'vue-router';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const cbedStore = useCbedStore();
const router = useRouter();

const emits = defineEmits<IModalCbedEmit>();
const props = withDefaults(defineProps<IModalCbedProps>(), {});

const state = reactive({
  loader: false,
  isFetchError: false,
  inputs: '',
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedCbEd: null,
  getAccessoryFields: null,
  isShowWaybillModal: false,

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  isShowTechProcessModal: false,
  tableSpecification: [],
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Сборочная единица'
    }
  ])
});

const countOperation = computed(
  () => state.selectedCbEd?.techProcesses?.operations?.length || 0
);

const mediaSliderRef = ref(null);

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowWaybillModal = false;
  state.isShowTechProcessModal = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.id) return closeModal();
      await updateCbedForModal();
    } else {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
    }
  }
);

watchEffect(() => {
  if (!state.selectedCbEd) return;
  const { cbed, products } = state.selectedCbEd;
  state.getAccessoryFields = { cbeds: cbed, products };
});

watchEffect(() => {
  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: state.listCbed,
      detal: state.listDetal,
      pokDet: state.listPokDet,
      material: state.materialList
    }
  });
});

const handleClickOnComplectation = (): void => {
  state.isShowWaybillModal = true;
};

const openInNewTabHandle = () => {
  const route = router.resolve({
    name: 'cbed-edit',
    params: {
      copy: 'false',
      id: state.selectedCbEd.id
    }
  });
  openInNewTab(route.fullPath);
};
const unmountTechProcess = (tp: ModelTechProcess): void => {
  if (!tp?.id) return;

  state.selectedCbEd.techProcesses = tp;
  emits('unmount-change-techprocess', tp);
};

const createTechProcess = () => {
  state.isShowTechProcessModal = true;
};

const showTechProcess = () => {
  state.isShowTechProcessModal = true;
};

/** Возвращает исходные минуты трудоёмкости для форматирования после суммирования. */
const calculateProducitonTime = (operationTime: ProductionTimeType): number => {
  if (!operationTime) return 0;
  const productionTime = new OperationTime(operationTime);
  // Не округляем отдельные виды работ до расчёта общей длительности.

  return productionTime.count;
};

const openDrafts = async () => {
  state.loader = true;

  try {
    const result = await cbedStore.openDraftsCbed(state.selectedCbEd.id);
    if (result) {
      window.open(`http://localhost:8082/draft/${result}`);
    }
  } finally {
    // Любая ошибка открытия чертежа завершает состояние загрузки.
    state.loader = false;
  }
};

const closeModal = (): void => {
  emits('unmount-close');
};

const updateCbedForModal = async (): Promise<void> => {
  // Сохраняем текущую сущность для восстановления после ошибки обновления.
  const previousCbed = state.selectedCbEd;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  state.loader = true;
  try {
    // Выполняем основной запрос модального окна.
    const cbed = await cbedStore.getOneCbEdById({
      id: props.id,
      modelsInclude: [
        ModuleInclude.detal,
        ModuleInclude.product,
        ModuleInclude.document
      ],
      isExtension: false
    });
    if (isEmpty(cbed)) {
      state.isFetchError = true;
      return;
    }
    state.selectedCbEd = cbed;

    // Дополняем основную сущность технологическим процессом.
    const { techProcesses } = await cbedStore.getOneCbedTechProcess(props.id);
    if (techProcesses) state.selectedCbEd.techProcesses = techProcesses;

    if (state.selectedCbEd.materialList)
      state.materialList = state.selectedCbEd.materialList;
    if (state.selectedCbEd.listPokDet)
      state.listPokDet = state.selectedCbEd.listPokDet;
    if (state.selectedCbEd.listDetal)
      state.listDetal = state.selectedCbEd.listDetal;
    if (state.selectedCbEd.listCbed)
      state.listCbed = state.selectedCbEd.listCbed;
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.selectedCbEd = previousCbed;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Всегда завершаем состояние загрузки.
    state.loader = false;
  }
};

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const { startThisTour } = useTour('modal-cbed-tour', modalCbedTour);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__characteristic_har:last-child {
  border-bottom: 0;
}

.short-information__characteristic-scoped {
  display: flex;
  align-items: center;
  height: 40px;
}

.short-information__characteristic-title__blue {
  background: var(--table-surface-header);
  width: 100%;
  height: 100%;
  display: flex;
  font-weight: bold;
  align-items: center;
  justify-content: center;
}

.short-information__characteristic-title {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  height: 100%;
  text-align: center;
  border-left: 0.5px solid var(--border-table);
  border-bottom: 0.5px solid var(--border-table);
}

short-information__value {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--table-surface);
}

.short-information__characteristic-title:first-child {
  border-left: 0.5px solid transparent;
}

.short-information__characteristic-scoped > *:first-child {
  flex: 1 1 40%;
}

.short-information__characteristic-scoped > *:nth-child(2) {
  flex: 1 1 40%;
}

.short-information__characteristic-scoped > *:last-child {
  flex: 1 1 40%;
}

.short-information__characteristic-scoped:last-child > * {
  border-bottom: 0.5px solid transparent;
}

.center_block {
  gap: 15px;
}
</style>
