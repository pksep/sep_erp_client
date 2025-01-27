<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalExpendituresComplect-DestroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalExpendituresComplect-DestroyModalRight"
    >
      <div :style="hiddens">
        <h3
          data-testid="ModalExpendituresComplect-Title-Расход со склада, Заказ"
        >
          Расход со склада, Заказ
        </h3>

        <div v-if="state.entity">
          <h3 data-testid="ModalExpendituresComplect-Title-Сборки">Сборки</h3>
          <table data-testid="ModalExpendituresComplect-Table-Сборки">
            <thead>
              <tr>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Сборки-№"
                >
                  №
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Сборки-Обозначение"
                >
                  Обозначение
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Сборки-Наименование"
                >
                  Наименование
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Сборки-Кол-во"
                >
                  Кол-во
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Сборки-Стоимость"
                >
                  Стоимость
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(cb, inx) of state.entity.listCbed"
                :key="cb"
                data-testid="ModalExpendituresComplect-TableRow-Сборки"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td class="center">{{ cb.designation }}</td>
                <td class="center">{{ cb.name }}</td>
                <td class="center">
                  {{ Number(cb.quantity) * Number(props.parentQuantity) }}
                </td>
                <td class="center">{{ 0 }}</td>
              </tr>
            </tbody>
          </table>

          <h3 data-testid="ModalExpendituresComplect-Title-Детали">Детали</h3>
          <table data-testid="ModalExpendituresComplect-Table-Детали">
            <thead>
              <tr>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Детали-№"
                >
                  №
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Детали-Обозначение"
                >
                  Обозначение
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Детали-Наименование"
                >
                  Наименование
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Детали-Кол-во"
                >
                  Кол-во
                </th>
                <th
                  data-testid="ModalExpendituresComplect-TableHeader-Детали-Стоимость"
                >
                  Стоимость
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(det, inx) of state.entity.listDetal"
                :key="det"
                data-testid="ModalExpendituresComplect-TableRow-Детали"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td class="center">{{ det.designation }}</td>
                <td class="center">{{ det.name }}</td>
                <td class="center">
                  {{ Number(det.quantity) * Number(props.parentQuantity) }}
                </td>
                <td class="center">{{ 0 }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <Loader
      v-if="state.loader"
      data-testid="ModalExpendituresComplect-Loader"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /consumptionsclad Расход со склада
 * [DiscoveryConditions]:
 * Кликнул на иконку плюса  "Комплектация"
 */

import { useModal } from '@/extensions/use-modal';
import { reactive, onMounted } from 'vue';
import { IModalExpendituresComplect } from '@/components/Sclad/ConsumptionSclad/interfaces/interfaces';
import { EntityTypes } from '@sep-erp-server/zod-shared';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const emit = defineEmits(['unmount']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const props = withDefaults(defineProps<IModalExpendituresComplect>(), {});

const state = reactive({
  entity: null,
  loader: true
});

onMounted(async () => {
  state.loader = true;
  console.log(props);
  try {
    switch (props.parentType) {
      case EntityTypes.detal:
        {
          state.entity = await detalStore.getOneDetal({ id: props.parentId });
        }
        break;
      case EntityTypes.cbed:
        {
          state.entity = await cbedStore.getOneCbEdById({ id: props.parentId });
        }
        break;
      case EntityTypes.product:
        {
          state.entity = await productStore.getAllProductById({
            id: props.parentId
          });
        }
        break;
    }
  } catch (err) {
    state.loader = false;
    console.error(err);
  }

  console.log('entity: ', state.entity);
  state.loader = false;
});
</script>

<style scoped>
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 40%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 40%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 60%;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
