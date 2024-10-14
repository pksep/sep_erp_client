<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Расход со склада, Заказ {{ props.sh.number_order }}</h3>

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
            <tr v-for="(cb, inx) of state.cbed" :key="cb">
              <td class="center">{{ inx + 1 }}</td>
              <td class="center">{{ cb.obj.designation }}</td>
              <td class="center">{{ cb.obj.name }}</td>
              <td class="center">{{ cb.kol }}</td>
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
            <tr v-for="(det, inx) of state.detal" :key="det">
              <td class="center">{{ inx + 1 }}</td>
              <td class="center">{{ det.obj.designation }}</td>
              <td class="center">{{ det.obj.name }}</td>
              <td class="center">{{ det.kol }}</td>
              <td class="center">{{ 0 }}</td>
            </tr>
          </tbody>
        </table>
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
import { IModalKomplectConProps } from '@/components/Sclad/ConsumptionSclad/interfaces/interfaces';

const emit = defineEmits(['unmount']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const props = withDefaults(defineProps<IModalKomplectConProps>(), {});

const state = reactive({
  detal: [],
  cbed: [],
  loader: true
});

onMounted(async () => {
  state.loader = true;
  try {
    const pars1 = props.sh.list_cbed_detal
      ? JSON.parse(props.sh.list_cbed_detal)
      : [];
    const pars2 = props.sh.list_hidden_cbed_detal
      ? JSON.parse(props.sh.list_hidden_cbed_detal)
      : [];
    for (const item of pars1.concat(pars2)) {
      if (item.type == 'detal') state.detal.push(item);
      if (item.type == 'cbed') state.cbed.push(item);
    }
  } catch (err) {
    console.error(err);
  }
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
