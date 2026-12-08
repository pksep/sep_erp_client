<template>
  <ModalRight
    class="short-information__modal"
    display-close-btn
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalProduct-Main' : undefined"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :on-unmount-support="startThisTour"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-refresh="updateProductForModal"
  >
    <template #title> Краткая информация об изделии </template>

    <template #default>
      <div v-if="state.selectedProduct" class="short-information__content">
        <section
          class="short-information"
          :data-testid="`${props.dataTestid}-Section`"
        >
          <div class="short-information__informations">
            <div
              class="short-information__information"
              data-tour-id="ModalProduct-Name"
              :data-testid="`${props.dataTestid}-Information-Title`"
            >
              <span
                class="short-information__information-title"
                :data-testid="`${props.dataTestid}-Information-Name`"
                >Наименование:
              </span>
              <div
                class="short-information__information-text"
                :data-testid="`${props.dataTestid}-Information-Copy`"
              >
                <span
                  :data-testid="`${props.dataTestid}-Information-CopyTitle`"
                  >{{ state.selectedProduct.name }}</span
                >
                <YTooltip
                  hint="Копировать"
                  position="top-right"
                  size="small"
                  type="black"
                  :data-testid="`${props.dataTestid}-Name-CopyIconTooltip`"
                >
                  <YCopyIcon
                    :content="state.selectedProduct.name"
                    :data-testid="`${props.dataTestid}-Name-CopyIcon`"
                  />
                </YTooltip>
              </div>
            </div>
            <div
              class="short-information__information"
              data-tour-id="ModalProduct-Article"
              :data-testid="`${props.dataTestid}-Information-Articl`"
            >
              <span
                class="short-information__information-title"
                :data-testid="`${props.dataTestid}-Articl-Title`"
                >Артикул:
              </span>
              <div
                class="short-information__information-text"
                :data-testid="`${props.dataTestid}-ArticlInformationText-Title`"
              >
                <span :data-testid="`${props.dataTestid}-Articl-Title`">{{
                  state.selectedProduct.articl
                }}</span>
                <YTooltip
                  hint="Копировать"
                  position="top-right"
                  size="small"
                  type="black"
                  :data-testid="`${props.dataTestid}-Articl-CopyIconTooltip`"
                >
                  <YCopyIcon
                    :content="state.selectedProduct.articl"
                    :data-testid="`${props.dataTestid}-Articl-CopyIcon`"
                  />
                </YTooltip>
              </div>
            </div>

            <div
              class="short-information__information"
              data-tour-id="ModalProduct-Discontinued"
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
                  v-model="state.selectedProduct.discontinued"
                  color="red"
                  disabled
                />
              </div>
            </div>
          </div>
          <h4
            class="short-information__category-title short-information__media"
            :data-testid="`${props.dataTestid}-MediaSlider-Information`"
          >
            Медиа файлы
          </h4>

          <div class="short-information__media-content">
            <div
              class="short-information__btns"
              :data-testid="`${props.dataTestid}-FullInfoButton`"
            >
              <YButton
                v-if="state.selectedProduct"
                data-tour-id="ModalProduct-Button-PolnayaInformaciya-1"
                type="outline"
                :data-testid="`${props.dataTestid}-FullInfoButton-OpenInNewTableHandle`"
                @click="openInNewTabHandle"
              >
                Полная информация
              </YButton>

              <YButton
                v-if="state.selectedProduct?.techProcesses"
                data-tour-id="ModalProduct-Button-TehnologicheskiiProcess-2"
                type="outline"
                :data-testid="`${props.dataTestid}-TechProcessButton`"
                @click="showTechProcess"
              >
                Технологический процесс ({{ countOperation }})
              </YButton>

              <YButton
                v-else
                data-tour-id="ModalProduct-Button-TehnologicheskiiProcess-3"
                type="outline"
                :data-testid="`${props.dataTestid}-AddTechProcessButton`"
                @click="createTechProcess"
              >
                Технологический процесс
              </YButton>

              <YButton
                class="short-information__btns-icon"
                data-tour-id="ModalProduct-Button-Deistvie4-4"
                type="outline"
                disabled
                :data-testid="`${props.dataTestid}-ExternalLinkButton`"
              >
                <YIcon name="external-link" />
              </YButton>
            </div>

            <MediaSlider
              ref="mediaSliderRef"
              class="short-information__slider"
              data-tour-id="ModalProduct-MediaSlider"
              :data="state.selectedProduct.documents || []"
              :data-testid="`${props.dataTestid}-MediaSlider`"
            />
          </div>

          <TableDocument
            class="short-information__document"
            data-tour-id="ModalProduct-Documents"
            permission-resource="files.attachments.product"
            :change-slide="changeSlide"
            :data-testid="`${props.dataTestid}-TableDocument`"
            :documents="state.selectedProduct.documents"
          />

          <Specification
            :key="state.selectedProduct.id"
            class="short-information__specification"
            data-tour-id="ModalProduct-Specification"
            title="Спецификация"
            disabled
            :data-testid="`${props.dataTestid}-Specification`"
            :is-short-information="true"
            :izd="state.selectedProduct"
            :table-specification="state.tableSpecification"
            :type="ActionEntityTypes.product"
          />

          <div
            class="short-information__category"
            :data-testid="`${props.dataTestid}-Category`"
          >
            <h4
              class="short-information__category-title"
              data-tour-id="ModalProduct-Characteristics"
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
                  data-tour-id="ModalProduct-CharacteristicName"
                  :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
                >
                </span>
                <span
                  class="short-information__characteristic-title short-information__characteristic-title__blue"
                  data-tour-id="ModalProduct-CharacteristicUnit"
                  :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
                >
                  ЕИ
                </span>
                <span
                  class="short-information__characteristic-title short-information__characteristic-title__blue"
                  data-tour-id="ModalProduct-CharacteristicValue"
                  :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                  >Значение
                </span>
              </div>
              <div
                v-for="har in state.selectedProduct.characteristic"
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
                data-tour-id="ModalProduct-MetalworkingTime"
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
                        state.selectedProduct.production_time_metalloworking
                      )
                    )
                  }}
                </span>
              </div>
              <div
                class="short-information__characteristic-scoped short-information__characteristic_har"
                data-tour-id="ModalProduct-AssemblyTime"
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
                        state.selectedProduct.production_time_assemble
                      )
                    )
                  }}
                </span>
              </div>
              <div
                class="short-information__characteristic-scoped short-information__characteristic_har"
                data-tour-id="ModalProduct-TotalLaborTime"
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
                        state.selectedProduct.production_time_metalloworking
                      ) +
                        calculateProducitonTime(
                          state.selectedProduct.production_time_assemble
                        )
                    )
                  }}
                </span>
              </div>
            </div>
          </div>
          <div
            v-if="state.selectedProduct.parametrs"
            class="short-information__category"
            data-tour-id="ModalProduct-Parameters"
            :data-testid="`${props.dataTestid}-Category-Parameters`"
          >
            <h4
              class="short-information__category-title"
              :data-testid="`${props.dataTestid}-CategoryParameters-Title`"
            >
              Параметры
            </h4>
            <div
              class="short-information__characteristic-border"
              :data-testid="`${props.dataTestid}-CategoryParameters-Title`"
            >
              <div
                v-for="par in state.selectedProduct.parametrs"
                :key="par"
                class="short-information__characteristic"
                :data-testid="`${props.dataTestid}-CategoryParameters-Table`"
              >
                <span
                  class="short-information__characteristic-title"
                  :data-testid="`${props.dataTestid}-CategoryTable-Title`"
                >
                  {{ par?.name }}
                </span>

                <span
                  class="short-information__characteristic-items short-information__value"
                  :data-testid="`${props.dataTestid}-CategoryTable-Items`"
                >
                  {{ par?.znach }}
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
              :data-testid="`${props.dataTestid}-Description-Title`"
            >
              Описание / Примечание
            </h4>
            <YTextarea
              v-model="state.selectedProduct.description"
              class="short-information__textarea"
              data-tour-id="ModalProduct-Field-Otsutstvuet-1"
              maxlength="250"
              placeholder="Отсутствует"
              title="Описание"
              readonly
              :data-testid="`${props.dataTestid}-DescriptionTextarea`"
            />
          </div>

          <div class="center_block">
            <YButton
              class="short-information__btn-last w-full"
              data-tour-id="ModalProduct-Button-Sebestoimost-5"
              size="small"
              type="outline"
              disabled
              :data-testid="`${props.dataTestid}-CostButton`"
              >Себестоимость</YButton
            >

            <YButton
              class="short-information__btn-last w-full"
              data-tour-id="ModalProduct-Button-IstoriyaIzmenenii-6"
              size="small"
              type="outline"
              :data-testid="`${props.dataTestid}-HistoryButton`"
              @click="state.historyShow = true"
              >История изменений</YButton
            >

            <YButton
              class="short-information__btn-last w-full"
              data-tour-id="ModalProduct-Button-Komplektaciya-7"
              size="small"
              type="outline"
              :data-testid="`${props.dataTestid}-HistoryButton`"
              @click="handleClickOnComplectation"
            >
              Комплектация
            </YButton>
          </div>
        </section>
      </div>

      <ModalTechProcess
        :data-testid="`ModalProduct-ModalTechProcess${state.selectedProduct?.id}`"
        :documents="state.selectedProduct?.documents"
        :entity-id="state.selectedProduct?.id"
        :entity-type="IzdType.product"
        :open="state.isShowTechProcessModal"
        :tech-process-id="state.selectedProduct?.techProcesses?.id"
        @unmount-close="unmountCloseModal"
        @unmount-save="unmountTechProcess"
      />
      <ModalHistoryAction
        v-if="!!state.selectedProduct"
        :data-testid="`${props.dataTestid}-ModalHistoryAction`"
        :entity-id="state.selectedProduct.id"
        :name="state.historyActionName"
        :open="state.historyShow"
        :type="ActionEntityTypes.product"
        @close="state.historyShow = false"
      />

      <ModalAddWaybill
        type-open="change"
        :open="state.isShowWaybillModal"
        :product-id="props.id"
        @close="unmountCloseModal"
      />
    </template>

    <template #bottom>
      <div class="short-information__buttons">
        <YButton
          class="short-information__button"
          data-tour-id="ModalProduct-Button-Zakryt-8"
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
import { modalProductTour } from './modal-product.tour';
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на ячейку с товаром в колонке сборок с типом Изд.
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import Specification from '@/components/Specification/Specification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { reactive, ref, watchEffect, watch, computed } from 'vue';
import { useProductStore } from '@/stores/product';
import {
  ActionEntityTypes,
  IzdType,
  ModelTechProcess,
  ModuleInclude,
  openInNewTab,
  OperationTime,
  ProductionTimeType
} from '@pksep/zod-shared';

import {
  IModalProductEmit,
  IModalProductProps
} from '@/components/BaseProduct/interfaces/interfaces';
import { useRouter } from 'vue-router';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const productStore = useProductStore();
const router = useRouter();

const emits = defineEmits<IModalProductEmit>();
const props = withDefaults(defineProps<IModalProductProps>(), {
  dataTestid: 'ModalProduct'
});

const state = reactive({
  inputs: '',
  loader: false,
  isFetchError: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedProduct: null,
  nodeModalActive: false,
  keyNodeModal: random(1, 999),
  isShowWaybillModal: false,

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],
  tableSpecification: [],

  isShowTechProcessModal: false,
  techProcessID: null,
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Продукт'
    }
  ])
});

const countOperation = computed(() => {
  return state.selectedProduct?.techProcesses?.operations?.length || 0;
});

const mediaSliderRef = ref(null);
let productLoadSequence = 0;

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowWaybillModal = false;
  state.isShowTechProcessModal = false;
};

const unmountTechProcess = (tp: ModelTechProcess): Promise<void> => {
  if (!tp?.id) return;

  emits('unmount-change-techprocess', tp);
  state.selectedProduct.techProcesses = tp;
};

const handleClickOnComplectation = (): void => {
  state.isShowWaybillModal = true;
};

const openInNewTabHandle = () => {
  const route = router.resolve({
    name: 'product-edit',
    params: {
      copy: 'false',
      id: state.selectedProduct.id
    }
  });
  openInNewTab(route.fullPath);
};

/** Возвращает исходные минуты трудоёмкости для форматирования после суммирования. */
const calculateProducitonTime = (operationTime: ProductionTimeType): number => {
  if (!operationTime) return 0;

  const productionTime = new OperationTime(operationTime);

  // Не округляем отдельные виды работ до расчёта общей длительности.

  return productionTime.count;
};

const createTechProcess = () => {
  state.isShowTechProcessModal = true;
};

const showTechProcess = () => {
  state.isShowTechProcessModal = true;
};

const closeModal = (): void => {
  emits('unmount-close');
};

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

/** Загружает карточку и техпроцесс только для открытого изделия. */
const updateProductForModal = async (): Promise<void> => {
  // Фиксируем id на весь цикл загрузки, чтобы закрытие окна не подменило его на null.
  const productId = props.id;
  if (!productId || !props.open) return;

  // Поздний ответ предыдущего открытия не должен менять текущую карточку.
  const loadSequence = ++productLoadSequence;
  // При ошибке обновления сохраняем данные только того же изделия.
  const previousProduct =
    state.selectedProduct?.id === productId ? state.selectedProduct : null;
  state.selectedProduct = previousProduct;

  if (!previousProduct) {
    // Новое изделие не наследует спецификацию ранее открытой карточки.
    state.materialList = [];
    state.listPokDet = [];
    state.listDetal = [];
    state.listCbed = [];
  }

  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  state.loader = true;

  try {
    // Выполняем основной запрос модального окна.
    const product = await productStore.getAllProductById({
      id: productId,
      modelsInclude: [ModuleInclude.document]
    });
    // После закрытия или смены изделия больше не загружаем связанные данные.
    if (loadSequence !== productLoadSequence) return;

    if (!product) {
      state.isFetchError = true;
      return;
    }

    state.selectedProduct = product;

    // Дополняем основную сущность технологическим процессом.
    const productWithTechProcess =
      await productStore.getOneProductTechProcess(productId);
    if (loadSequence !== productLoadSequence) return;

    // Пустой ответ дополнительного запроса не удаляет загруженное изделие.
    const techProcesses = productWithTechProcess?.techProcesses;

    if (techProcesses) {
      state.selectedProduct.techProcesses = techProcesses;
    }

    if (state.selectedProduct.materialList)
      state.materialList = state.selectedProduct.materialList;
    if (state.selectedProduct.listPokDet)
      state.listPokDet = state.selectedProduct.listPokDet;
    if (state.selectedProduct.listDetal)
      state.listDetal = state.selectedProduct.listDetal;
    if (state.selectedProduct.listCbed)
      state.listCbed = state.selectedProduct.listCbed;
  } catch (error) {
    // Ошибка старого запроса не относится к новой открытой карточке.
    if (loadSequence !== productLoadSequence) return;

    // Восстанавливаем последние успешно загруженные данные.
    state.selectedProduct = previousProduct;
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
    // Завершаем только собственную загрузку, не затрагивая следующий запрос.
    if (loadSequence === productLoadSequence) state.loader = false;
  }
};

watch(
  () => [props.open, props.id],
  async () => {
    if (props.open) {
      if (!props.id) {
        closeModal();
        return;
      }

      await updateProductForModal();
    } else {
      // Закрытие отменяет влияние незавершённых запросов на следующее открытие.
      productLoadSequence++;
      state.isFetchError = false;
      state.loader = false;
    }
  },
  { immediate: true }
);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const { startThisTour } = useTour('modal-product-tour', modalProductTour);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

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
  transition: all 0.2s ease;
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
  hyphens: auto;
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

.short-information__specification {
  background-color: var(--surface-main-modal);
}

.short-information__value {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--table-surface);
}

.short-information__content:has(.short-information__loader) {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

:deep(.modal-right__main) {
  height: 100%;
}
</style>
