<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <h3>История изменений</h3>
          <p>
            <span style="font-weight: bold">&nbsp;{{ props.name }}</span>
          </p>

          <table v-if="state.actions_arr.length">
            <tr>
              <th>Дата</th>
              <th>Пользователь</th>
              <th>Дейстие</th>
            </tr>
            <tr v-for="action in state.actions_arr" :key="action.id">
              <td style="width: 25%">
                {{ parseDateHandle(action.createdAt) }}
              </td>
              <td>{{ action?.user.login }}</td>
              <td
                style="width: 50%"
                v-html="formatForTableHandle(action.action)"
              ></td>
            </tr>
          </table>
          <p v-else style="text-align: center">
            Нет сохраненных действий пользователей.
          </p>

          <MiniLoader v-if="state.loader" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { parseDate } from '@/js/';
import { formatForTable } from './Actions/js/methods';
import { onMounted, reactive } from 'vue';
import { useModal } from '../mixins/composable/useModal';
import { useActionsStore } from '@/stores/actions.ts';

const actionsStore = useActionsStore();
const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = defineProps({
  type: { type: String },
  object_id: { type: Number },
  name: { type: String }
});

const state = reactive({
  actions_arr: [],
  translate_type: '',
  loader: false
});

const parseDateHandle = str => {
  return str && parseDate(new Date(str));
};

const formatForTableHandle = actions => {
  return formatForTable(actions);
};

onMounted(async () => {
  state.loader = true;

  const data = {
    type_object: props.type,
    id_object: props.object_id
  };

  const res = await actionsStore.fetchActionsByObject(data);

  if (res) {
    state.actions_arr = res;
  }
  state.loader = false;
});
</script>

<style scoped>
table {
  user-select: none;
  width: 100%;
}
</style>
