<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Скомплектованные наборы</h3>

        <table v-if="state.kits.length" style="width: 100%">
          <thead class="fixed_table">
            <tr>
              <th tyle="cursor: pointer;">
                <unicon name="check" fill="royalblue" width="20" />
              </th>
              <th>№</th>
              <th>Номер заказа</th>
              <th>Собрано</th>
              <th>Оприходовано</th>
              <th>Сотрудник</th>
              <th>Кол-во на отгрузку</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, inx) in state.kits" :key="inx">
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
              >
                <p
                  class="checkbox_block"
                  @click="e => toggleKits(item, e.target)"
                ></p>
              </td>
              <td class="center">{{ inx + 1 }}</td>
              <td class="center">{{ item.number_order }}</td>
              <td class="center">{{ item.kolvo_collected }}</td>
              <td class="center">{{ item.quantity_received }}</td>
              <td class="center">{{ item.user }}</td>
              <td class="center">
                {{ item.count_to_received }} из
                {{ item.kolvo_collected - item.quantity_received }}
                <br />
                <input
                  :disabled="isDisabled(item)"
                  type="number"
                  :max="item.kolvo_collected - item.quantity_received"
                  :min="1"
                  :value="item.count_to_received"
                  @input="
                    event => {
                      changeCountToReceived(
                        event,
                        item.kolvo_collected - item.quantity_received,
                        item
                      );
                    }
                  "
                />
              </td>
            </tr>
            <tr>
              <th colspan="4" style="text-align: start">
                Итого: {{ maxSelectReceived() }}
              </th>
              <th colspan="4" style="text-align: start">
                Осталось: {{ state.leftByMax }}
              </th>
            </tr>
          </tbody>
        </table>
        <p v-else>Скомплектованные наборы отсутствуют</p>
        <div class="btn-control out-btn-control wh_20p">
          <button class="btn-status" @click="destroyModalF('unmount')">
            Отменить
          </button>
          <button class="btn-status btn-black" @click="push">Выбрать</button>
        </div>
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход" - "сборка"
 */

import { showMessage } from '@/utils';
import { moreMinusNum } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAssembleStore } from '@/stores/assemble';
const assembleStore = useAssembleStore();
import { useUsersStore } from '@/stores/users';
import { IModalKitsListProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';

const usersStore = useUsersStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalKitsListProps>(), {
  maxCreateQuantity: 0
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  loader: false,
  kits: [],
  selectKits: [],
  span_ship: null,
  leftByMax: computed(
    () =>
      props.maxCreateQuantity -
      state.kits.reduce((acc, cur) => acc + cur.count_to_received, 0)
  )
});

const toggleKits = (item, e) => {
  const findKit = state.selectKits.find(el => el.id === item.id);
  if (findKit) {
    findKit.count_to_received = 0;
    state.selectKits = state.selectKits.filter(el => el.id !== item.id);
    if (e.classList) e.classList.toggle('checkbox_block_select');
  } else {
    if (state.leftByMax < 1) return;
    if (e.classList) e.classList.toggle('checkbox_block_select');

    const kol = moreMinusNum(item.kolvo_collected - item.quantity_received);

    const maxByRelative =
      props.maxCreateQuantity < kol ? props.maxCreateQuantity : kol;

    item.count_to_received = maxByRelative;
    if (state.leftByMax < 0)
      item.count_to_received -= Math.abs(state.leftByMax);
    state.selectKits.push(item);
  }
};

const push = () => {
  emits('unmount', state.selectKits);
  exit();
};

const exit = (message = '') => {
  state.loader = false;
  showMessage('', message, 'i');
  destroyModalF();
};

const maxSelectReceived = () => {
  return state.kits.reduce((acc, cur) => acc + cur.count_to_received, 0);
};

const isDisabled = kit => {
  return state.selectKits.find(el => el.id === kit.id) ? false : true;
};

const changeCountToReceived = (event: Event, maxKolvo: number, item): void => {
  const target = event.target as HTMLInputElement;
  const newVal = Number(target.value);
  const maxByRelative =
    props.maxCreateQuantity < maxKolvo ? props.maxCreateQuantity : maxKolvo;

  if (maxByRelative < newVal || !newVal || newVal <= 0) {
    target.value = item.count_to_received;
  } else {
    item.count_to_received = newVal;
    if (state.leftByMax <= 0)
      item.count_to_received -= Math.abs(state.leftByMax);
  }
};

onMounted(async () => {
  if (!props.assemblyId) return exit('Ошибка в передаче ID сборки');

  state.loader = true;
  const result = await assembleStore.fetchAssembleKitByAssId(props.assemblyId);
  if (!result) return exit('Произошла ошибка при получении наборов');

  const sorted = result.filter(el => !el.ban);

  const users = await usersStore.getAllUsers({
    light: true,
    checked_caсhе: true
  });
  if (users) {
    for (const kit of sorted) {
      kit.count_to_received = 0;
      kit.user = 'Неизвестен';

      for (const item of users) {
        if (item.id === kit?.responsible_id) {
          kit.user = item.login;
        }
      }

      state.kits.push(kit);
    }
  }
  state.loader = false;
});
</script>
