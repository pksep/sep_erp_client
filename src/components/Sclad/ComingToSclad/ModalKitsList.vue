<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalKitsList-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalKitsList-RightContent">
      <div :style="hiddens" data-testid="ModalKitsList-HiddenContent">
        <h3 data-testid="ModalKitsList-Title">Скомплектованные наборы</h3>

        <table
          v-if="state.kits.length"
          style="width: 100%"
          data-testid="ModalKitsList-Table"
        >
          <thead class="fixed_table" data-testid="ModalKitsList-TableHeader">
            <tr data-testid="ModalKitsList-TableHeaderRow">
              <th
                style="cursor: pointer"
                data-testid="ModalKitsList-TableHeader-SelectAll"
              >
                <unicon
                  name="check"
                  fill="royalblue"
                  width="20"
                  data-testid="ModalKitsList-TableHeader-SelectAllIcon"
                />
              </th>
              <th data-testid="ModalKitsList-TableHeader-Number">№</th>
              <th data-testid="ModalKitsList-TableHeader-OrderNumber">
                Номер заказа
              </th>
              <th data-testid="ModalKitsList-TableHeader-Collected">Собрано</th>
              <th data-testid="ModalKitsList-TableHeader-User">Сотрудник</th>
              <th data-testid="ModalKitsList-TableHeader-QuantityToShip">
                Кол-во на отгрузку
              </th>
            </tr>
          </thead>
          <tbody data-testid="ModalKitsList-TableBody">
            <tr
              v-for="(item, inx) in state.kits"
              :key="inx"
              :data-testid="`ModalKitsList-TableRow${item.id}`"
            >
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
                :data-testid="`ModalKitsList-TableRow-Checkbox${item.id}`"
              >
                <p
                  class="checkbox_block"
                  @click="e => toggleKits(item, e.target)"
                  :data-testid="`ModalKitsList-TableRow-CheckboxBlock${item.id}`"
                ></p>
              </td>
              <td
                class="center"
                :data-testid="`ModalKitsList-TableRow-Number${item.id}`"
              >
                {{ inx + 1 }}
              </td>
              <td
                class="center"
                :data-testid="`ModalKitsList-TableRow-OrderNumber${item.id}`"
              >
                {{ item.number_order }}
              </td>
              <td
                class="center"
                :data-testid="`ModalKitsList-TableRow-Collected${item.id}`"
              >
                {{ item.kolvo_collected }}
              </td>
              <td
                class="center"
                :data-testid="`ModalKitsList-TableRow-User${item.id}`"
              >
                {{ item.user }}
              </td>
              <td
                class="center"
                data-testid="ModalKitsList-TableRow-QuantityInput"
              >
                {{ item.count_to_received }} из
                {{ item.kolvo_collected }}
                <br />
                <input
                  :disabled="isDisabled(item)"
                  type="number"
                  :max="item.kolvo_collected"
                  :min="1"
                  :value="item.count_to_received"
                  @input="
                    event => {
                      changeCountToReceived(event, item.kolvo_collected, item);
                    }
                  "
                  :data-testid="`ModalKitsList-TableRow-QuantityInputField${item.id}`"
                />
              </td>
            </tr>
            <tr data-testid="ModalKitsList-TableFooter">
              <th
                colspan="4"
                style="text-align: start"
                data-testid="ModalKitsList-TableFooter-Total"
              >
                Итого: {{ maxSelectReceived() }}
              </th>
              <th
                colspan="4"
                style="text-align: start"
                data-testid="ModalKitsList-TableFooter-Left"
              >
                Осталось: {{ state.leftByMax }}
              </th>
            </tr>
          </tbody>
        </table>
        <p v-else data-testid="ModalKitsList-NoKits">
          Скомплектованные наборы отсутствуют
        </p>
        <div
          class="btn-control out-btn-control wh_20p"
          data-testid="ModalKitsList-ButtonControl"
        >
          <button
            class="btn-status"
            @click="destroyModalF('unmount')"
            data-testid="ModalKitsList-CancelButton"
          >
            Отменить
          </button>
          <button
            class="btn-status btn-black"
            @click="push"
            data-testid="ModalKitsList-SelectButton"
          >
            Выбрать
          </button>
        </div>
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="ModalKitsList-Loader" />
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
  leftByMax: computed(
    () =>
      props.maxCreateQuantity -
      state.kits.reduce((acc, cur) => acc + cur.count_to_received, 0)
  )
});

const toggleKits = (item, e): void => {
  const findKit = state.selectKits.find(el => el.id === item.id);
  if (findKit) {
    findKit.count_to_received = 0;
    state.selectKits = state.selectKits.filter(el => el.id !== item.id);
    if (e.classList) e.classList.toggle('checkbox_block_select');
  } else {
    if (state.leftByMax < 1) return;
    if (e.classList) e.classList.toggle('checkbox_block_select');

    const kol = moreMinusNum(item.kolvo_collected);

    const maxByRelative =
      props.maxCreateQuantity < kol ? props.maxCreateQuantity : kol;

    item.count_to_received = maxByRelative;
    if (state.leftByMax < 0)
      item.count_to_received -= Math.abs(state.leftByMax);
    state.selectKits.push(item);
  }
};

const push = (): void => {
  emits('unmount', state.selectKits);
  exit();
};

const exit = (message = ''): void => {
  state.loader = false;
  showMessage('', message, 'i');
  destroyModalF();
};

const maxSelectReceived = (): number =>
  state.kits.reduce((acc, cur) => acc + cur.count_to_received, 0);

const isDisabled = kit =>
  state.selectKits.find(el => el.id === kit.id) ? false : true;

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
    checkedCache: true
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
