<template>
  <YTable class="deficit-object-table">
    <template #head>
      <YHeadTableRow class="deficit-object-table__head-row">
        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_date-urgency"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_date-shipment"
        >
          Дата плановой отргузки
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_ordered"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_completed-kits"
        >
          Собрано наборов
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_required-kits"
        >
          Необходимое кол-во наборов
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow v-if="item" class="deficit-object-table__row">
        <!-- Изображение -->
        <YTableTd class="deficit-object-table__td">
          <div class="deficit-object-table__wrapper">
            <TableImage
              class="deficit-object-table__image"
              :ava-alt="item.name"
              :ava-path="item.image"
            />
          </div>
        </YTableTd>
        <!-- Обозначение -->
        <YTableTd class="deficit-object-table__td">
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="deficit-object-table__td link"
          @click="handleClickName"
        >
          <TableNameCell
            :attention="item.attention"
            :description="item.description"
            :discontinued="item.discontinued"
          >
            {{ item.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="deficit-object-table__td center">
          {{ item.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="deficit-object-table__td center">
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd class="deficit-object-table__td center">
          {{ item.ordered }}
        </YTableTd>

        <!-- Собрано наборов -->
        <YTableTd
          class="deficit-object-table__td center link"
          @click="handleClickOrdered"
          @click.middle="handleClickOrdered"
        >
          {{ item.completedKits }}
        </YTableTd>

        <!-- Необходимое кол-во наборов -->
        <YTableTd class="deficit-object-table__td center">
          {{ item.requiredKits }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :open="state.isShowProductModal"
          :id="item?.id"
          @unmount="unmountCloseModals"
        />

        <ModalCbed
          :open="state.isShowCbedModal"
          :id="item?.id"
          @unmount="unmountCloseModals"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { IDeficitObjectTableProps } from '@/components/Sclad/Complect/ModalsDeficit/interface';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { IzdType, openInNewTab } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';
import { RouteLocationResolvedGeneric, useRouter } from 'vue-router';

defineOptions({
  name: 'DeficitObjectTable'
});

const router = useRouter();

const props = defineProps<IDeficitObjectTableProps>();

const state = reactive<{
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
}>({
  isShowCbedModal: false,
  isShowProductModal: false
});

const unmountCloseModals = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
};

const handleClickName = (): void => {
  if (props.item.type === IzdType.product) {
    state.isShowProductModal = true;
  }

  if (props.item.type === IzdType.cbed) {
    state.isShowCbedModal = true;
  }
};

const handleClickOrdered = (): void => {
  const route = getRoute();
  openInNewTab(route.fullPath);
};

const getRoute = (): RouteLocationResolvedGeneric =>
  router.resolve({
    name: 'complect-kit',
    params: {
      assembly_id: props.item.assemblyId,
      childId: 'null',
      childType: 'null'
    }
  });
</script>

<style scoped>
.deficit-object-table {
  color: var(--black3);
}
.deficit-object-table__head-row {
}

th.deficit-object-table__th {
  line-height: 100%;
  --th-horizontal-padding: 5px;
  height: 66px;
}
.deficit-object-table__th_image {
  width: 140px;
}

.deficit-object-table__th_designation {
  width: 170px;
}

.deficit-object-table__th_name {
  width: clamp(150px, 100%, 600px);
}

.deficit-object-table__th_date-urgency {
  width: 115px;
}

.deficit-object-table__th_date-shipment {
  width: 130px;
}

.deficit-object-table__th_ordered,
.deficit-object-table__th_completed-kits {
  width: 120px;
}

.deficit-object-table__th_required-kits {
  width: 135px;
}

.deficit-object-table__row {
}

.deficit-object-table__td {
  height: 85px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-object-table__wrapper {
}

.deficit-object-table__image {
  --width: 86px;
  --height: 75px;
}
</style>
