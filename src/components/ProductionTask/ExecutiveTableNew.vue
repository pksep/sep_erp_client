<template>
  <YTable class="executive-table">
    <template #colspan>
      <col class="executive-table__col executive-table__col_draggable" />
      <col class="executive-table__col executive-table__col_number" />
      <col class="executive-table__col executive-table__col_numbe-pt" />
      <col class="executive-table__col executive-table__col_execute-date" />
      <col class="executive-table__col executive-table__col_description" />
      <col class="executive-table__col executive-table__col_create-mark" />
      <col class="executive-table__col executive-table__col_type" />
      <col class="executive-table__col executive-table__col_image" />
      <col class="executive-table__col executive-table__col_designation" />
      <col class="executive-table__col executive-table__col_name" />
      <col
        class="executive-table__col executive-table__col_time-work-deficit"
      />
      <col class="executive-table__col executive-table__col_start-time" />
      <col
        class="executive-table__col executive-table__col_calculated-time-execute"
      />
      <col class="executive-table__col executive-table__col_quantity-by-pt" />
      <col class="executive-table__col executive-table__col_remaining" />
      <col class="executive-table__col executive-table__col_time-produce" />
      <col class="executive-table__col executive-table__col_operation" />
      <col
        class="executive-table__col executive-table__col_previous-operation"
      />
      <col
        class="executive-table__col executive-table__col_current-operation"
      />
      <col class="executive-table__col executive-table__col_next-operation" />
      <col class="executive-table__col executive-table__col_by-abstract" />
      <col class="executive-table__col executive-table__col_date-finished" />
      <col class="executive-table__col executive-table__col_time" />
      <col class="executive-table__col executive-table__col_count-finished" />
    </template>

    <template #head>
      <YHeadTableRow class="executive-table__head-row">
        <YTableTh class="executive-table__th" rowspan="2" />

        <YTableTh class="executive-table__th" rowspan="2"> № </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> № ПЗ </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Дата выполнения
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> Описание </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Создать отметку
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> Тип </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Изображение
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Обозначение
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Наименование
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Время изг. дефицитных Д и СБ
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Начало работ
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Расчётное время выполнения ч/мин
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Кол-во заказанное по ПЗ
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Осталось сделать
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Время на изготовление ч/мин
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> Операции </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Предыдущая операция
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Текущая операция
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Следующая операция
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Оборудование
        </YTableTh>

        <YTableTh class="executive-table__th" colspan="3" rowspan="1">
          Отметки о выполнении
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow class="executive-table__head-row">
        <YTableTh class="executive-table__th"> Дата исполнения </YTableTh>

        <YTableTh class="executive-table__th"> Время ч/мин </YTableTh>

        <YTableTh class="executive-table__th"> Кол-во, собрано </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body-group>
      <draggableComponent
        class="executive-table__body"
        group="tasks"
        handle=".executive-table__td_drag"
        item-key="id"
        tag="tbody"
        :list="state.positons"
      >
        <template #item="{ element: position, index: pIdx }">
          <YTableRow class="executive-table__row">
            <!-- Перетаскивание -->
            <YTableTd class="executive-table__td executive-table__td_drag">
              <div class="executive-table__wrapper">
                <YIcon color="var(--grey4)" name="move" />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd class="executive-table__td center">
              {{ pIdx + 1 }}
            </YTableTd>

            <!-- № ПЗ -->
            <YTableTd class="executive-table__td center">
              {{ position.id }}
            </YTableTd>

            <!-- Дата выполнения -->
            <YTableTd class="executive-table__td center">
              {{ position.dateExecution }}
            </YTableTd>

            <!-- Описание -->
            <YTableTd class="executive-table__td">
              {{ position.description }}
            </YTableTd>

            <!-- Создать отметку -->
            <YTableTd class="executive-table__td">
              <div class="executive-table__wrapper"></div>
            </YTableTd>

            <!-- Тип -->
            <YTableTd class="executive-table__td">
              <div class="executive-table__wrapper">
                <YBadges
                  class="executive-table__badges"
                  type="contrast-blue"
                  disabled
                  :text="position.typeLabel"
                />
              </div>
            </YTableTd>

            <!-- Изображение -->
            <YTableTd class="executive-table__td">
              <TableImage
                class="executive-table__image"
                :ava-alt="position.imageName"
                :ava-path="position.imageUrl"
              />
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd class="executive-table__td">
              {{ position.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              class="executive-table__td link"
              @click="handleClickOnName(position)"
            >
              {{ position.nameEntity }}
            </YTableTd>

            <!-- Время изг. дефицитных Д и СБ -->
            <YTableTd class="executive-table__td center">
              {{ position.timeToPrepareDeficit }}
            </YTableTd>

            <!-- Начало работ -->
            <YTableTd class="executive-table__td center">
              {{ position.startTime }}
            </YTableTd>

            <!-- Расчётное время выполнения ч/мин -->
            <YTableTd class="executive-table__td center">
              {{ position.calculatedTimeToPrepare }}
            </YTableTd>

            <!-- Кол-во заказанное по ПЗ -->
            <YTableTd class="executive-table__td center">
              {{ position.quantityByPt }}
            </YTableTd>

            <!-- Осталось сделать -->
            <YTableTd class="executive-table__td center">
              {{ position.remaining }}
            </YTableTd>

            <!-- Время на изготовление ч/мин -->
            <YTableTd class="executive-table__td center">
              {{ position.timeToPrepare }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd class="executive-table__td center link">
              {{ position.operations }}
            </YTableTd>

            <!-- Предыдущая операция -->
            <TableTdOperation
              class="executive-table__td"
              :count="position?.prevOperation?.total"
              :finished-count="position?.prevOperation?.complited"
            >
              1
            </TableTdOperation>

            <!-- Текущая операция -->
            <TableTdOperation
              class="executive-table__td"
              :count="position?.currentOperation?.total"
              :finished-count="position?.currentOperation?.complited"
            >
              1
            </TableTdOperation>

            <!-- Следующая операция -->
            <TableTdOperation
              class="executive-table__td"
              :count="position?.nextOperation?.total"
              :finished-count="position?.nextOperation?.complited"
            >
              1
            </TableTdOperation>

            <!-- Сущность (Оборудование / пользователь) -->
            <YTableTd class="executive-table__td">
              <div class="executive-table__executer link">
                {{ position?.executerEntity?.label }}
              </div>
            </YTableTd>

            <!-- Дата исполнения -->
            <YTableTd class="executive-table__td center">1</YTableTd>

            <!-- Вреия ч/мин -->
            <YTableTd class="executive-table__td center">1</YTableTd>

            <!-- кол-во, собрано -->
            <YTableTd class="executive-table__td center">1</YTableTd>
          </YTableRow>
        </template>
      </draggableComponent>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import { IExecutiveTableItemNew } from '@/components/ProductionTask/interface';
import TableTdOperation from '@/UI/Table/TableTdOperation.vue';
import TableImage from '@/UI/TableImage.vue';
import { ProductTypeEnum } from '@/utils/enums';
import { IzdType } from '@pksep/zod-shared';
import { reactive } from 'vue';
import draggableComponent from 'vuedraggable';

defineOptions({
  name: 'ExecutiveTable'
});

const state = reactive<{
  positons: IExecutiveTableItemNew[];
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  selectedId: null | number;
}>({
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  selectedId: null,
  positons: [
    {
      id: 1,
      executerEntity: {
        id: 1,
        label: 'Турель'
      },
      executerType: ExecutiveTypeEnum.equipment,
      calculatedTimeToPrepare: '1 / 1',
      dateExecution: '1',
      designation: '1',
      entityId: 2,
      marks: [
        {
          countComplited: 1,
          dateExecution: '1',
          id: 1,
          timeExecution: '1'
        }
      ],
      nameEntity: 'Траверса',
      operations: 5,
      prevOperation: {
        id: 1,
        name: 'Туту',
        typeOperationId: 1,
        complited: 2,
        total: 2
      },
      currentOperation: {
        id: 2,
        name: 'Тете',
        typeOperationId: 2,
        complited: 1,
        total: 2
      },
      nextOperation: {
        id: 3,
        name: 'рере',
        typeOperationId: 3,
        complited: 0,
        total: 2
      },
      quantityByPt: 2,
      remaining: 2,
      startTime: 'start',
      timeToPrepare: '1/ 1',
      timeToPrepareDeficit: '1/1',
      type: IzdType.detal,
      typeLabel: ProductTypeEnum.detal,
      attention: true,
      description: 'test',
      discontinued: true,
      imageName: '',
      imageUrl: ''
    },
    {
      id: 3,
      executerEntity: {
        id: 1,
        label: 'Турель'
      },
      executerType: ExecutiveTypeEnum.equipment,
      calculatedTimeToPrepare: '1 / 1',
      dateExecution: '1',
      designation: '1',
      entityId: 5,
      marks: [
        {
          countComplited: 1,
          dateExecution: '1',
          id: 1,
          timeExecution: '1'
        }
      ],
      nameEntity: 'Шток',
      operations: 5,
      prevOperation: {
        id: 1,
        name: 'Туту',
        typeOperationId: 1,
        complited: 2,
        total: 2
      },
      currentOperation: {
        id: 2,
        name: 'Тете',
        typeOperationId: 2,
        complited: 1,
        total: 2
      },
      nextOperation: {
        id: 3,
        name: 'рере',
        typeOperationId: 3,
        complited: 0,
        total: 2
      },
      quantityByPt: 2,
      remaining: 2,
      startTime: 'start',
      timeToPrepare: '1/ 1',
      timeToPrepareDeficit: '1/1',
      type: IzdType.product,
      typeLabel: ProductTypeEnum.product,
      attention: true,
      description: 'test',
      discontinued: true,
      imageName: '',
      imageUrl: ''
    },

    {
      id: 2,
      executerEntity: {
        id: 1,
        label: 'Квартель'
      },
      executerType: ExecutiveTypeEnum.equipment,
      calculatedTimeToPrepare: '1 / 1',
      dateExecution: '1',
      designation: '1',
      entityId: 3,
      marks: [
        {
          countComplited: 1,
          dateExecution: '1',
          id: 1,
          timeExecution: '1'
        }
      ],
      nameEntity: 'Лонеса',
      operations: 5,
      prevOperation: {
        id: 1,
        name: 'Туту',
        typeOperationId: 1,
        complited: 2,
        total: 2
      },
      currentOperation: {
        id: 2,
        name: 'Тете',
        typeOperationId: 2,
        complited: 1,
        total: 2
      },
      nextOperation: {
        id: 3,
        name: 'рере',
        typeOperationId: 3,
        complited: 0,
        total: 2
      },
      quantityByPt: 2,
      remaining: 2,
      startTime: 'start',
      timeToPrepare: '1/ 1',
      timeToPrepareDeficit: '1/1',
      type: IzdType.cbed,
      typeLabel: ProductTypeEnum.cbed,
      attention: true,
      description: 'test',
      discontinued: true,
      imageName: '',
      imageUrl: ''
    }
  ]
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.selectedId = null;
};

/**
 * Обрабатывает клик по наименованию
 *
 * Открывает модальное окноп элемента
 * @param position
 */
const handleClickOnName = (position: IExecutiveTableItemNew): void => {
  state.selectedId = position.id;

  switch (position.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;

    case IzdType.detal:
      state.isShowDetalModal = true;
      break;

    case IzdType.product:
      state.isShowProductModal = true;
      break;
  }
};
</script>

<style scoped>
.executive-table {
}
.executive-table__col {
}
.executive-table__col_draggable {
  width: 32px;
}

.executive-table__col_number {
  width: 68px;
}

.executive-table__col_numbe-pt {
  width: 90px;
}

.executive-table__col_execute-date,
.executive-table__col_date-finished {
  width: 110px;
}

.executive-table__col_description {
  width: 150px;
}

.executive-table__col_create-mark {
  width: 80px;
}

.executive-table__col_type {
  width: 60px;
}

.executive-table__col_image,
.executive-table__col_designation,
.executive-table__col_time-produce,
.executive-table__col_by-abstract {
  width: 140px;
}

.executive-table__col_name {
  width: 200px;
}

.executive-table__col_time-work-deficit,
.executive-table__col_calculated-time-execute {
  width: 150px;
}

.executive-table__col_start-time,
.executive-table__col_remaining,
.executive-table__col_operation,
.executive-table__col_count-finished {
  width: 100px;
}

.executive-table__col_quantity-by-pt {
  width: 120px;
}

.executive-table__col_previous-operation {
  width: 150px;
}

.executive-table__col_time,
.executive-table__col_current-operation,
.executive-table__col_next-operation {
  width: 130px;
}

.executive-table__head-row {
}

th.executive-table__th {
  line-height: 100%;
  --th-horizontal-padding: 8px;
  height: 30px;
}

.executive-table__head-row:first-child .executive-table__th:not(:last-child) {
  border-bottom: 0.5px solid var(--border-grey);
}

.executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--blue1);
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.executive-table__row {
}

.executive-table__td {
  /* Размеры изображения в строке */
  --width: 85px;
  --height: 76px;
}

.executive-table__td.executive-table__td_drag {
  --td-horizontal-padding: 0px;
  cursor: move;
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
