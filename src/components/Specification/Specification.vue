<template>
  <div class="specification" :data-testid="props.dataTestid">
    <h3 class="specification__heading" data-testid="Specification-Heading">
      {{ props.title }}
    </h3>
    <div class="specification__btns" data-testid="Specification-Buttons">
      <YButton
        v-if="props.type !== ActionEntityTypes.detal"
        class="specification__btns-full"
        data-testid="Specification-Buttons-openSpecification"
        data-tour-id="Specification-Button-PolnayaSpecifikaciya-1"
        size="small"
        type="outline"
        :disabled="props.isDemonstration"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <YButton
        v-if="!props.isShortInformation"
        class="specification__btns-adding"
        data-testid="Specification-Buttons-addingSpecification"
        data-tour-id="Specification-Button-Dobavit-2"
        size="small"
        @click="handleClickAddButton"
      >
        <YIcon height="16" name="plus16" width="16" />
        Добавить
      </YButton>
    </div>
    <TableSpecification
      ref="refTableSpecification"
      continuous-numbering
      :data-testid="`${removeLastPart(props.dataTestid)}-TableSpecification-${toPascalCase(props.type)}`"
      :disabled
      :table-specification="state.tableSpecification"
      :type="props.type"
      @unmount-draggable="unmountDraggable"
    />
    <BaseModal
      class="specification-dialog"
      data-testid="Specification-DialogSpecification"
      position="center"
      :open="state.specificationDialog"
      @close="state.specificationDialog = false"
    >
      <div
        class="specification-dialog__wrapper"
        data-testid="Specification-Dialog-Wrapper"
      >
        <template
          v-for="(element, inx) in state.specificationDialogElements"
          :key="inx"
        >
          <YCard
            class="specification-dialog__card"
            :data-testid="`Specification-Dialog-Card${element.icon}${inx}`"
            @click="element.clickFn"
          >
            <YIcon
              color="var(--text-brand)"
              :class="[
                'specification-dialog__icon',
                {
                  'specification-dialog__icon-standart':
                    element.text === 'Cтандартную или покупную деталь'
                }
              ]"
              :data-testid="`Specification-Dialog-Card${element.icon}${inx}`"
              :name="element.icon"
            />
            <span
              :data-testid="`Specification-Dialog-Text${element.icon}${inx}`"
              >{{ element.text }}</span
            >
          </YCard>
        </template>
      </div>
    </BaseModal>
    <ModalBaseCbed
      v-if="state.show.createCbed"
      :data-testid="`Specification-ModalBaseCbed`"
      :get-list-cbed="true"
      :list-cbed="state.listCbed"
      :parent-cbeds="props.izd.parentCbeds"
      :relative-cbed-id="
        props.type === ActionEntityTypes.cbed ? Number(route.params?.id) : null
      "
      :selected-row-offset="0"
      @respons-cbed="responsCbed"
      @unmount="closeCbedModal"
    />
    <ModalBaseDetal
      v-if="state.show.createDetal"
      :data-testid="`Specification-ModalBaseDetal`"
      :get-list-detal="true"
      :list-detal="state.listDetal"
      :selected-row-offset="sectionRowOffsets[1] ?? 0"
      @unmount="closeDetalModal"
      @unmount-response-detal="responsDetal"
    />
    <ModalBaseMaterial
      v-if="state.show.createMaterial"
      light
      :data-testid="`Specification-ModalBaseMaterial`"
      :get-one-material="false"
      :instan-material="state.instanMaterial"
      :list-material="state.listMaterial"
      :selected-row-offset="
        sectionRowOffsets[
          state.instanMaterial === 2 ? 2 : materialGroupIndex
        ] ?? 0
      "
      :title="state.modalLabel"
      @respons-material="unmountMaterial"
      @unmount="closeMaterialModal"
    />
    <ModalComplect
      v-if="state.showComplectModal && props.izd"
      :id="props.izd.id"
      :data-testid="`Specification-ModalCbed`"
      :type="props.type"
      @unmount="state.showComplectModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { isEqual, random } from 'lodash';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal.vue';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed.vue';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial.vue';

import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { toPascalCase } from '@/utils';
import { ISpecificationEmit } from './interfaces/interfaces';
import { specificationItemsType } from '@/extensions/interface/interface';
import { useRoute } from 'vue-router';
import useSpecification from '@/api/specification';
import { getSpecificationRowOffsets } from '@/extensions/items/table-specification-items';
import BaseModal from '@/UI/Modal/BaseModal.vue';

const route = useRoute();
const { fetchGetAttributesFromIds } = useSpecification();

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => [],
  isShortInformation: false,
  title: 'Спецификация',
  dataTestid: 'Specification',
  disabled: false
});

const emits = defineEmits<ISpecificationEmit>();

const refTableSpecification = ref(null);

const state = reactive({
  specificationDialog: false,
  showComplectModal: false,
  tableSpecification: [],
  listDetal: [],
  listCbed: [],
  listPokDet: [],
  listMaterial: [],
  instanMaterial: 0,
  parametrs: {
    createMaterialKey: random(1, 999),
    createDetalKey: random(1, 999),
    createCbedKey: random(1, 999)
  },
  show: {
    createDetal: false,
    createCbed: false,
    createMaterial: false
  },
  modalSession: {
    cbed: {
      isSaved: false,
      snapshot: []
    },
    detal: {
      isSaved: false,
      snapshot: []
    },
    material: {
      isSaved: false,
      snapshot: []
    }
  },
  modalLabel: 'Добавление материала',
  specificationDialogElements: [
    {
      text: 'Сборочную единицу',
      icon: 'baseOfAssemblyUnits',
      modal: refTableSpecification.value?.cbed(),
      clickFn: () => createCbed()
    },
    {
      text: 'Деталь',
      icon: 'baseDetail',
      modal: refTableSpecification.value?.detal(),
      clickFn: () => createDetal()
    },
    {
      text: 'Cтандартную или покупную деталь',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: () => createMaterial(2)
    },
    {
      text: 'Расходный материал',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: () => createMaterial(3)
    }
  ]
});

/** Использует ту же нумерацию разделов, что и основная таблица. */
const sectionRowOffsets = computed((): number[] =>
  getSpecificationRowOffsets(state.tableSpecification ?? [])
);

/** В спецификации детали расходные материалы образуют единственный раздел. */
const materialGroupIndex = computed((): number =>
  props.type === ActionEntityTypes.detal ? 0 : 3
);

/**
 * Создает независимую копию списка для отката состояния модального окна.
 */
const cloneList = <T,>(list: T[] = []): T[] => {
  // Разрываем ссылки на реактивные объекты, чтобы изменения в модалке не меняли снимок.
  return JSON.parse(JSON.stringify(list));
};

/**
 * Открывает модальное окно выбора сборочных единиц и сохраняет исходный список.
 */
const createCbed = (): void => {
  // Запоминаем последнее подтвержденное состояние перед новой сессией выбора.
  state.listCbed = cloneList(state.tableSpecification?.[0]?.entities);
  state.modalSession.cbed.snapshot = cloneList(state.listCbed);
  state.modalSession.cbed.isSaved = false;

  // Открываем окно выбора сборочных единиц.
  state.show.createCbed = true;
  state.parametrs.createCbedKey = random(1, 999);
  state.specificationDialog = false;
};

/**
 * Открывает модальное окно выбора деталей и сохраняет исходный список.
 */
const createDetal = (): void => {
  // Запоминаем последнее подтвержденное состояние перед новой сессией выбора.
  state.listDetal = cloneList(state.tableSpecification?.[1]?.entities);
  state.modalSession.detal.snapshot = cloneList(state.listDetal);
  state.modalSession.detal.isSaved = false;

  // Открываем окно выбора деталей.
  state.show.createDetal = true;
  state.parametrs.createDetalKey = random(1, 999);
  state.specificationDialog = false;
};

/**
 * Открывает модальное окно выбора материала нужного типа и сохраняет исходный список.
 */
const createMaterial = (id: number): void => {
  // Берём текущий порядок обоих разделов материалов из основной таблицы.
  state.listMaterial = [
    {
      entries: cloneList(
        state.tableSpecification?.[materialGroupIndex.value]?.entities
      ),
      instan: 3
    }
  ];
  if (props.type !== ActionEntityTypes.detal) {
    state.listMaterial.unshift({
      entries: cloneList(state.tableSpecification?.[2]?.entities),
      instan: 2
    });
  }

  // Запоминаем последнее подтвержденное состояние перед новой сессией выбора.
  state.modalSession.material.snapshot = cloneList(state.listMaterial);
  state.modalSession.material.isSaved = false;

  // Настраиваем заголовок по типу добавляемого материала.
  if (id === 3) {
    state.modalLabel = 'Расходные материалы';
  } else {
    state.modalLabel = 'Добавление материала';
  }

  // Сохраняем тип материала для корректного ответа наружу.
  state.instanMaterial = id;
  state.parametrs.createMaterialKey = random(1, 999);
  state.show.createMaterial = true;
  state.specificationDialog = false;
};

/**
 * Сохраняет подтвержденный список сборочных единиц.
 */
const responsCbed = (res): void => {
  // Помечаем сессию как сохраненную, чтобы закрытие модалки не выполняло откат.
  state.modalSession.cbed.isSaved = true;

  // Обновляем локальный список только после финального сохранения.
  state.listCbed = res;

  // Передаем подтвержденный список выше по дереву компонентов.
  emits('unmountResponseList', {
    type: ActionEntityTypes.cbed,
    data: res
  });
};

/**
 * Сохраняет подтвержденный список деталей.
 */
const responsDetal = (detal): void => {
  // Помечаем сессию как сохраненную, чтобы закрытие модалки не выполняло откат.
  state.modalSession.detal.isSaved = true;

  // Обновляем локальный список только после финального сохранения.
  state.listDetal = detal;

  // Передаем подтвержденный список выше по дереву компонентов.
  emits('unmountResponseList', {
    type: ActionEntityTypes.detal,
    data: detal
  });
};

/**
 * Сохраняет подтвержденный список материалов.
 */
const unmountMaterial = (mat): void => {
  // Помечаем сессию как сохраненную, чтобы закрытие модалки не выполняло откат.
  state.modalSession.material.isSaved = true;

  // Добавляем тип материала к элементам, чтобы следующая сессия корректно восстановила списки.
  state.listMaterial = mat.map(itm => ({
    ...itm,
    instan: state.instanMaterial
  }));

  // Передаем подтвержденный список выше по дереву компонентов.
  emits('unmountResponseList', {
    type: state.instanMaterial === 2 ? 'pokDetal' : ActionEntityTypes.material,
    data: mat
  });
};

/**
 * Возвращает элементы материала указанного типа из сохраненного снимка.
 */
const getMaterialSnapshotByInstan = (instan: number): unknown[] => {
  // Собираем плоский список, потому что список может храниться как группами, так и элементами.
  return state.modalSession.material.snapshot.reduce((result, item) => {
    // Старый формат хранит элементы внутри entries с типом instan на группе.
    if ('entries' in item && item.instan === instan) {
      // Пустая группа не должна попадать в список восстановленных материалов.
      if (!item.entries) return result;

      // Возвращаем только вложенные материалы без служебной обертки группы.
      return result.concat(item.entries);
    }

    // Новый формат хранит тип прямо на элементе.
    if (item.instan === instan || item.instance_type === instan) {
      return result.concat(item);
    }

    // Элементы других типов не участвуют в откате текущего окна.
    return result;
  }, []);
};

/**
 * Закрывает окно сборочных единиц и откатывает список, если пользователь не сохранил выбор.
 */
const closeCbedModal = (): void => {
  // При отмене возвращаем локальный список к состоянию на момент открытия.
  if (!state.modalSession.cbed.isSaved) {
    const shouldRestoreParent = !isEqual(
      state.listCbed,
      state.modalSession.cbed.snapshot
    );

    // Восстанавливаем список, который был сохранен до открытия модалки.
    state.listCbed = cloneList(state.modalSession.cbed.snapshot);

    // Если промежуточные изменения уже ушли выше, возвращаем родителю сохраненное состояние.
    if (shouldRestoreParent) {
      emits('unmountResponseList', {
        type: ActionEntityTypes.cbed,
        data: state.listCbed
      });
    }
  }

  // Убираем модалку из DOM.
  state.show.createCbed = false;
};

/**
 * Закрывает окно деталей и откатывает список, если пользователь не сохранил выбор.
 */
const closeDetalModal = (): void => {
  // При отмене возвращаем локальный список к состоянию на момент открытия.
  if (!state.modalSession.detal.isSaved) {
    const shouldRestoreParent = !isEqual(
      state.listDetal,
      state.modalSession.detal.snapshot
    );

    // Восстанавливаем список, который был сохранен до открытия модалки.
    state.listDetal = cloneList(state.modalSession.detal.snapshot);

    // Если промежуточные изменения уже ушли выше, возвращаем родителю сохраненное состояние.
    if (shouldRestoreParent) {
      emits('unmountResponseList', {
        type: ActionEntityTypes.detal,
        data: state.listDetal
      });
    }
  }

  // Убираем модалку из DOM.
  state.show.createDetal = false;
};

/**
 * Закрывает окно материалов и откатывает список, если пользователь не сохранил выбор.
 */
const closeMaterialModal = (): void => {
  // При отмене возвращаем локальный список к состоянию на момент открытия.
  if (!state.modalSession.material.isSaved) {
    const shouldRestoreParent = !isEqual(
      state.listMaterial,
      state.modalSession.material.snapshot
    );
    const snapshot = cloneList(state.modalSession.material.snapshot);
    const restoredList = getMaterialSnapshotByInstan(state.instanMaterial);

    // Восстанавливаем полный локальный список для следующих открытий модалки.
    state.listMaterial = snapshot;

    // Если промежуточные изменения уже ушли выше, возвращаем родителю сохраненное состояние.
    if (shouldRestoreParent) {
      emits('unmountResponseList', {
        type:
          state.instanMaterial === 2 ? 'pokDetal' : ActionEntityTypes.material,
        data: restoredList
      });
    }
  }

  // Убираем модалку из DOM.
  state.show.createMaterial = false;
};

/**
 * Передает наружу новый порядок элементов после drag-and-drop.
 */
const unmountDraggable = (data: specificationItemsType[]): void => {
  // Drag-and-drop уже является подтвержденным действием в таблице.
  emits('unmount-draggable-list', data);
};

/**
 * Удаляет последний сегмент data-testid для формирования вложенного идентификатора.
 */
const removeLastPart = (str: string): string =>
  str.split('-').slice(0, -1).join('-');

/**
 * Открывает окно полной спецификации.
 */
const openModalComplect = (): void => {
  // Отдельная модалка не влияет на текущие списки выбора.
  state.showComplectModal = true;
};

const handleClickAddButton = (): void => {
  if (props.type === ActionEntityTypes.detal) {
    createMaterial(3);
  } else {
    state.specificationDialog = true;
  }
};

watch(
  () => props.tableSpecification,
  async () => {
    await initFetch();
  },
  { deep: true }
);

const initFetch = async () => {
  state.tableSpecification = props.tableSpecification;

  if (props.type === ActionEntityTypes.detal) return;
  if (props.tableSpecification?.length) {
    const attributes = await fetchGetAttributesFromIds({
      cbedIds:
        state.tableSpecification[0]?.entities?.map(cbed => cbed.id) || [],
      detalIds:
        state.tableSpecification[1]?.entities?.map(detal => detal.id) || [],
      materialIds: state.tableSpecification[2]?.entities
        .concat(state.tableSpecification[3]?.entities)
        .map(material => material.id),
      attributes: [
        'id',
        'discontinued',
        'name',
        'attention',
        'description',
        'designation'
      ]
    });

    state.tableSpecification = props.tableSpecification.map(
      tableSpecificationItem => {
        let attributesEntities = [];
        switch (tableSpecificationItem.type) {
          case ActionEntityTypes.cbed:
            attributesEntities = attributes.cbeds;
            break;
          case ActionEntityTypes.detal:
            attributesEntities = attributes.detals;
            break;
          case ActionEntityTypes.material:
            attributesEntities = attributes.materials;
            break;
        }
        return {
          ...tableSpecificationItem,
          entities: tableSpecificationItem.entities.map(entity => {
            let foundEntity = {};
            if (attributesEntities) {
              foundEntity = attributesEntities.find(
                attributesEntity => attributesEntity.id === entity.id
              );
            }
            return { ...entity, ...foundEntity };
          })
        };
      }
    );
  }
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
.specification {
  display: grid;
  place-content: start;
  border-radius: 5px;
  background: var(--specification-background, var(--surface-overlay));
  justify-content: var(--justify, start);
  padding: var(--specification-padding, 15px);
  gap: 15px;
  transition: all 0.2s ease;
}

.specification__heading {
  font-size: 18px;
  margin: var(--margin, 15px 0 0);
}

.specification__btns {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: auto min-content;

  .button-yui-kit {
    text-align: center;
    justify-content: center;
  }

  gap: 10px;
}

.specification__btns-adding {
  width: max-content;
}

.specification-dialog__wrapper {
  padding: 60px 40px;
  background-color: var(--surface-main-modal);
  display: grid;
  grid-template-areas:
    '. .'
    '. .';
  gap: 20px;
}

.specification-dialog__card {
  width: 162px;
  height: 140px;
  margin-right: 20px;
  gap: 5px !important;

  & > span {
    width: min-content;
  }
}

.specification-dialog__icon {
  width: 40px;
  height: 40px;
}
</style>
