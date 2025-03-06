<template>
  <div class="edizm-page" data-testid="EdizmPage">
    <h3 data-testid="EdizmPage-header">
      2. {{ $t('views.settings.unitsOfMeasurement') }}
    </h3>
    <div class="edizm-page__row" data-testid="EdizmPage-Row">
      <BaseSection class="edizm-page__section">
        <BaseTable
          :headers="state.headers"
          :sections="state.sections"
          :styles="state.styles"
        />
      </BaseSection>
    </div>

    <ModalAddEdizm
      @unmount="unmount"
      :parametrs="state.parametrs"
      v-if="state.showIs"
      :key="state.keyModals"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEdizm from '@/components/Edizm/ModalAddEdizm';
import { onMounted, reactive } from 'vue';
import { useEdizmStore } from '@/stores/edizm';
import BaseSection from '@/components/BaseSection/BaseSection.vue';
import {
  ISectionTable,
  ITableStyles
} from '@/components/BaseTable/interface/interface';
import BaseTable from '@/components/BaseTable/BaseTable.vue';

const edizmStore = useEdizmStore();
const state = reactive<{
  typeapp: string;
  showIs: boolean;
  keyModals: number;
  parametrs: any;
  loader: boolean;
  headers: string[];
  sections: ISectionTable<[string, string]>[];
  styles: ITableStyles[];
}>({
  typeapp: 'create',
  showIs: false,
  keyModals: random(20, 999),
  parametrs: {},
  loader: false,
  headers: ['Полная запись', 'Краткая запись'],
  sections: [
    {
      title: 'Количественные единицы',
      values: [
        {
          id: 0,
          columns: ['Штука', 'шт']
        },
        {
          id: 1,
          columns: ['Литр', 'л']
        },
        {
          id: 2,
          columns: ['Килограмм', 'кг']
        },
        {
          id: 3,
          columns: ['Метр', 'м']
        }
      ]
    },
    {
      title: 'Единицы массы',
      values: [
        {
          id: 4,
          columns: ['Килограмм', 'кг']
        },
        {
          id: 5,
          columns: ['Килограмм на кубический метр', 'кг/м3']
        }
      ]
    },
    {
      title: 'Единицы длины (Длина L Ширина А Высота B)',
      values: [
        {
          id: 6,
          columns: ['Метр', 'м']
        },
        {
          id: 7,
          columns: ['Миллиметр', 'мм']
        }
      ]
    },
    {
      title: 'Единицы времени',
      values: [
        {
          id: 8,
          columns: ['День', 'д']
        }
      ]
    },
    {
      title: 'Единицы площади',
      values: [{ id: 9, columns: ['Квадратный метр', 'м2'] }]
    },
    {
      title: 'Единицы объёма',
      values: []
    },
    {
      title: 'Экономические единицы',
      values: []
    },
    {
      title: 'Технические единицы',
      values: []
    }
  ],
  styles: [
    {
      columnCount: 2,
      styles: ['base-table__td_center']
    }
  ]
});

const unmount = async res => {
  if (!res) return 0;

  state.loader = true;
  if (res.type == 'create') {
    await edizmStore.createEdizm(res);
  }
  if (res.type == 'edit') {
    await edizmStore.fetchUpdateEdizm(res);
  }
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  await edizmStore.getAllTypeEdizm();
  state.loader = false;
});
</script>
<style>
.edizm-page__row {
  display: flex;
  flex-wrap: wrap;
}

.edizm-page__section {
  width: 100%;
  max-width: 550px;
}
.edizm-table th {
  text-align: start;
}
.edizm-table {
  width: 400px;
}
</style>
