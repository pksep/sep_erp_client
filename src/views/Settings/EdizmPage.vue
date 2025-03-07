<template>
  <BasePage class="edizm-page" data-testid="EdizmPage">
    <template #title>2. {{ $t('views.settings.unitsOfMeasurement') }}</template>

    <template #default>
      <div class="edizm-page__row" data-testid="EdizmPage-Row">
        <BaseSection class="edizm-page__section">
          <EdizmTable :headers="state.headers" :sections="state.sections" />
        </BaseSection>
      </div>

      <ModalAddEdizm
        @unmount="unmount"
        :parametrs="state.parametrs"
        v-if="state.showIs"
        :key="state.keyModals"
      />
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEdizm from '@/components/Edizm/ModalAddEdizm';
import { onMounted, reactive } from 'vue';
import { useEdizmStore } from '@/stores/edizm';
import BaseSection from '@/components/BaseSection/BaseSection.vue';
import { ISectionTable } from '@/components/BaseTable/interface/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import EdizmTable from '@/components/Edizm/EdizmTable.vue';

const edizmStore = useEdizmStore();
const state = reactive<{
  typeapp: string;
  showIs: boolean;
  keyModals: number;
  parametrs: any;
  loader: boolean;
  headers: [string, string];
  sections: ISectionTable<[string, string]>[];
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
