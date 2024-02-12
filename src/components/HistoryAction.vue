<template>
<div class="right-menu-modal">
  <div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
  <div :class='destroyModalRight'>
    <div :style="hiddens" >
      <div>
        <h3>История изменений</h3>
        <p>
          <span style='font-weight: bold;'>&nbsp;{{ name }}</span>
        </p>

        <table v-if="actions_arr.length">
          <tr>
            <th>Дата</th>
            <th>Пользователь</th>
            <th>Дейстие</th>
          </tr>
          <tr v-for='action in actions_arr' :key='action.id'>
            <td style='width: 25%;'>{{ parseDate(action.createdAt) }} </td>
            <td>{{ getInitial(action) }}
            </td>
            <td
              style='width: 50%;'
              v-html="action.action"
            >
            </td>
          </tr>
        </table>
        <p v-else style="text-align: center;">Нет сохраненных действий пользователей.</p>

        <MiniLoader v-if="loader" />
      </div>
    </div>
  </div>
</div>
</template>
<script>
import MixModal from '../mixins/mixmodal';
import { parseDate } from '@/js/index.js';
import { mapGetters, mapActions } from 'vuex';
import translateTypeObject from '@/js/type_object';

export default {
  props: {
    type: String,
    object_id: Number,
    name: String,
  },
  data() {
    return {
      actions_arr: [],
      translate_type: "",
      loader: false,
    }
  },
  mixins: [MixModal],
  computed: mapGetters(['getUsers']),
  methods: {
    ...mapActions(['getAllUsers', 'fetchActionsByObject']),
    getInitial(action) {
      for (const user of this.getUsers) {
        if (user.id == action.responsible_id) return user.login;
      }
    },
    translateObjectType() {
      return translateTypeObject(this.type);
    },
    parseDate(str) {
      return str && parseDate(new Date(str));
    }
  },
  async mounted() {
    this.loader = true;

    await this.getAllUsers({ light: true, checked_caсhе: false });
    const res = await this.fetchActionsByObject({
      type_object: this.type, object_id: this.object_id
    });

    if (res) {
      this.actions_arr = res;
    }
    this.loader = false;
  },
}
</script>

<style scoped>
table {
  user-select: none;
  width: 100%;
}
</style>