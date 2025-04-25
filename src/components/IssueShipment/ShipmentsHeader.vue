<template>
  <div class="shipments_header_component">
    <div class="shipments_header_component__content">
      <div class="shipments_header_component__content__info">
        <div>
          <span class="shipments_header_component__content__info__title"
            >Количество:</span
          >
          <span>{{ state.getOneShipments.kol }}</span>
        </div>
        <div>
          <span class="shipments_header_component__content__info__title"
            >Статус заказа:</span
          >
          <YBadges
            class="badge"
            v-if="!!state.getOneShipments.status"
            :text="state.getOneShipments.status"
            :type="
              {
                Удалено: 'pink',
                Отгружено: 'green',
                Заказано: 'orange',
                Просрочено: 'red'
              }[state.getOneShipments.status]
            "
            readonly
            disabled
          />
        </div>
      </div>

      <div class="divider" />

      <div class="shipments_header_component__content__additional">
        <div>
          <span class="shipments_header_component__content__additional__title"
            >Дата заказа:</span
          >
          <span>{{ dateToFormat(state.getOneShipments?.createdAt) }}</span>
        </div>
        <div>
          <span class="shipments_header_component__content__additional__title"
            >Дата плановой отгрузки:</span
          >
          <span>{{ dateToFormat(state.getOneShipments?.date_shipments) }}</span>
        </div>
        <div>
          <span class="shipments_header_component__content__additional__title"
            >Дата по срочности:</span
          >
          <span>{{
            dateToFormat(state.getOneShipments?.date_by_urgency)
          }}</span>
        </div>
        <div>
          <span class="shipments_header_component__content__additional__title"
            >Дата фактической отгрузки:</span
          >
          <span style="width: 100px; display: inline-block">
            {{
              state.getOneShipments.sh_complits?.[0]?.date_shipments_fakt
                ? dateToFormat(
                    state.getOneShipments.sh_complits[0].date_shipments_fakt
                  )
                : '-'
            }}</span
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import { useCompanyStore } from '@/stores/company';

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const companyStore = useCompanyStore();
const state = reactive({
  select_product: null,
  is_not_product: false,
  buyer: null,

  productModalKey: random(1, 999),
  parametrs_product: null,
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  allBuyer: computed(() => companyStore.allCompanies)
});
watch(
  () => state.getOneShipments,
  async () => {
    if (state.getOneShipments) {
      await initFetch();
    }
  }
);

const initFetch = async () => {
  if (state.getOneShipments?.productId) {
    const res = await productStore.getAllProductByIdLight(
      state.getOneShipments?.productId
    );
    state.is_not_product = false;
    state.select_product = res;
  } else state.is_not_product = true;

  if (state.getOneShipments?.buyer?.id)
    state.buyer = state.getOneShipments.buyer.id;
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
.shipments_header_component {
  & .shipments_header_component__content {
    border-radius: 5px;
    background-color: var(--blue15);
    padding: 20px;

    & .shipments_header_component__content__info {
      display: flex;
      gap: 30px;

      & > div {
        display: flex;
        gap: 10px;

        & span {
          font-weight: 700;
          font-size: 16px;
          line-height: 19.36px;

          &.shipments_header_component__content__info__title {
            color: var(--blue1);
          }
        }
      }
    }

    & .divider {
      width: 100%;
      height: 1px;
      background-color: var(--border-grey);
      margin: 15px 0 20px;
    }

    & .shipments_header_component__content__additional {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;

      & span {
        color: #181818;
        font-weight: 400;
        font-size: 16px;
        line-height: 19.36px;

        &.shipments_header_component__content__additional__title {
          color: var(--grey6);
          margin-right: 10px;
        }
      }
    }
  }
}
</style>
