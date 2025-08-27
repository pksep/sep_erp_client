<template>
  <YTable ref="table" class="table-production-result-work" :data-testid>
    <template #head>
      <YHeadTableRow
        class="table-production-result-work__head-row"
        :data-testid="`${dataTestid}-HeadRow}`"
      >
        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_number"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_tabel"
          :data-testid="`${dataTestid}-HeadRow-Tabel`"
        >
          Табель
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_name"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          ФИО
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_count-position"
          :data-testid="`${dataTestid}-HeadRow-CountPosition`"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_count-entity"
          :data-testid="`${dataTestid}-HeadRow-CountEntity`"
        >
          Кол-во сущностей
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_execution-time"
          :data-testid="`${dataTestid}-HeadRow-ExecutionTime`"
        >
          Затраченное время ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in props.items"
        class="table-production-result-work__row"
        :key="item.id"
        :data-testid="`${dataTestid}-Row${item.id}`"
        @click="handleClickRow(item.id)"
        @click.middle="handleMiddleClickRow(item.id)"
      >
        <!-- № -->
        <YTableTd
          class="table-production-result-work__td center"
          :data-testid="`${dataTestid}-Row${item.id}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Табель -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-Tabel`"
        >
          {{ item.tabel }}
        </YTableTd>

        <!-- ФИО -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-Name`"
        >
          {{ item.name }}
        </YTableTd>

        <!-- Кол-во позиций -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-CountPosition`"
        >
          {{ item.countPosition }}
        </YTableTd>

        <!-- Кол-во сущностей -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-CountEntity`"
        >
          {{ item.countEntity }}
        </YTableTd>

        <!-- Затраченное время -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-ExecutionTime`"
        >
          {{ item.executionTime }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableProductionResultWorkProps } from '@/components/Production/interface';
import { openInNewTab } from '@sep-erp-server/zod-shared';
import { Table } from 'sep-yui';
import { useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'TableProductionResultWork'
});

const router = useRouter();

const props = withDefaults(defineProps<ITableProductionResultWorkProps>(), {
  dataTestid: 'TableProductionResultWork'
});

const table = useTemplateRef<InstanceType<typeof Table>>('table');

watch(
  () => props.items,
  () => {
    if (table.value) {
      table.value.scrollToTop();
    }
  },
  {
    deep: true
  }
);

const handleClickRow = (userId: number): void => {
  router.push({
    name: 'Результаты работ ',
    query: {
      userId
    }
  });
};

const handleMiddleClickRow = (userId: number): void => {
  const route = router.resolve({
    name: 'Результаты работ ',
    query: {
      userId
    }
  });

  openInNewTab(route.href);
};
</script>

<style scoped>
.table-production-result-work {
}
.table-production-result-work__head-row {
}

th.table-production-result-work__th {
  --th-horizontal-padding: 4px;
  height: 66px;
  line-height: 100%;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.table-production-result-work__th_number {
  width: 70px;
}

.table-production-result-work__th_tabel {
  width: 80px;
}

.table-production-result-work__th_name {
  width: 170px;
}

.table-production-result-work__th_count-position,
.table-production-result-work__th_count-entity {
  width: 90px;
}

.table-production-result-work__th_execution-time {
  width: 110px;
}

.table-production-result-work__row {
}

.table-production-result-work__td {
}
</style>
