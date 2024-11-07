<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Расход со склада, Заказ</h3>

        <div v-if="state.entity">
          <h3>Сборки</h3>
          <table>
            <thead>
              <tr>
                <th>№</th>
                <th>Обозначение</th>
                <th>Наименование</th>
                <th>Кол-во</th>
                <th>Стоимость</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(cb, inx) of state.entity.listCbed" :key="cb">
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

          <h3>Детали</h3>
          <table>
            <thead>
              <tr>
                <th>№</th>
                <th>Обозначение</th>
                <th>Наименование</th>
                <th>Кол-во</th>
                <th>Стоимость</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(det, inx) of state.entity.listDetal" :key="det">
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
    <Loader v-if="state.loader" />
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
