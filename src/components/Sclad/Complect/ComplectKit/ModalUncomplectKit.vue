<template>
  <ModalRight
    v-bind="filteredProps"
    data-tour-id="ModalUncomplectKit-Main"
    width="590px"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
    @unmount-support="startThisTour"
  >
    <template #title>Раскомплектовка</template>
    <template #default>
      <div data-testid="ModalUncomplectKit-RightContent">
        <div
          class="modal-uncomplect-kit__content"
          data-testid="ModalUncomplectKit-Hiddens"
        >
          <h3 :data-testid="`ModalUncomplectKit-AssemblyInfo`">
            Информация о сущности
          </h3>
          <div
            class="head-block"
            data-testid="ModalUncomplectKit-ContentWrapper"
          >
            <div
              data-testid="ModalUncomplectKit-AssemblyName"
              data-tour-id="ModalUncomplectKit-EntityName"
            >
              <span
                class="title"
                data-testid="ModalUncomplectKit-Cbed-Name-Label"
                >Наименование:
              </span>
              <span data-testid="ModalUncomplectKit-Cbed-Name">{{
                state.assembly?.cbed?.name
              }}</span>
              <YCopyIcon
                data-testid="ModalUncomplectKit-Cbed-Name-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.name"
              />
            </div>
            <div
              data-testid="ModalUncomplectKit-AssemblyDesignation"
              data-tour-id="ModalUncomplectKit-EntityDesignation"
            >
              <span
                class="title"
                data-testid="ModalUncomplectKit-Cbed-Designation-Label"
                >Обозначение:
              </span>
              <span data-testid="ModalUncomplectKit-Cbed-Designation">{{
                state.assembly?.cbed?.designation
              }}</span>
              <YCopyIcon
                data-testid="ModalUncomplectKit-Cbed-Designation-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.designation"
              />
            </div>
          </div>
          <h3 :data-testid="`ModalUncomplectKit-AssemblyTitle`">
            Наборы для раскомплектовки
          </h3>
          <div :data-testid="`ModalUncomplectKit-AssemblyBlock`">
            <YTable :data-testid="`${props.dataTestid}-AssemblyTable`">
              <template #colspan>
                <col style="width: clamp(150px, 290px, 100%)" />
                <col style="width: 80px" />
                <col style="width: 80px" />
                <col style="width: 80px" />
              </template>
              <template #head>
                <YTableRow
                  :data-testid="`ModalUncomplectKit-AssemblyTableHeader`"
                >
                  <YTableTh
                    data-tour-id="ModalUncomplectKit-Column-Nabora-1"
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderKitNumber`"
                  >
                    № набора
                  </YTableTh>
                  <YTableTh
                    data-tour-id="ModalUncomplectKit-Column-KolVoVNabore-2"
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderKitQuantity`"
                  >
                    Кол-во в наборе
                  </YTableTh>
                  <YTableTh
                    data-tour-id="ModalUncomplectKit-Column-PeredanoNaSborku-3"
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderKitTransferred`"
                  >
                    Передано на сборку
                  </YTableTh>
                  <YTableTh
                    data-tour-id="ModalUncomplectKit-Column-KRaskomplektovke-4"
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderUncomplect`"
                  >
                    К раскомплектовке
                  </YTableTh>
                </YTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="(item, inx) of state.assemblyKits"
                  :key="inx"
                  :data-testid="`ModalUncomplectKit-AssemblyTableRow${item.id}`"
                >
                  <YTableTd
                    class="cetner"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitOrder${item.id}`"
                  >
                    {{
                      item?.number_order ||
                      new Date(item?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitCollected${item.id}`"
                  >
                    {{ item.kolvo_collected }}
                  </YTableTd>
                  <!-- Кол-во в наборе -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitSubmitted${item.id}`"
                  >
                    {{ item.kolvo_submitted }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitInput${item.id}`"
                  >
                    <YInputNumber
                      v-model="item.uncomplectQuntity"
                      class="minor"
                      size="small"
                      style="width: 100%"
                      is-integer
                      :disabled="item.kolvo_collected < 1"
                      :max="item.kolvo_collected"
                      :min="0"
                    />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </div>
      </div>
    </template>
    <template #bottom>
      <div
        class="template-item-modal__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <div
          class="center_block"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter`"
        >
          <YButton
            class="template-item-modal__button"
            data-tour-id="ModalUncomplectKit-Button-Otmenit-1"
            type="outline"
            autofocus
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            v-permission-disabled="WAREHOUSE_COMPLETED_KITS_PERMISSIONS.archive"
            class="template-item-modal__button"
            data-tour-id="ModalUncomplectKit-Button-Raskomplektovat-2"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Save`"
            :disabled="
              state.loader ||
              state.assemblyKits.every(ass => !Number(ass.uncomplectQuntity))
            "
            @click="startToWokring()"
          >
            Раскомплектовать
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>

  <Loader v-if="state.loader" data-testid="ModalUncomplectKit-Loader" />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalUncomplectKitTour } from './modal-uncomplect-kit.tour';
/**
 * [TemplateDiscovery]:
 * /complect_kit/0 Скомплектованные наборы
 * [DiscoveryConditions]:
 * Кликнул на "отметку выбора" - "кнопка Раскомплектовать"
 */

import { computed, reactive, watch } from 'vue';
import useAssemble from '@/api/assemble';
import type {
  IModalUncomplectKitProps,
  IModalUncomplectKitEmits
} from '@/components/Sclad/Complect/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { WAREHOUSE_COMPLETED_KITS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const assembleApi = useAssemble();
const emit = defineEmits<IModalUncomplectKitEmits>();
const props = withDefaults(defineProps<IModalUncomplectKitProps>(), {});
const filteredProps = computed(() => {
  const copyProps = { ...props };
  delete copyProps.selectKit;
  return copyProps;
});
const state = reactive({
  loader: false,
  assembly: null,
  assemblyKits: []
});

const closeModal = (haveChange = false): void => {
  emit('unmount', haveChange);
};

/** Раскомплектовывает все наборы с указанным пользователем количеством. */
const startToWokring = async (): Promise<void> => {
  // Один loader покрывает всю пачку запросов и блокирует повторную отправку.
  state.loader = true;

  try {
    // Отправляем запросы только для строк с указанным количеством.
    const results = await Promise.all(
      state.assemblyKits
        .filter(assemblyKit => assemblyKit.uncomplectQuntity)
        .map(async (assemblyKit): Promise<boolean> => {
          const { uncomplectQuntity, id } = assemblyKit;

          const kit = await assembleApi.uncomplectAssembleKit(
            id,
            uncomplectQuntity
          );

          // Сохраняем локальное применение каждого успешного ответа из пачки.
          if (kit) emit('kit-changed', kit);

          return Boolean(kit);
        })
    );

    // Закрываем модальное окно только после успешной обработки всей пачки.
    closeModal(results.every(Boolean));
  } finally {
    // В том числе 403 и сетевые ошибки больше не оставляют вечный loader.
    state.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.loader = true;

      state.assembly = {
        ...props.selectKit,
        assembly_kits: props.selectKit.assembly_kits.map(kit => {
          kit.uncomplectQuntity = 0;
          return kit;
        })
      };
      state.assemblyKits = state.assembly.assembly_kits;
      state.loader = false;
    } else {
      closeModal();
    }
  }
);

const { startThisTour } = useTour(
  'modal-uncomplect-kit-tour',
  modalUncomplectKitTour
);
</script>

<style scoped>
h3 {
  font-size: 18px;
  margin: 20px 0 10px;
}
.head-block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--surface-input-secondary);
  display: grid;
  gap: 15px;

  & > div {
    display: flex;
  }

  & span:not(.title) {
    hyphens: auto;
    word-break: break-word;
    margin-right: 13px;
  }

  & .title {
    color: var(--text-brand);
    margin-right: 10px;
  }

  & .operations {
    display: flex;
    min-height: 28px;

    & .title {
      padding-top: 4px;
    }
  }
}
h3 {
  margin: 0;
}

.modal-uncomplect-kit__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.template-item-modal__bottom .center_block {
  gap: 20px;
}

.table-th {
  height: 66px;
}

.table-td {
  padding-block: 4px;
}
</style>
